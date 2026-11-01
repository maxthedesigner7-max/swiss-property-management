import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";

/**
 * Wraps a route handler so thrown errors become JSON responses: known Prisma
 * errors map to 404/409/400 (incl. out-of-range values), malformed JSON to 400, anything else to 500
 * (logged to the server log). Route files are typed individually; until then their handler
 * arguments stay loosely typed.
 */
export function withErrorHandler<Args extends any[]>(handler: (...args: Args) => Promise<Response>) {
  return async (...args: Args) => {
    try {
      return await handler(...args);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === "P2025") {
          return NextResponse.json({ error: "Record not found" }, { status: 404 });
        }
        if (error.code === "P2002") {
          const target = Array.isArray(error.meta?.target)
            ? error.meta.target.join(",")
            : String(error.meta?.target ?? "");
          return NextResponse.json(
            { error: target.includes("email") ? "Email already in use" : "A record with this value already exists" },
            { status: 409 },
          );
        }
        if (error.code === "P2003") {
          return NextResponse.json({ error: "Related record not found" }, { status: 400 });
        }
        if (error.code === "P2020") {
          return NextResponse.json({ error: "A number or date is out of range" }, { status: 400 });
        }
      }
      if (error instanceof Prisma.PrismaClientValidationError) {
        return NextResponse.json({ error: "Invalid data provided" }, { status: 400 });
      }
      if (error instanceof SyntaxError) {
        return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
      }
      console.error("[API Error]", error);
      return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
  };
}

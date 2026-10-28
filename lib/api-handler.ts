// Reconstructed from the production build (module 5447).
import { Prisma } from "@prisma/client";
import { captureException } from "@sentry/nextjs";
import { NextResponse } from "next/server";
export function withErrorHandler(e) {
  return async (...i) => {
    try {
      return await e(...i);
    } catch (e) {
      captureException(e);
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        if (e.code === "P2025") {
          return NextResponse.json({ error: "Record not found" }, { status: 404 });
        }
        if (e.code === "P2002") {
          return NextResponse.json(
            { error: "A record with this value already exists" },
            { status: 409 },
          );
        }
        if (e.code === "P2003") {
          return NextResponse.json({ error: "Related record not found" }, { status: 400 });
        }
      }
      if (e instanceof Prisma.PrismaClientValidationError) {
        return NextResponse.json({ error: "Invalid data provided" }, { status: 400 });
      }
      if (e instanceof SyntaxError) {
        return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
      }
      console.error("[API Error]", e);
      return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
  };
}

import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";

export const POST = withErrorHandler(async () => {
  const response = NextResponse.json({ ok: true });
  response.cookies.set("portal_token", "", { httpOnly: true, secure: true, sameSite: "lax", maxAge: 0, path: "/" });
  return response;
});

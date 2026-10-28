import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";

export const POST = withErrorHandler(async () => {
  const response = NextResponse.json({ success: true });
  response.cookies.set("owner_token", "", { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 0 });
  return response;
});

// Reconstructed from the production build (module 302798).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { generateNotifications } from "@/lib/notifications";
export const POST = withErrorHandler(async () => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const e = await generateNotifications();
  return NextResponse.json({ generated: e });
});

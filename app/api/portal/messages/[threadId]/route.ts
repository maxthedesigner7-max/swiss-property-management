// Reconstructed from the production build (module 359840).
import { NextResponse } from "next/server";
import { z } from "zod";
import { getPortalSession } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const d = z.object({ body: z.string().min(1).max(5e3) });
export const POST = withErrorHandler(async function POST(e, { params }) {
  let r;
  const i = await getPortalSession();
  if (!i) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { threadId } = await params;
  if (!(await prisma.messageThread.findFirst({ where: { id: threadId, tenantId: i.tenantId } }))) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  try {
    r = await e.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const u = d.safeParse(r);
  if (!u.success) {
    return NextResponse.json({ error: u.error.issues[0]?.message }, { status: 400 });
  }
  const p = await prisma.message.create({
    data: { threadId: threadId, body: u.data.body, senderType: "TENANT", senderId: i.tenantId },
  });
  await prisma.messageThread.update({ where: { id: threadId }, data: { updatedAt: new Date() } });
  return NextResponse.json(p, { status: 201 });
});

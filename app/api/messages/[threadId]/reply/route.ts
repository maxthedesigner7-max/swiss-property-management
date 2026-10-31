// Reconstructed from the production build (module 397247).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { sendNewMessageEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const c = z.object({ body: z.string().min(1) });
export const POST = withErrorHandler(async function POST(e, { params }) {
  let a;
  const n = await getServerSession(authOptions);
  if (!n) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { threadId } = await params;
  try {
    a = await e.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const m = c.safeParse(a);
  if (!m.success) {
    return NextResponse.json({ error: m.error.issues[0]?.message }, { status: 400 });
  }
  const y = await prisma.messageThread.findUnique({
    where: { id: threadId },
    include: { tenant: { select: { firstName: true, lastName: true, email: true, brand: true } } },
  });
  if (!y) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const f = await getActiveBrand();
  if (f && y.tenant.brand !== f) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const h = await prisma.message.create({
    data: {
      threadId: threadId,
      body: m.data.body,
      senderType: "ADMIN",
      senderId: n.user?.id ?? "system",
    },
  });
  await prisma.messageThread.update({ where: { id: threadId }, data: { updatedAt: new Date() } });
  if (y?.tenant.email) {
    sendNewMessageEmail({
      tenantEmail: y.tenant.email,
      tenantName: `${y.tenant.firstName} ${y.tenant.lastName}`,
      subject: y.subject,
      body: m.data.body,
      portalUrl: `${process.env.NEXTAUTH_URL ?? ""}/portal/dashboard`,
    }).catch(() => {});
  }
  return NextResponse.json(h, { status: 201 });
});

// Reconstructed from the production build (module 103282).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { sendNewMessageEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const m = z.object({
  tenantId: z.string().min(1),
  subject: z.string().min(1),
  body: z.string().min(1),
});
export const GET = withErrorHandler(async function GET(e) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = e.nextUrl;
  const a = searchParams.get("tenantId");
  const n = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
  const l = await getActiveBrand();
  if (!l) {
    return NextResponse.json({ data: [], total: 0, page: n, pageSize: 50 });
  }
  const p = { tenant: { brand: l }, ...(a ? { tenantId: a } : {}) };
  const [u, c] = await Promise.all([
    prisma.messageThread.findMany({
      where: p,
      include: {
        tenant: { select: { id: true, firstName: true, lastName: true } },
        messages: { orderBy: { createdAt: "desc" }, take: 1 },
        _count: { select: { messages: true } },
      },
      // id breaks ties so paging never repeats or skips rows that share a value.
      orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
      skip: (n - 1) * 50,
      take: 50,
    }),
    prisma.messageThread.count({ where: p }),
  ]);
  return NextResponse.json({ data: u, total: c, page: n, pageSize: 50 });
});
export const POST = withErrorHandler(async function POST(e) {
  let t;
  const a = await getServerSession(authOptions);
  if (!a) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    t = await e.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const n = m.safeParse(t);
  if (!n.success) {
    return NextResponse.json({ error: n.error.issues[0]?.message }, { status: 400 });
  }
  const p = await prisma.tenant.findUnique({
    where: { id: n.data.tenantId },
    select: { id: true, firstName: true, lastName: true, email: true, brand: true },
  });
  if (!p) {
    return NextResponse.json({ error: "Tenant not found" }, { status: 404 });
  }
  const u = await getActiveBrand();
  if (u && p.brand !== u) {
    return NextResponse.json({ error: "Tenant not found" }, { status: 404 });
  }
  const c = await prisma.messageThread.create({
    data: {
      tenantId: n.data.tenantId,
      subject: n.data.subject,
      messages: {
        create: { body: n.data.body, senderType: "ADMIN", senderId: a.user?.id ?? "system" },
      },
    },
    include: { tenant: { select: { id: true, firstName: true, lastName: true } }, messages: true },
  });
  if (p.email) {
    sendNewMessageEmail({
      tenantEmail: p.email,
      tenantName: `${p.firstName} ${p.lastName}`,
      subject: n.data.subject,
      body: n.data.body,
      portalUrl: `${process.env.NEXTAUTH_URL ?? ""}/portal/dashboard`,
    }).catch(() => {});
  }
  return NextResponse.json(c, { status: 201 });
});

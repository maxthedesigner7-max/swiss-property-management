// Reconstructed from the production build (module 733956).
import { addDays } from "date-fns";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { logAudit } from "@/lib/audit";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const f = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const g = process.env.RESEND_FROM_EMAIL ?? "Swiss Properties <noreply@swissproperties.net>";
const v = z.object({
  group: z.enum(["all", "overdue", "expiring_30", "expiring_60", "custom"]),
  subject: z.string().min(1).max(200),
  body: z.string().min(1).max(1e4),
  tenantIds: z.array(z.string()).optional(),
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
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const o = v.safeParse(t);
  if (!o.success) {
    return NextResponse.json({ error: o.error.flatten() }, { status: 400 });
  }
  const { group, subject, body, tenantIds } = o.data;
  const R = await getActiveBrand();
  if (!R) {
    return NextResponse.json({ sent: 0, failed: 0, total: 0, message: "No active workspace." });
  }
  if (!f) {
    return NextResponse.json(
      { error: "Email service not configured. Add RESEND_API_KEY to your environment." },
      { status: 503 },
    );
  }
  let w = [];
  const x = new Date();
  if (group === "all") {
    w = (
      await prisma.tenant.findMany({
        where: { brand: R, email: { not: null } },
        select: { id: true, firstName: true, lastName: true, email: true },
      })
    ).filter((e) => e.email !== null);
  } else if (group === "overdue") {
    w = (
      await prisma.tenant.findMany({
        where: {
          brand: R,
          email: { not: null },
          leases: { some: { status: "ACTIVE", payments: { some: { status: "OVERDUE" } } } },
        },
        select: { id: true, firstName: true, lastName: true, email: true },
      })
    ).filter((e) => e.email !== null);
  } else if (group === "expiring_30" || group === "expiring_60") {
    const e = addDays(x, group === "expiring_30" ? 30 : 60);
    w = (
      await prisma.tenant.findMany({
        where: {
          brand: R,
          email: { not: null },
          leases: { some: { status: "ACTIVE", endDate: { gte: x, lte: e } } },
        },
        select: { id: true, firstName: true, lastName: true, email: true },
      })
    ).filter((e) => e.email !== null);
  } else if (group === "custom") {
    if (!tenantIds?.length) {
      return NextResponse.json({ error: "tenantIds required for custom group" }, { status: 400 });
    }
    w = (
      await prisma.tenant.findMany({
        where: { id: { in: tenantIds }, brand: R, email: { not: null } },
        select: { id: true, firstName: true, lastName: true, email: true },
      })
    ).filter((e) => e.email !== null);
  }
  if (w.length === 0) {
    return NextResponse.json({
      sent: 0,
      failed: 0,
      total: 0,
      message: "No recipients with email addresses found.",
    });
  }
  const E = (e) => e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  let N = 0;
  let y = 0;
  for (let e of w) {
    try {
      const t = body
        .replace(/\{tenantName\}/g, `${e.firstName} ${e.lastName}`)
        .replace(/\{firstName\}/g, e.firstName)
        .replace(/\{lastName\}/g, e.lastName);
      const a = `
        <div style="font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;max-width:600px;margin:0 auto;background:#ffffff">
          <div style="background:#f59e0b;height:5px;border-radius:3px 3px 0 0"></div>
          <div style="padding:36px 40px;border:1px solid #e7e5e4;border-top:none;border-radius:0 0 10px 10px">
            <img src="${process.env.NEXTAUTH_URL ?? "http://localhost:3000"}/logo.png"
                 alt="Swiss Properties" width="140" style="margin-bottom:24px;display:block" />
            <p style="margin:0 0 20px;font-size:15px;color:#374151;line-height:1.6">
              Dear ${E(e.firstName)} ${E(e.lastName)},
            </p>
            <div style="font-size:15px;color:#374151;line-height:1.7;white-space:pre-wrap">
              ${E(t)}
            </div>
            <div style="margin-top:32px;padding-top:20px;border-top:1px solid #f0ede8;font-size:12px;color:#9ca3af">
              Swiss Properties Management System &bull; This email was sent to ${E(e.email)}
            </div>
          </div>
        </div>`;
      await f.emails.send({ from: g, to: e.email, subject: subject, html: a });
      N++;
    } catch {
      y++;
    }
  }
  try {
    await logAudit("EMAIL_CAMPAIGN", "Tenant", group, a.user?.id, a.user?.name ?? undefined, {
      subject: subject,
      group: group,
      sent: N,
      failed: y,
      total: w.length,
    });
  } catch {}
  return NextResponse.json({ sent: N, failed: y, total: w.length });
});
export const GET = withErrorHandler(async function GET(e) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const t = await getActiveBrand();
  if (!t) {
    return NextResponse.json({ all: 0, overdue: 0, expiring30: 0, expiring60: 0 });
  }
  const a = new Date();
  const o = addDays(a, 30);
  const l = addDays(a, 60);
  const [d, c, m, h] = await Promise.all([
    prisma.tenant.count({ where: { brand: t, email: { not: null } } }),
    prisma.tenant.count({
      where: {
        brand: t,
        email: { not: null },
        leases: { some: { status: "ACTIVE", payments: { some: { status: "OVERDUE" } } } },
      },
    }),
    prisma.tenant.count({
      where: {
        brand: t,
        email: { not: null },
        leases: { some: { status: "ACTIVE", endDate: { gte: a, lte: o } } },
      },
    }),
    prisma.tenant.count({
      where: {
        brand: t,
        email: { not: null },
        leases: { some: { status: "ACTIVE", endDate: { gte: a, lte: l } } },
      },
    }),
  ]);
  return NextResponse.json({ all: d, overdue: c, expiring30: m, expiring60: h });
});

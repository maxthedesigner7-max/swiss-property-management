// Reconstructed from the production build (module 289548).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { logAudit } from "@/lib/audit";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const h = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const m = process.env.RESEND_FROM_EMAIL ?? "Swiss Properties <noreply@swissproperties.net>";
const v = z.object({
  tenantIds: z.array(z.string()).min(1).max(200),
  subject: z.string().min(1).max(200),
  body: z.string().min(1).max(1e4),
});
export const POST = withErrorHandler(async function POST(e) {
  const t = await getServerSession(authOptions);
  if (!t) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const a = await e.json();
  const o = v.safeParse(a);
  if (!o.success) {
    return NextResponse.json({ error: o.error.flatten() }, { status: 400 });
  }
  const { tenantIds, subject, body } = o.data;
  const R = await getActiveBrand();
  const g = await prisma.tenant.findMany({
    where: { id: { in: tenantIds }, email: { not: null }, ...(R ? { brand: R } : {}) },
    select: { id: true, firstName: true, lastName: true, email: true },
  });
  if (!h) {
    return NextResponse.json(
      { error: "Email service not configured (RESEND_API_KEY missing)" },
      { status: 503 },
    );
  }
  const f = (e) =>
    e
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  let w = 0;
  let E = 0;
  for (let e of g) {
    if (e.email) {
      try {
        const t = f(e.firstName);
        const a = f(e.lastName);
        const r = f(body);
        const n = f(subject);
        const i = `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
          <div style="background:#f59e0b;height:4px;border-radius:2px 2px 0 0"></div>
          <div style="padding:32px;border:1px solid #e7e5e4;border-top:none;border-radius:0 0 8px 8px">
            <p>Dear ${t} ${a},</p>
            <div style="white-space:pre-wrap;line-height:1.6">${r}</div>
            <p style="color:#6b7280;font-size:12px;margin-top:24px;border-top:1px solid #f0f0f0;padding-top:12px">Swiss Properties Management System</p>
          </div>
        </div>
      `;
        await h.emails.send({ from: m, to: e.email, subject: n, html: i });
        w++;
      } catch {
        E++;
      }
    }
  }
  try {
    await logAudit(
      "MASS_EMAIL",
      "Tenant",
      tenantIds.join(","),
      t.user?.id,
      t.user?.name ?? undefined,
      { subject: subject, sent: w, failed: E, total: g.length },
    );
  } catch (e) {
    console.error("[audit] Failed to log Tenant MASS_EMAIL:", e);
  }
  return NextResponse.json({ sent: w, failed: E, total: g.length });
});

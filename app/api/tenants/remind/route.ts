// Reconstructed from the production build (module 447558).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { logAudit } from "@/lib/audit";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { NotifyTemplates, sendSms, sendWhatsApp } from "@/lib/notify";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const m = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const C = process.env.RESEND_FROM_EMAIL ?? "Swiss Properties <noreply@swissproperties.net>";
const g = z.object({
  tenantIds: z.array(z.string()).min(1).max(200),
  channel: z.enum(["email", "whatsapp", "both"]),
});
function h(e) {
  return e
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
export const POST = withErrorHandler(async function POST(e) {
  const t = await getServerSession(authOptions);
  if (!t) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const r = await e.json();
  const i = g.safeParse(r);
  if (!i.success) {
    return NextResponse.json({ error: i.error.flatten() }, { status: 400 });
  }
  const { tenantIds, channel } = i.data;
  const f = await getActiveBrand();
  const y = await prisma.tenant.findMany({
    where: { id: { in: tenantIds }, ...(f ? { brand: f } : {}) },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      leases: {
        where: { status: "ACTIVE" },
        take: 1,
        select: {
          rentAmount: true,
          unit: { select: { unitNumber: true, property: { select: { name: true } } } },
          payments: {
            where: { status: { in: ["PENDING", "OVERDUE"] } },
            orderBy: { dueDate: "asc" },
            take: 1,
            select: { dueDate: true, amount: true, status: true },
          },
        },
      },
    },
  });
  let v = 0;
  let R = 0;
  const E = [];
  for (let e of y) {
    const t = `${e.firstName} ${e.lastName}`;
    const r = e.leases[0] ?? null;
    if (!r) {
      E.push(`${t}: no active lease`);
      R++;
      continue;
    }
    const n = r.unit.unitNumber;
    const s = r.unit.property.name;
    const a = r.payments[0] ?? null;
    const o = (a ? Number(a.amount) : Number(r.rentAmount)).toLocaleString("en-AE", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
    const i = a
      ? new Date(a.dueDate).toLocaleDateString("en-AE", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : "the end of this month";
    const l = a ? Math.max(0, Math.ceil((new Date(a.dueDate).getTime() - Date.now()) / 864e5)) : 0;
    const c =
      a && a.status === "OVERDUE"
        ? NotifyTemplates.paymentOverdue({
            tenantName: e.firstName,
            amount: o,
            unitNumber: n,
            propertyName: s,
            daysOverdue: Math.abs(l),
          })
        : `Hi ${e.firstName}, this is a friendly reminder that your rent of AED ${o} for Unit ${n} at ${s} is due on ${i}. Please ensure timely payment.`;
    let d = false;
    if (channel === "email" || channel === "both") {
      if (e.email) {
        if (m) {
          try {
            const t = h(e.firstName);
            const r = h(e.lastName);
            const a = h(n);
            const o = h(s);
            const i = h(c);
            const l = `
            <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
              <div style="background:#f59e0b;height:4px;border-radius:2px 2px 0 0"></div>
              <div style="padding:32px;border:1px solid #e7e5e4;border-top:none;border-radius:0 0 8px 8px">
                <p>Dear ${t} ${r},</p>
                <p style="line-height:1.6">${i}</p>
                <p style="color:#6b7280;font-size:12px;margin-top:24px;border-top:1px solid #f0f0f0;padding-top:12px">
                  Swiss Properties Management — Unit ${a}, ${o}
                </p>
              </div>
            </div>
          `;
            await m.emails.send({
              from: C,
              to: e.email,
              subject: `Payment Reminder — Unit ${n}, ${s}`,
              html: l,
            });
            d = true;
          } catch (r) {
            const e = r instanceof Error ? r.message : String(r);
            E.push(`${t}: email failed — ${e}`);
            if (channel === "email") {
              R++;
              continue;
            }
          }
        } else if ((E.push(`${t}: email service not configured`), channel === "email")) {
          R++;
          continue;
        }
      } else if ((E.push(`${t}: no email address`), channel === "email")) {
        R++;
        continue;
      }
    }
    if (channel === "whatsapp" || channel === "both") {
      if (e.phone) {
        if (await sendWhatsApp(e.phone, c)) {
          d = true;
        } else if (await sendSms(e.phone, c)) {
          d = true;
        } else if ((E.push(`${t}: WhatsApp/SMS both failed`), channel === "whatsapp" && !d)) {
          R++;
          continue;
        }
      } else if ((E.push(`${t}: no phone number`), channel === "whatsapp" && !d)) {
        R++;
        continue;
      }
    }
    if (d) {
      v++;
    } else {
      if (channel === "both") {
        R++;
      }
    }
  }
  try {
    await logAudit(
      "SEND_REMINDER",
      "Tenant",
      tenantIds.join(","),
      t.user?.id,
      t.user?.name ?? undefined,
      { channel: channel, sent: v, failed: R, total: y.length, errors: E },
    );
  } catch (e) {
    console.error("[audit] Failed to log SEND_REMINDER:", e);
  }
  return NextResponse.json({ sent: v, failed: R, errors: E });
});

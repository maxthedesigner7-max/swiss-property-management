// Reconstructed from the production build (module 10699).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
const d = ["PENDING", "PAID", "OVERDUE"];
const p = ["BANK_TRANSFER", "CASH", "CARD"];
export const POST = withErrorHandler(async (e) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const t = await e.json();
  if (!Array.isArray(t)) {
    return NextResponse.json({ error: "Body must be an array" }, { status: 400 });
  }
  const a = await getActiveBrand();
  const o = [...new Set(t.map((e) => e.leaseId).filter(Boolean))];
  const u = await prisma.lease.findMany({
    where: { id: { in: o }, ...(a ? { unit: { property: { brand: a } } } : {}) },
    select: { id: true },
  });
  const c = new Set(u.map((e) => e.id));
  const h = [];
  const m = [];
  for (let e = 0; e < t.length; e++) {
    const a = t[e];
    const n = `Row ${e + 1}`;
    if (!a.leaseId || typeof a.leaseId != "string" || a.leaseId.trim() === "") {
      h.push(`${n}: leaseId is required`);
      continue;
    }
    if (!c.has(a.leaseId.trim())) {
      h.push(`${n}: lease "${a.leaseId}" not found`);
      continue;
    }
    const r = Number(a.amount);
    if (isNaN(r) || r <= 0) {
      h.push(`${n}: amount must be a positive number`);
      continue;
    }
    const i = new Date(a.dueDate);
    if (isNaN(i.getTime())) {
      h.push(`${n}: dueDate "${a.dueDate}" is not a valid date`);
      continue;
    }
    if (!d.includes(a.status)) {
      h.push(`${n}: status must be one of ${d.join(", ")}`);
      continue;
    }
    let s = null;
    if (a.method && a.method.trim() !== "") {
      if (!p.includes(a.method.trim())) {
        h.push(`${n}: method must be one of ${p.join(", ")} or empty`);
        continue;
      }
      s = a.method.trim();
    }
    m.push({
      leaseId: a.leaseId.trim(),
      amount: r,
      dueDate: i,
      status: a.status,
      method: s,
      notes: a.notes && a.notes.trim() !== "" ? a.notes.trim() : null,
    });
  }
  let R = 0;
  if (m.length > 0) {
    R = (await prisma.payment.createMany({ data: m })).count;
  }
  return NextResponse.json({ imported: R, errors: h });
});

// Reconstructed from the production build (module 994378).
import { format } from "date-fns";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { receivedBetweenWhere, receivedOf } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
function d(e) {
  if (e == null) {
    return "";
  }
  const t = String(e);
  return t.includes(",") || t.includes('"') || t.includes("\n") ? `"${t.replace(/"/g, '""')}"` : t;
}
function p(...e) {
  return e.map(d).join(",");
}
export const GET = withErrorHandler(async function GET(e) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(e.url);
  const a = searchParams.get("format") ?? "pl";
  const u = parseInt(searchParams.get("year") ?? String(new Date().getFullYear()), 10);
  const d = searchParams.get("propertyId") ?? undefined;
  const c = searchParams.get("from");
  const y = searchParams.get("to");
  const m = new Date(c || Date.UTC(u, 0, 1));
  const f = new Date(y ? `${y}T23:59:59.999Z` : Date.UTC(u + 1, 0, 1));
  const h = await getActiveBrand();
  if (!h) {
    return NextResponse.json({ error: "No workspace selected" }, { status: 400 });
  }
  if (d) {
    const e = await prisma.property.findUnique({ where: { id: d }, select: { brand: true } });
    if (!e || e.brand !== h) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }
  }
  const E = d ? { id: d } : { brand: h };
  const N = { lease: { unit: { property: E } } };
  const g = { property: E };
  const R = { brand: h, ...(d ? { propertyId: d } : {}) };
  let w = "";
  let $ = "";
  if (a === "quickbooks") {
    const e = await prisma.payment.findMany({
      where: { ...receivedBetweenWhere(m, f), ...N },
      include: {
        lease: {
          include: {
            tenant: { select: { firstName: true, lastName: true } },
            unit: { include: { property: { select: { name: true } } } },
          },
        },
      },
      orderBy: { paidDate: "asc" },
    });
    const [t, a] = await Promise.all([
      prisma.expense.findMany({
        where: { date: { gte: m, lt: f }, ...g },
        include: { property: { select: { name: true } } },
        orderBy: { date: "asc" },
      }),
      prisma.journalEntry.findMany({
        where: { date: { gte: m, lt: f }, ...R },
        include: { property: { select: { name: true } } },
        orderBy: { date: "asc" },
      }),
    ]);
    const r = [
      "!TRNS	TRNSTYPE	DATE	ACCNT	NAME	AMOUNT	MEMO",
      "!SPL	TRNSTYPE	DATE	ACCNT	NAME	AMOUNT	MEMO",
      "!ENDTRNS",
    ];
    for (let t of e) {
      const e = format(new Date(t.paidDate), "MM/dd/yyyy");
      const a = `${t.lease.tenant.firstName} ${t.lease.tenant.lastName}`;
      const n = `Rent - Unit ${t.lease.unit.unitNumber}, ${t.lease.unit.property.name}`;
      r.push(`TRNS	INVOICE	${e}	Accounts Receivable	${a}	${receivedOf(t).toFixed(2)}	${n}`);
      r.push(`SPL	INVOICE	${e}	Rental Income	${a}	-${receivedOf(t).toFixed(2)}	${n}`);
      r.push("ENDTRNS");
    }
    for (let e of t) {
      const t = format(new Date(e.date), "MM/dd/yyyy");
      const a = `${e.description} - ${e.property.name}`;
      r.push(`TRNS	EXPENSE	${t}	Accounts Payable	${e.vendor ?? "Vendor"}	-${e.amount}	${a}`);
      r.push(`SPL	EXPENSE	${t}	${e.category}	${e.vendor ?? "Vendor"}	${e.amount}	${a}`);
      r.push("ENDTRNS");
    }
    for (let e of a) {
      const t = format(new Date(e.date), "MM/dd/yyyy");
      const a = `[${e.type}] ${e.description}${e.property ? ` - ${e.property.name}` : ""}`;
      const n = Number(e.amount);
      const o = e.type === "INCOME";
      const i = o ? "INVOICE" : "EXPENSE";
      const l = o ? "Accounts Receivable" : "Accounts Payable";
      r.push(`TRNS	${i}	${t}	${l}	${e.category}	${o ? n : -n}	${a}`);
      r.push(`SPL	${i}	${t}	${e.category}	${e.category}	${o ? -n : n}	${a}`);
      r.push("ENDTRNS");
    }
    return new NextResponse(r.join("\n"), {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename="quickbooks-${u}.iif"`,
      },
    });
  }
  if (a === "xero") {
    const e = await prisma.payment.findMany({
      where: { ...receivedBetweenWhere(m, f), ...N },
      include: {
        lease: {
          include: {
            tenant: { select: { firstName: true, lastName: true } },
            unit: { include: { property: { select: { name: true } } } },
          },
        },
      },
      orderBy: { paidDate: "asc" },
    });
    const [t, a] = await Promise.all([
      prisma.expense.findMany({
        where: { date: { gte: m, lt: f }, ...g },
        include: { property: { select: { name: true } } },
        orderBy: { date: "asc" },
      }),
      prisma.journalEntry.findMany({
        where: { date: { gte: m, lt: f }, ...R },
        include: { property: { select: { name: true } } },
        orderBy: { date: "asc" },
      }),
    ]);
    const r = [
      p("*Date", "*Amount", "Payee", "Description", "Reference", "Cheque Number", "Currency"),
    ];
    for (let t of e) {
      r.push(
        p(
          format(new Date(t.paidDate), "dd/MM/yyyy"),
          receivedOf(t).toFixed(2),
          `${t.lease.tenant.firstName} ${t.lease.tenant.lastName}`,
          `Rent - Unit ${t.lease.unit.unitNumber}, ${t.lease.unit.property.name}`,
          t.receiptNumber ?? t.id.slice(0, 8),
          "",
          "AED",
        ),
      );
    }
    for (let e of t) {
      r.push(
        p(
          format(new Date(e.date), "dd/MM/yyyy"),
          `-${Number(e.amount).toFixed(2)}`,
          e.vendor ?? "",
          `${e.description} - ${e.property.name}`,
          e.id.slice(0, 8),
          "",
          "AED",
        ),
      );
    }
    for (let e of a) {
      const t = Number(e.amount);
      r.push(
        p(
          format(new Date(e.date), "dd/MM/yyyy"),
          (e.type === "INCOME" ? t : -t).toFixed(2),
          e.category,
          `[${e.type}] ${e.description}${e.property ? ` - ${e.property.name}` : ""}`,
          e.reference ?? e.id.slice(0, 8),
          "",
          "AED",
        ),
      );
    }
    return new NextResponse(r.join("\n"), {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="xero-${u}.csv"`,
      },
    });
  }
  if (a === "pl") {
    const [e, t, a, n] = await Promise.all([
      prisma.payment.findMany({
        where: { ...receivedBetweenWhere(m, f), ...N },
        select: { amount: true, amountPaid: true, status: true, paidDate: true },
      }),
      prisma.expense.findMany({
        where: { date: { gte: m, lt: f }, ...g },
        select: { amount: true, date: true },
      }),
      prisma.journalEntry.findMany({
        where: { date: { gte: m, lt: f }, ...R },
        select: { amount: true, date: true, type: true },
      }),
      prisma.bookingReservation.findMany({
        where: {
          status: { not: "CANCELLED" },
          payoutStatus: "RECEIVED",
          checkIn: { gte: m, lt: f },
          bookingAccount: { unit: { property: E } },
        },
        select: { netPayout: true, checkIn: true },
      }),
    ]);
    const r = Array(12).fill(0);
    const o = Array(12).fill(0);
    for (let t of e) {
      r[new Date(t.paidDate).getMonth()] += Math.round(100 * receivedOf(t));
    }
    for (let e of t) {
      o[new Date(e.date).getMonth()] += Math.round(100 * Number(e.amount));
    }
    for (let e of n) {
      r[new Date(e.checkIn).getMonth()] += Math.round(100 * Number(e.netPayout));
    }
    for (let e of a) {
      const t = new Date(e.date).getMonth();
      const a = Math.round(100 * Number(e.amount));
      if (e.type === "INCOME") {
        r[t] += a;
      } else {
        if (e.type === "EXPENSE") {
          o[t] += a;
        } else {
          if (e.type === "ADJUSTMENT") {
            r[t] -= a;
          }
        }
      }
    }
    const s = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    w = "Month,Income (AED),Expenses (AED),Net (AED)\n";
    for (let e = 0; e < 12; e++) {
      const t = r[e] / 100;
      const a = o[e] / 100;
      w += p(s[e], t.toFixed(2), a.toFixed(2), (t - a).toFixed(2)) + "\n";
    }
    const l = r.reduce((e, t) => e + t, 0) / 100;
    const d = o.reduce((e, t) => e + t, 0) / 100;
    w += p("TOTAL", l.toFixed(2), d.toFixed(2), (l - d).toFixed(2)) + "\n";
    $ = `pl-report-${u}.csv`;
  } else if (a === "journal") {
    const e = await prisma.journalEntry.findMany({
      where: { date: { gte: m, lt: f }, ...R },
      include: { property: { select: { name: true } } },
      orderBy: { date: "asc" },
    });
    for (let t of ((w =
      "Date,Type,Category,Description,Property,Reference,Amount (AED),VAT (AED)\n"),
    e)) {
      w +=
        p(
          t.date.toISOString().slice(0, 10),
          t.type,
          t.category,
          t.description,
          t.property?.name ?? "",
          t.reference ?? "",
          Number(t.amount).toFixed(2),
          t.vatAmount != null ? Number(t.vatAmount).toFixed(2) : "",
        ) + "\n";
    }
    $ = "journal-entries.csv";
  } else {
    const e = await prisma.payment.findMany({
      where: { ...receivedBetweenWhere(m, f), ...N },
      include: { lease: { include: { tenant: true, unit: { include: { property: true } } } } },
      orderBy: { paidDate: "asc" },
    });
    const [t, a] = await Promise.all([
      prisma.expense.findMany({
        where: { date: { gte: m, lt: f }, ...g },
        include: { property: true },
        orderBy: { date: "asc" },
      }),
      prisma.journalEntry.findMany({
        where: { date: { gte: m, lt: f }, ...R },
        orderBy: { date: "asc" },
      }),
    ]);
    const n = [];
    for (let t of e) {
      n.push({
        date: t.paidDate,
        type: "INCOME",
        description: `Rent - ${t.lease.tenant.firstName} ${t.lease.tenant.lastName}, Unit ${t.lease.unit.unitNumber}${t.status === "PARTIAL" ? " (part payment)" : ""}`,
        reference: t.receiptNumber ?? t.id,
        amount: receivedOf(t),
      });
    }
    for (let e of t) {
      n.push({
        date: e.date,
        type: "EXPENSE",
        description: `${e.description}${e.vendor ? ` (${e.vendor})` : ""}`,
        reference: e.category,
        amount: Number(e.amount),
      });
    }
    for (let e of a) {
      n.push({
        date: e.date,
        type: e.type,
        description: `[${e.type}] ${e.description}${e.reference ? ` \xb7 Ref: ${e.reference}` : ""}`,
        reference: e.reference ?? e.category,
        amount: Number(e.amount),
      });
    }
    n.sort((e, t) => e.date.getTime() - t.date.getTime());
    w = "Date,Type,Description,Reference,Amount (AED),Balance (AED)\n";
    let r = 0;
    for (let e of n) {
      r += e.type === "INCOME" ? Math.round(100 * e.amount) : -Math.round(100 * e.amount);
      w +=
        p(
          e.date.toISOString().slice(0, 10),
          e.type,
          e.description,
          e.reference,
          `${e.type === "INCOME" ? "" : "-"}${e.amount.toFixed(2)}`,
          (r / 100).toFixed(2),
        ) + "\n";
    }
    $ = `ledger-${u}.csv`;
  }
  return new NextResponse(w, {
    headers: { "Content-Type": "text/csv", "Content-Disposition": `attachment; filename="${$}"` },
  });
});

// Reconstructed from the production build (module 562004).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { receivedOf } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const d = z.object({
  entity: z.enum(["payments", "leases", "expenses", "maintenance", "tenants", "properties"]),
  filters: z
    .object({
      from: z.string().optional(),
      to: z.string().optional(),
      status: z.string().optional(),
      propertyId: z.string().optional(),
    })
    .optional(),
  groupBy: z.enum(["month", "property", "category", "status", "none"]).optional().default("none"),
  limit: z.number().int().min(1).max(500).optional().default(100),
});
export const POST = withErrorHandler(async function POST(e) {
  let t;
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    t = await e.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const a = d.safeParse(t);
  if (!a.success) {
    return NextResponse.json({ error: a.error.issues[0]?.message }, { status: 400 });
  }
  const { entity, filters = {}, groupBy = "none", limit = 100 } = a.data;
  const m = filters.from ? new Date(filters.from) : undefined;
  const y = filters.to ? new Date(`${filters.to}T23:59:59.999Z`) : undefined;
  const h = await getActiveBrand();
  if (!h) {
    return NextResponse.json({ columns: [], rows: [], total: 0 });
  }
  if (filters.propertyId) {
    const e = await prisma.property.findUnique({
      where: { id: filters.propertyId },
      select: { brand: true },
    });
    if (!e || e.brand !== h) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }
  }
  let f = [];
  let g = [];
  switch (entity) {
    case "payments": {
      const e = await prisma.payment.findMany({
        where: {
          lease: {
            unit: { property: filters.propertyId ? { id: filters.propertyId } : { brand: h } },
          },
          ...(filters.status ? { status: filters.status } : {}),
          ...(m || y ? { dueDate: { ...(m ? { gte: m } : {}), ...(y ? { lte: y } : {}) } } : {}),
        },
        include: {
          lease: {
            include: {
              tenant: { select: { firstName: true, lastName: true } },
              unit: { include: { property: { select: { name: true } } } },
            },
          },
        },
        orderBy: { dueDate: "desc" },
        take: limit,
      });
      if (groupBy === "month") {
        const t = {};
        for (let a of e) {
          const e = new Date(a.dueDate).toISOString().slice(0, 7);
          if (!t[e]) {
            t[e] = { count: 0, total: 0, paid: 0 };
          }
          t[e].count++;
          t[e].total += Number(a.amount);
          t[e].paid += receivedOf(a);
        }
        f = ["Month", "Count", "Total Amount", "Paid Amount", "Outstanding"];
        g = Object.entries(t)
          .sort(([e], [t]) => e.localeCompare(t))
          .map(([e, t]) => ({
            Month: e,
            Count: t.count,
            "Total Amount": t.total.toFixed(2),
            "Paid Amount": t.paid.toFixed(2),
            Outstanding: (t.total - t.paid).toFixed(2),
          }));
      } else if (groupBy === "status") {
        const t = {};
        for (let a of e) {
          if (!t[a.status]) {
            t[a.status] = { count: 0, total: 0 };
          }
          t[a.status].count++;
          t[a.status].total += Number(a.amount);
        }
        f = ["Status", "Count", "Total Amount"];
        g = Object.entries(t).map(([e, t]) => ({
          Status: e,
          Count: t.count,
          "Total Amount": t.total.toFixed(2),
        }));
      } else if (groupBy === "property") {
        const t = {};
        for (let a of e) {
          const e = a.lease.unit.property.name;
          if (!t[e]) {
            t[e] = { count: 0, total: 0 };
          }
          t[e].count++;
          t[e].total += Number(a.amount);
        }
        f = ["Property", "Count", "Total Amount"];
        g = Object.entries(t)
          .sort(([, e], [, t]) => t.total - e.total)
          .map(([e, t]) => ({ Property: e, Count: t.count, "Total Amount": t.total.toFixed(2) }));
      } else {
        f = ["ID", "Due Date", "Paid Date", "Amount", "Status", "Tenant", "Unit", "Property"];
        g = e.map((e) => ({
          ID: e.id.slice(0, 8),
          "Due Date": e.dueDate.toISOString().slice(0, 10),
          "Paid Date": e.paidDate?.toISOString().slice(0, 10) ?? "—",
          Amount: Number(e.amount).toFixed(2),
          Status: e.status,
          Tenant: `${e.lease.tenant.firstName} ${e.lease.tenant.lastName}`,
          Unit: e.lease.unit.unitNumber,
          Property: e.lease.unit.property.name,
        }));
      }
      break;
    }
    case "expenses": {
      const e = await prisma.expense.findMany({
        where: {
          property: filters.propertyId ? { id: filters.propertyId } : { brand: h },
          ...(m || y ? { date: { ...(m ? { gte: m } : {}), ...(y ? { lte: y } : {}) } } : {}),
        },
        include: { property: { select: { name: true } } },
        orderBy: { date: "desc" },
        take: limit,
      });
      if (groupBy === "category") {
        const t = {};
        for (let a of e) {
          if (!t[a.category]) {
            t[a.category] = { count: 0, total: 0 };
          }
          t[a.category].count++;
          t[a.category].total += Number(a.amount);
        }
        f = ["Category", "Count", "Total Amount"];
        g = Object.entries(t)
          .sort(([, e], [, t]) => t.total - e.total)
          .map(([e, t]) => ({ Category: e, Count: t.count, "Total Amount": t.total.toFixed(2) }));
      } else if (groupBy === "property") {
        const t = {};
        for (let a of e) {
          const e = a.property.name;
          if (!t[e]) {
            t[e] = { count: 0, total: 0 };
          }
          t[e].count++;
          t[e].total += Number(a.amount);
        }
        f = ["Property", "Count", "Total Amount"];
        g = Object.entries(t)
          .sort(([, e], [, t]) => t.total - e.total)
          .map(([e, t]) => ({ Property: e, Count: t.count, "Total Amount": t.total.toFixed(2) }));
      } else {
        f = ["Date", "Description", "Category", "Amount", "Vendor", "Property", "Approval"];
        g = e.map((e) => ({
          Date: e.date.toISOString().slice(0, 10),
          Description: e.description,
          Category: e.category,
          Amount: Number(e.amount).toFixed(2),
          Vendor: e.vendor ?? "—",
          Property: e.property.name,
          Approval: e.approvalStatus,
        }));
      }
      break;
    }
    case "maintenance": {
      const e = await prisma.maintenanceRequest.findMany({
        where: {
          unit: { property: filters.propertyId ? { id: filters.propertyId } : { brand: h } },
          ...(filters.status ? { status: filters.status } : {}),
          ...(m || y
            ? { reportedDate: { ...(m ? { gte: m } : {}), ...(y ? { lte: y } : {}) } }
            : {}),
        },
        include: { unit: { include: { property: { select: { name: true } } } } },
        orderBy: { reportedDate: "desc" },
        take: limit,
      });
      if (groupBy === "status") {
        const t = {};
        for (let a of e) {
          t[a.status] = (t[a.status] ?? 0) + 1;
        }
        f = ["Status", "Count"];
        g = Object.entries(t).map(([e, t]) => ({ Status: e, Count: t }));
      } else if (groupBy === "category") {
        const t = {};
        for (let a of e) {
          t[a.category] = (t[a.category] ?? 0) + 1;
        }
        f = ["Category", "Count"];
        g = Object.entries(t)
          .sort(([, e], [, t]) => t - e)
          .map(([e, t]) => ({ Category: e, Count: t }));
      } else {
        f = ["Date", "Title", "Category", "Priority", "Status", "Unit", "Property"];
        g = e.map((e) => ({
          Date: e.reportedDate.toISOString().slice(0, 10),
          Title: e.title,
          Category: e.category,
          Priority: e.priority,
          Status: e.status,
          Unit: e.unit.unitNumber,
          Property: e.unit.property.name,
        }));
      }
      break;
    }
    case "leases": {
      const e = await prisma.lease.findMany({
        where: {
          unit: { property: filters.propertyId ? { id: filters.propertyId } : { brand: h } },
          ...(filters.status ? { status: filters.status } : {}),
        },
        include: {
          tenant: { select: { firstName: true, lastName: true } },
          unit: { include: { property: { select: { name: true } } } },
        },
        orderBy: { startDate: "desc" },
        take: limit,
      });
      f = ["Start", "End", "Rent (AED)", "Status", "Tenant", "Unit", "Property"];
      g = e.map((e) => ({
        Start: e.startDate.toISOString().slice(0, 10),
        End: e.endDate?.toISOString().slice(0, 10) ?? "—",
        "Rent (AED)": Number(e.rentAmount).toFixed(2),
        Status: e.status,
        Tenant: `${e.tenant.firstName} ${e.tenant.lastName}`,
        Unit: e.unit.unitNumber,
        Property: e.unit.property.name,
      }));
      break;
    }
    case "tenants": {
      const e = await prisma.tenant.findMany({
        where: { brand: h },
        include: {
          leases: {
            include: {
              unit: { include: { property: { select: { name: true } } } },
              payments: { select: { id: true } },
            },
          },
          _count: { select: { leases: true } },
        },
        take: limit,
        orderBy: { createdAt: "desc" },
      });
      f = [
        "Name",
        "Email",
        "Phone",
        "Active Lease",
        "Unit",
        "Property",
        "Total Leases",
        "Total Payments",
      ];
      g = e.map((e) => {
        const t = e.leases.find((e) => e.status === "ACTIVE");
        const a = e.leases.reduce((e, t) => e + t.payments.length, 0);
        return {
          Name: `${e.firstName} ${e.lastName}`,
          Email: e.email ?? "—",
          Phone: e.phone ?? "—",
          "Active Lease": t ? "Yes" : "No",
          Unit: t?.unit.unitNumber ?? "—",
          Property: t?.unit.property.name ?? "—",
          "Total Leases": e._count.leases,
          "Total Payments": a,
        };
      });
      break;
    }
    case "properties": {
      const e = await prisma.property.findMany({
        where: { brand: h },
        include: { units: true, expenses: { select: { amount: true } } },
        take: limit,
      });
      f = [
        "Name",
        "City",
        "Type",
        "Units",
        "Occupied",
        "Occupancy %",
        "Monthly Revenue",
        "Total Expenses",
      ];
      g = e.map((e) => {
        const t = e.units.filter((e) => e.status === "OCCUPIED").length;
        const a = e.units
          .filter((e) => e.status === "OCCUPIED")
          .reduce((e, t) => e + Number(t.rentAmount), 0);
        const n = e.expenses.reduce((e, t) => e + Number(t.amount), 0);
        return {
          Name: e.name,
          City: e.city,
          Type: e.type,
          Units: e.units.length,
          Occupied: t,
          "Occupancy %": e.units.length > 0 ? Math.round((t / e.units.length) * 100) : 0,
          "Monthly Revenue": a.toFixed(2),
          "Total Expenses": n.toFixed(2),
        };
      });
    }
  }
  return NextResponse.json({ columns: f, rows: g, total: g.length });
});

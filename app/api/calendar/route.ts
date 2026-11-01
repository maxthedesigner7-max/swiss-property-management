// Reconstructed from the production build (module 281194).
import { addDays } from "date-fns";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
function p(e) {
  return e.replace(/[\\;,]/g, (e) => `\\${e}`).replace(/\n/g, "\\n");
}
function c(e) {
  return e
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
}
function h(e, t) {
  return `${e}-${t}@swissproperties.ae`;
}
export const GET = withErrorHandler(async (e) => {
  const { searchParams } = new URL(e.url);
  const n = searchParams.get("token");
  let u = null;
  if (n) {
    const e = process.env.CRON_SECRET;
    if (!e) {
      throw Error("CRON_SECRET env var is required");
    }
    if (n !== e) {
      return new NextResponse("Unauthorized", { status: 401 });
    }
  } else {
    if (!(await getServerSession(authOptions))) {
      return new NextResponse("Unauthorized", { status: 401 });
    }
    u = await getActiveBrand();
  }
  const d = u ? { property: { brand: u } } : {};
  const R = searchParams.get("type") ?? "all";
  const E = [];
  if (R === "leases" || R === "all") {
    for (let e of await prisma.lease.findMany({
      where: { status: "ACTIVE", unit: d },
      include: {
        tenant: { select: { firstName: true, lastName: true } },
        unit: {
          include: {
            property: { select: { name: true, street: true, city: true, emirate: true } },
          },
        },
      },
    })) {
      const t = `${e.tenant.firstName} ${e.tenant.lastName}`;
      const n = `${e.unit.property.street}, ${e.unit.property.city}`;
      E.push({
        uid: h("lease-start", e.id),
        summary: `Lease Start — ${t} (Unit ${e.unit.unitNumber})`,
        description: `Tenant: ${t}\\nProperty: ${e.unit.property.name}\\nUnit: ${e.unit.unitNumber}`,
        dtstart: new Date(e.startDate),
        dtend: addDays(new Date(e.startDate), 1),
        location: n,
        categories: "LEASE",
      });
      if (!e.endDate) {
        continue;
      }
      const a = new Date(e.endDate);
      E.push({
        uid: h("lease-end", e.id),
        summary: `Lease Expiry — ${t} (Unit ${e.unit.unitNumber})`,
        description: `Lease expires. Tenant: ${t}\\nProperty: ${e.unit.property.name}`,
        dtstart: a,
        dtend: addDays(a, 1),
        location: n,
        categories: "LEASE_EXPIRY",
      });
      const r = new Date();
      for (let i = 0; i < 6; i++) {
        const s = new Date(r.getFullYear(), r.getMonth() + i, 1);
        if (s > a) {
          break;
        }
        E.push({
          uid: h(`rent-${i}`, e.id),
          summary: `Rent Due — ${t}`,
          description: `Rent due for Unit ${e.unit.unitNumber}, ${e.unit.property.name}`,
          dtstart: s,
          dtend: addDays(s, 1),
          location: n,
          categories: "RENT_DUE",
        });
      }
    }
  }
  const m = (function (e, t) {
    const n = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Swiss Property Management//EN",
      `X-WR-CALNAME:${p(t)}`,
      "X-WR-TIMEZONE:Asia/Dubai",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
    ];
    for (let t of e) {
      n.push("BEGIN:VEVENT");
      n.push(`UID:${t.uid}`);
      n.push(`SUMMARY:${p(t.summary)}`);
      if (t.description) {
        n.push(`DESCRIPTION:${p(t.description)}`);
      }
      if (t.location) {
        n.push(`LOCATION:${p(t.location)}`);
      }
      if (t.categories) {
        n.push(`CATEGORIES:${t.categories}`);
      }
      n.push(`DTSTART:${c(t.dtstart)}`);
      n.push(`DTEND:${c(t.dtend)}`);
      n.push(`DTSTAMP:${c(new Date())}`);
      n.push("END:VEVENT");
    }
    n.push("END:VCALENDAR");
    return (
      n
        .map((e) => {
          const t = [];
          for (; e.length > 75; ) {
            t.push(e.slice(0, 75));
            e = " " + e.slice(75);
          }
          t.push(e);
          return t.join("\r\n");
        })
        .join("\r\n") + "\r\n"
    );
  })(
    E,
    R === "leases" ? "Swiss PM — Leases" : "Swiss Property Management",
  );
  return new NextResponse(m, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="swiss-pm-${R}.ics"`,
      "Cache-Control": "no-cache, no-store",
    },
  });
});

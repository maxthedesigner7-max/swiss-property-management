// Reconstructed from the production build (module 509358).
import { Document, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const p = StyleSheet.create({
  page: { fontFamily: "Helvetica", fontSize: 10, padding: 40, color: "#1a1a1a" },
  header: {
    marginBottom: 20,
    borderBottomWidth: 2,
    borderBottomColor: "#f59e0b",
    paddingBottom: 12,
  },
  headerTitle: { fontSize: 18, fontFamily: "Helvetica-Bold", color: "#92400e", marginBottom: 4 },
  headerPeriod: { fontSize: 11, color: "#6b7280" },
  kpiRow: { flexDirection: "row", gap: 10, marginBottom: 20 },
  kpiCard: {
    flex: 1,
    backgroundColor: "#fffbeb",
    borderRadius: 6,
    padding: 10,
    borderWidth: 1,
    borderColor: "#fde68a",
  },
  kpiLabel: { fontSize: 8, color: "#92400e", marginBottom: 3 },
  kpiValue: { fontSize: 14, fontFamily: "Helvetica-Bold", color: "#78350f" },
  kpiValueGreen: { fontSize: 14, fontFamily: "Helvetica-Bold", color: "#15803d" },
  kpiValueOrange: { fontSize: 14, fontFamily: "Helvetica-Bold", color: "#c2410c" },
  section: { marginBottom: 18 },
  sectionTitle: {
    fontSize: 12,
    fontFamily: "Helvetica-Bold",
    color: "#92400e",
    marginBottom: 6,
    paddingBottom: 3,
    borderBottomWidth: 1,
    borderBottomColor: "#fde68a",
  },
  accountHeader: {
    backgroundColor: "#fef3c7",
    padding: "5 8",
    borderRadius: 4,
    marginBottom: 4,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  accountName: { fontSize: 10, fontFamily: "Helvetica-Bold", color: "#78350f" },
  accountChannel: { fontSize: 9, color: "#92400e" },
  tRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
    paddingVertical: 4,
  },
  tHead: {
    flexDirection: "row",
    backgroundColor: "#fef9c3",
    paddingVertical: 5,
    borderRadius: 3,
    marginBottom: 2,
  },
  th: { fontFamily: "Helvetica-Bold", fontSize: 8, color: "#374151", paddingHorizontal: 5 },
  td: { fontSize: 8, color: "#4b5563", paddingHorizontal: 5 },
  tdRight: { fontSize: 8, color: "#4b5563", paddingHorizontal: 5, textAlign: "right" },
  accountSummaryRow: {
    flexDirection: "row",
    backgroundColor: "#f0fdf4",
    paddingVertical: 5,
    paddingHorizontal: 5,
    borderRadius: 3,
    marginTop: 3,
    marginBottom: 10,
  },
  accountSummaryLabel: { fontSize: 8, fontFamily: "Helvetica-Bold", color: "#15803d", flex: 2 },
  accountSummaryValue: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: "#15803d",
    flex: 1,
    textAlign: "right",
  },
  totalRow: {
    flexDirection: "row",
    backgroundColor: "#1c1917",
    padding: "6 8",
    borderRadius: 4,
    marginTop: 10,
  },
  totalLabel: { fontSize: 10, fontFamily: "Helvetica-Bold", color: "#ffffff", flex: 2 },
  totalValue: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: "#fbbf24",
    flex: 1,
    textAlign: "right",
  },
  noData: { fontSize: 9, color: "#9ca3af", fontStyle: "italic" },
  footer: {
    position: "absolute",
    bottom: 30,
    left: 40,
    right: 40,
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
    paddingTop: 8,
  },
  footerText: { fontSize: 8, color: "#9ca3af" },
});
function d(e) {
  return `AED ${new Intl.NumberFormat("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(e)}`;
}
function CU({ data }) {
  var t;
  const n = `${((t = data.month), new Date(2e3, t - 1, 1).toLocaleString("en-GB", { month: "long" }))} ${data.year}`;
  return (
    <Document>
      <Page size="A4" style={p.page}>
        <View style={p.header}>
          <Text style={p.headerTitle}>Swiss Properties — STR Monthly Report</Text>
          <Text style={p.headerPeriod}>{n}</Text>
        </View>
        <View style={p.kpiRow}>
          <View style={p.kpiCard}>
            <Text style={p.kpiLabel}>Total Reservations</Text>
            <Text style={p.kpiValue}>{data.totals.reservationCount}</Text>
          </View>
          <View style={p.kpiCard}>
            <Text style={p.kpiLabel}>Gross Revenue</Text>
            <Text style={p.kpiValue}>{d(data.totals.grossRevenue)}</Text>
          </View>
          <View style={p.kpiCard}>
            <Text style={p.kpiLabel}>Net Received</Text>
            <Text style={p.kpiValueGreen}>{d(data.totals.netReceived)}</Text>
          </View>
          <View style={p.kpiCard}>
            <Text style={p.kpiLabel}>Pending Payouts</Text>
            <Text style={p.kpiValueOrange}>{d(data.totals.pendingPayout)}</Text>
          </View>
        </View>
        {data.accounts.length === 0 ? (
          <Text style={p.noData}>No reservations found for this period.</Text>
        ) : (
          data.accounts.map((e, t) => (
            <View key={t} style={p.section}>
              <View style={p.accountHeader}>
                <Text style={p.accountName}>{e.accountName}</Text>
                <Text style={p.accountChannel}>
                  {e.channel.replace("_", ".")}
                  {" · "}
                  {e.unitLabel}
                </Text>
              </View>
              <View style={p.tHead}>
                <Text style={[p.th, { flex: 1.2 }]}>Ref</Text>
                <Text style={[p.th, { flex: 2 }]}>Guest</Text>
                <Text style={[p.th, { flex: 1 }]}>Check-in</Text>
                <Text style={[p.th, { flex: 1 }]}>Check-out</Text>
                <Text style={[p.th, { flex: 0.5, textAlign: "center" }]}>Nts</Text>
                <Text style={[p.th, { flex: 1.2, textAlign: "right" }]}>Gross</Text>
                <Text style={[p.th, { flex: 1.2, textAlign: "right" }]}>Fee</Text>
                <Text style={[p.th, { flex: 1.2, textAlign: "right" }]}>Net</Text>
                <Text style={[p.th, { flex: 1, textAlign: "center" }]}>Payout</Text>
              </View>
              {e.reservations.map((e, t) => (
                <View key={t} style={p.tRow}>
                  <Text style={[p.td, { flex: 1.2 }]}>{e.bookingRef.slice(0, 10)}</Text>
                  <Text style={[p.td, { flex: 2 }]}>{e.guestName}</Text>
                  <Text style={[p.td, { flex: 1 }]}>{e.checkIn}</Text>
                  <Text style={[p.td, { flex: 1 }]}>{e.checkOut}</Text>
                  <Text style={[p.td, { flex: 0.5, textAlign: "center" }]}>{e.nights}</Text>
                  <Text style={[p.tdRight, { flex: 1.2 }]}>{d(e.totalAmount)}</Text>
                  <Text style={[p.tdRight, { flex: 1.2, color: "#dc2626" }]}>
                    {d(e.commission)}
                  </Text>
                  <Text style={[p.tdRight, { flex: 1.2 }]}>{d(e.netPayout)}</Text>
                  <Text
                    style={[
                      p.td,
                      {
                        flex: 1,
                        textAlign: "center",
                        color: e.payoutStatus === "RECEIVED" ? "#15803d" : "#c2410c",
                      },
                    ]}
                  >
                    {e.payoutStatus === "RECEIVED" ? "Received" : "Pending"}
                  </Text>
                </View>
              ))}
              <View style={p.accountSummaryRow}>
                <Text style={[p.accountSummaryLabel]}>
                  Account Totals ({e.reservations.length}
                  {" bookings)"}
                </Text>
                <Text style={[p.accountSummaryValue, { color: "#374151" }]}>
                  {d(e.grossRevenue)}
                </Text>
                <Text style={[p.accountSummaryValue, { color: "#dc2626" }]}>{d(e.totalFees)}</Text>
                <Text style={[p.accountSummaryValue]}>{d(e.netReceived + e.pendingPayout)}</Text>
                <Text
                  style={[
                    p.accountSummaryValue,
                    { color: e.pendingPayout > 0 ? "#c2410c" : "#15803d" },
                  ]}
                >
                  {e.pendingPayout > 0 ? `${d(e.pendingPayout)} pend.` : "All received"}
                </Text>
              </View>
            </View>
          ))
        )}
        {data.accounts.length > 0 && (
          <View style={p.totalRow}>
            <Text style={[p.totalLabel]}>
              {"Grand Total — "}
              {data.totals.reservationCount}
              {" reservations"}
            </Text>
            <Text style={[p.totalValue]}>{d(data.totals.grossRevenue)}</Text>
            <Text style={[p.totalValue, { color: "#fca5a5" }]}>–{d(data.totals.totalFees)}</Text>
            <Text style={[p.totalValue, { color: "#86efac" }]}>
              {d(data.totals.netReceived + data.totals.pendingPayout)}
            </Text>
          </View>
        )}
        <View style={p.footer} fixed={true}>
          <Text style={p.footerText}>Swiss Properties — Confidential · STR Report</Text>
          <Text style={p.footerText}>
            {"Generated "}
            {data.generatedOn}
          </Text>
        </View>
      </Page>
    </Document>
  );
}
export const GET = withErrorHandler(async function GET(e) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(e.url);
  const n = new Date();
  const c = parseInt(searchParams.get("month") ?? String(n.getMonth() + 1), 10);
  const d = parseInt(searchParams.get("year") ?? String(n.getFullYear()), 10);
  const h = new Date(d, c - 1, 1);
  const p = new Date(d, c, 0, 23, 59, 59, 999);
  const x = await prisma.bookingReservation.findMany({
    where: { checkIn: { gte: h, lte: p }, status: { not: "CANCELLED" } },
    include: { bookingAccount: { include: { unit: { include: { property: true } } } } },
    orderBy: [{ bookingAccountId: "asc" }, { checkIn: "asc" }],
  });
  const f = new Map();
  for (let e of x) {
    const t = e.bookingAccount;
    if (!f.has(t.id)) {
      const e = t.unit ? `${t.unit.property?.name ?? ""} / Unit ${t.unit.unitNumber}` : "—";
      f.set(t.id, {
        accountId: t.id,
        accountName: t.name,
        channel: t.channel,
        unitLabel: e,
        reservations: [],
        grossRevenue: 0,
        totalFees: 0,
        netReceived: 0,
        pendingPayout: 0,
      });
    }
    const n = f.get(t.id);
    const o = Math.round((new Date(e.checkOut).getTime() - new Date(e.checkIn).getTime()) / 864e5);
    const a = Number(e.totalAmount);
    const r = Number(e.commission);
    const i = Number(e.netPayout);
    n.reservations.push({
      bookingRef: e.bookingRef,
      guestName: e.guestName,
      checkIn: e.checkIn.toISOString().slice(0, 10),
      checkOut: e.checkOut.toISOString().slice(0, 10),
      nights: o,
      totalAmount: a,
      commission: r,
      netPayout: i,
      payoutStatus: e.payoutStatus,
    });
    n.grossRevenue += a;
    n.totalFees += r;
    if (e.payoutStatus === "RECEIVED") {
      n.netReceived += i;
    } else {
      n.pendingPayout += i;
    }
  }
  const g = Array.from(f.values());
  const y = g.reduce(
    (e, t) => ({
      grossRevenue: e.grossRevenue + t.grossRevenue,
      totalFees: e.totalFees + t.totalFees,
      netReceived: e.netReceived + t.netReceived,
      pendingPayout: e.pendingPayout + t.pendingPayout,
      reservationCount: e.reservationCount + t.reservations.length,
    }),
    { grossRevenue: 0, totalFees: 0, netReceived: 0, pendingPayout: 0, reservationCount: 0 },
  );
  const m = n.toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });
  const R = await renderToBuffer(
    <CU data={{ month: c, year: d, accounts: g, totals: y, generatedOn: m }} />,
  );
  const v = `str-report-${d}-${String(c).padStart(2, "0")}.pdf`;
  return new NextResponse(new Uint8Array(R), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${v}"`,
      "Content-Length": String(R.byteLength),
    },
  });
});

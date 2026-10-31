// Reconstructed from the production build (module 751437).
import { Document, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const p = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const f = StyleSheet.create({
  page: { fontFamily: "Helvetica", fontSize: 8, padding: 30, color: "#1a1a1a" },
  header: {
    marginBottom: 16,
    borderBottomWidth: 2,
    borderBottomColor: "#f59e0b",
    paddingBottom: 10,
  },
  headerTitle: { fontSize: 16, fontFamily: "Helvetica-Bold", color: "#92400e", marginBottom: 3 },
  headerSub: { fontSize: 10, color: "#6b7280" },
  kpiRow: { flexDirection: "row", gap: 8, marginBottom: 16 },
  kpiCard: {
    flex: 1,
    backgroundColor: "#fffbeb",
    borderRadius: 5,
    padding: 8,
    borderWidth: 1,
    borderColor: "#fde68a",
  },
  kpiLabel: { fontSize: 7, color: "#92400e", marginBottom: 2 },
  kpiValue: { fontSize: 11, fontFamily: "Helvetica-Bold", color: "#78350f" },
  kpiValueGreen: { fontSize: 11, fontFamily: "Helvetica-Bold", color: "#15803d" },
  kpiValueOrange: { fontSize: 11, fontFamily: "Helvetica-Bold", color: "#c2410c" },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: "#92400e",
    marginBottom: 6,
    paddingBottom: 3,
    borderBottomWidth: 1,
    borderBottomColor: "#fde68a",
  },
  matrixHeaderRow: {
    flexDirection: "row",
    backgroundColor: "#fef3c7",
    paddingVertical: 4,
    borderRadius: 3,
    marginBottom: 2,
  },
  matrixRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
    paddingVertical: 3,
  },
  matrixRowAlt: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
    paddingVertical: 3,
    backgroundColor: "#fafaf9",
  },
  matrixTotalRow: {
    flexDirection: "row",
    backgroundColor: "#1c1917",
    paddingVertical: 4,
    borderRadius: 3,
    marginTop: 3,
  },
  cellAccount: {
    width: 90,
    paddingHorizontal: 4,
    fontFamily: "Helvetica-Bold",
    fontSize: 7,
    color: "#374151",
  },
  cellAccountData: { width: 90, paddingHorizontal: 4, fontSize: 7, color: "#374151" },
  cellMonth: { flex: 1, paddingHorizontal: 2, textAlign: "right" },
  cellMonthHeader: {
    flex: 1,
    paddingHorizontal: 2,
    textAlign: "right",
    fontFamily: "Helvetica-Bold",
    fontSize: 7,
    color: "#78350f",
  },
  cellTotal: { width: 52, paddingHorizontal: 4, textAlign: "right", fontFamily: "Helvetica-Bold" },
  cellTotalHeader: {
    width: 52,
    paddingHorizontal: 4,
    textAlign: "right",
    fontFamily: "Helvetica-Bold",
    fontSize: 7,
    color: "#78350f",
  },
  acctBlock: { marginBottom: 12 },
  acctHeader: {
    backgroundColor: "#fef3c7",
    padding: "4 6",
    borderRadius: 3,
    marginBottom: 3,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  acctName: { fontSize: 9, fontFamily: "Helvetica-Bold", color: "#78350f" },
  acctSub: { fontSize: 7, color: "#92400e" },
  detailRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
    paddingVertical: 3,
  },
  detailHeaderRow: {
    flexDirection: "row",
    backgroundColor: "#fef9c3",
    paddingVertical: 3,
    borderRadius: 2,
    marginBottom: 2,
  },
  dth: { fontFamily: "Helvetica-Bold", fontSize: 7, color: "#374151", paddingHorizontal: 4 },
  dtd: { fontSize: 7, color: "#4b5563", paddingHorizontal: 4 },
  dtdRight: { fontSize: 7, color: "#4b5563", paddingHorizontal: 4, textAlign: "right" },
  footer: {
    position: "absolute",
    bottom: 25,
    left: 30,
    right: 30,
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
    paddingTop: 6,
  },
  footerText: { fontSize: 7, color: "#9ca3af" },
  noData: { fontSize: 8, color: "#9ca3af", fontStyle: "italic" },
  pageBreak: { break: "before" },
});
function c(e) {
  return `AED ${new Intl.NumberFormat("en-AE", { minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(e)}`;
}
function u(e) {
  return `AED ${new Intl.NumberFormat("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(e)}`;
}
function CH({ data }) {
  const { year, accounts, monthlyTotals, grandTotal } = data;
  return (
    <Document>
      <Page size="A4" orientation="landscape" style={f.page}>
        <View style={f.header}>
          <Text style={f.headerTitle}>
            {"Swiss Properties — STR Annual Report "}
            {year}
          </Text>
          <Text style={f.headerSub}>
            {"Net Payout by Account · All amounts in AED · Generated "}
            {data.generatedOn}
          </Text>
        </View>
        <View style={f.kpiRow}>
          <View style={f.kpiCard}>
            <Text style={f.kpiLabel}>Total Bookings</Text>
            <Text style={f.kpiValue}>{grandTotal.count}</Text>
          </View>
          <View style={f.kpiCard}>
            <Text style={f.kpiLabel}>Gross Revenue</Text>
            <Text style={f.kpiValue}>{u(grandTotal.gross)}</Text>
          </View>
          <View style={f.kpiCard}>
            <Text style={f.kpiLabel}>Platform Fees</Text>
            <Text style={f.kpiValue}>{u(grandTotal.fees)}</Text>
          </View>
          <View style={f.kpiCard}>
            <Text style={f.kpiLabel}>Net Payout</Text>
            <Text style={f.kpiValueGreen}>{u(grandTotal.net)}</Text>
          </View>
          <View style={f.kpiCard}>
            <Text style={f.kpiLabel}>Received</Text>
            <Text style={f.kpiValueGreen}>{u(grandTotal.received)}</Text>
          </View>
          <View style={f.kpiCard}>
            <Text style={f.kpiLabel}>Pending</Text>
            <Text style={f.kpiValueOrange}>{u(grandTotal.pending)}</Text>
          </View>
        </View>
        <Text style={f.sectionTitle}>Net Payout by Account & Month</Text>
        {accounts.length === 0 ? (
          <Text style={f.noData}>
            {"No reservations found for "}
            {year}.
          </Text>
        ) : (
          <>
            <View style={f.matrixHeaderRow}>
              <Text style={f.cellAccount}>Account</Text>
              {p.map((e) => (
                <Text key={e} style={f.cellMonthHeader}>
                  {e}
                </Text>
              ))}
              <Text style={f.cellTotalHeader}>Total</Text>
            </View>
            {accounts.map((e, t) => (
              <View key={t} style={t % 2 == 0 ? f.matrixRow : f.matrixRowAlt}>
                <Text style={f.cellAccountData}>{e.accountName}</Text>
                {e.months.map((e, t) => (
                  <Text
                    key={t}
                    style={[f.cellMonth, { fontSize: 7, color: e.net > 0 ? "#15803d" : "#d1d5db" }]}
                  >
                    {e.net > 0 ? c(e.net) : "—"}
                  </Text>
                ))}
                <Text style={[f.cellTotal, { fontSize: 7, color: "#15803d" }]}>
                  {c(e.yearTotals.net)}
                </Text>
              </View>
            ))}
            <View style={f.matrixTotalRow}>
              <Text style={[f.cellAccount, { color: "#ffffff", fontSize: 7 }]}>TOTAL</Text>
              {monthlyTotals.map((e, t) => (
                <Text
                  key={t}
                  style={[f.cellMonth, { fontSize: 7, color: e.net > 0 ? "#fbbf24" : "#4b5563" }]}
                >
                  {e.net > 0 ? c(e.net) : "—"}
                </Text>
              ))}
              <Text style={[f.cellTotal, { fontSize: 7, color: "#fbbf24" }]}>
                {c(grandTotal.net)}
              </Text>
            </View>
          </>
        )}
        <View style={f.footer} fixed={true}>
          <Text style={f.footerText}>
            {"Swiss Properties — Confidential · STR Annual Report "}
            {year}
          </Text>
          <Text style={f.footerText}>
            {"Generated "}
            {data.generatedOn}
          </Text>
        </View>
      </Page>
      {accounts.length > 0 && (
        <Page size="A4" style={f.page}>
          <View style={f.header}>
            <Text style={f.headerTitle}>
              {"Swiss Properties — STR Annual Report "}
              {year}
            </Text>
            <Text style={f.headerSub}>Monthly Detail by Account</Text>
          </View>
          {accounts.map((e, n) => (
            <View key={n} style={f.acctBlock}>
              <View style={f.acctHeader}>
                <Text style={f.acctName}>{e.accountName}</Text>
                <Text style={f.acctSub}>
                  {e.channel.replace("_", ".")}
                  {" · "}
                  {e.unitLabel}
                  {" · "}
                  {e.yearTotals.count}
                  {" bookings · Net "}
                  {u(e.yearTotals.net)}
                </Text>
              </View>
              <View style={f.detailHeaderRow}>
                <Text style={[f.dth, { flex: 1 }]}>Month</Text>
                <Text style={[f.dth, { flex: 0.6, textAlign: "center" }]}>Bookings</Text>
                <Text style={[f.dth, { flex: 1.2, textAlign: "right" }]}>Gross</Text>
                <Text style={[f.dth, { flex: 1.2, textAlign: "right" }]}>Fees</Text>
                <Text style={[f.dth, { flex: 1.2, textAlign: "right" }]}>Net Payout</Text>
                <Text style={[f.dth, { flex: 1.2, textAlign: "right" }]}>Received</Text>
                <Text style={[f.dth, { flex: 1.2, textAlign: "right" }]}>Pending</Text>
              </View>
              {e.months.map((e, n) =>
                e.count > 0 ? (
                  <View key={n} style={f.detailRow}>
                    <Text style={[f.dtd, { flex: 1 }]}>
                      {p[n]} {year}
                    </Text>
                    <Text style={[f.dtd, { flex: 0.6, textAlign: "center" }]}>{e.count}</Text>
                    <Text style={[f.dtdRight, { flex: 1.2 }]}>{u(e.gross)}</Text>
                    <Text style={[f.dtdRight, { flex: 1.2, color: "#dc2626" }]}>–{u(e.fees)}</Text>
                    <Text style={[f.dtdRight, { flex: 1.2, color: "#15803d" }]}>{u(e.net)}</Text>
                    <Text style={[f.dtdRight, { flex: 1.2, color: "#15803d" }]}>
                      {e.received > 0 ? u(e.received) : "—"}
                    </Text>
                    <Text
                      style={[
                        f.dtdRight,
                        { flex: 1.2, color: e.pending > 0 ? "#c2410c" : "#9ca3af" },
                      ]}
                    >
                      {e.pending > 0 ? u(e.pending) : "—"}
                    </Text>
                  </View>
                ) : null,
              )}
              <View style={[f.detailRow, { backgroundColor: "#f0fdf4" }]}>
                <Text style={[f.dth, { flex: 1 }]}>Year Total</Text>
                <Text style={[f.dth, { flex: 0.6, textAlign: "center" }]}>
                  {e.yearTotals.count}
                </Text>
                <Text style={[f.dth, { flex: 1.2, textAlign: "right" }]}>
                  {u(e.yearTotals.gross)}
                </Text>
                <Text style={[f.dth, { flex: 1.2, textAlign: "right", color: "#dc2626" }]}>
                  –{u(e.yearTotals.fees)}
                </Text>
                <Text style={[f.dth, { flex: 1.2, textAlign: "right", color: "#15803d" }]}>
                  {u(e.yearTotals.net)}
                </Text>
                <Text style={[f.dth, { flex: 1.2, textAlign: "right", color: "#15803d" }]}>
                  {u(e.yearTotals.received)}
                </Text>
                <Text
                  style={[
                    f.dth,
                    {
                      flex: 1.2,
                      textAlign: "right",
                      color: e.yearTotals.pending > 0 ? "#c2410c" : "#9ca3af",
                    },
                  ]}
                >
                  {e.yearTotals.pending > 0 ? u(e.yearTotals.pending) : "—"}
                </Text>
              </View>
            </View>
          ))}
          <View style={f.footer} fixed={true}>
            <Text style={f.footerText}>
              {"Swiss Properties — Confidential · STR Annual Report "}
              {year}
            </Text>
            <Text style={f.footerText}>
              {"Generated "}
              {data.generatedOn}
            </Text>
          </View>
        </Page>
      )}
    </Document>
  );
}
export const GET = withErrorHandler(async function GET(e) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(e.url);
  const n = parseInt(searchParams.get("year") ?? String(new Date().getFullYear()), 10);
  const d = new Date(n, 0, 1);
  const c = new Date(n, 11, 31, 23, 59, 59, 999);
  const u = await prisma.bookingReservation.findMany({
    where: { checkIn: { gte: d, lte: c }, status: { not: "CANCELLED" } },
    include: { bookingAccount: { include: { unit: { include: { property: true } } } } },
    orderBy: [{ bookingAccountId: "asc" }, { checkIn: "asc" }],
  });
  const x = new Map();
  for (let e of u) {
    const t = e.bookingAccount;
    if (!x.has(t.id)) {
      const e = t.unit ? `${t.unit.property?.name ?? ""} / Unit ${t.unit.unitNumber}` : "—";
      x.set(t.id, {
        accountId: t.id,
        accountName: t.name,
        channel: t.channel,
        unitLabel: e,
        months: Array.from({ length: 12 }, () => ({
          gross: 0,
          fees: 0,
          net: 0,
          received: 0,
          pending: 0,
          count: 0,
        })),
        yearTotals: { gross: 0, fees: 0, net: 0, received: 0, pending: 0, count: 0 },
      });
    }
    const n = x.get(t.id);
    const r = new Date(e.checkIn).getMonth();
    const o = Number(e.totalAmount);
    const i = Number(e.commission);
    const l = Number(e.netPayout);
    n.months[r].gross += o;
    n.months[r].fees += i;
    n.months[r].net += l;
    n.months[r].count += 1;
    if (e.payoutStatus === "RECEIVED") {
      n.months[r].received += l;
    } else {
      n.months[r].pending += l;
    }
  }
  const p = Array.from(x.values()).map((e) => ({
    ...e,
    yearTotals: e.months.reduce(
      (e, t) => ({
        gross: e.gross + t.gross,
        fees: e.fees + t.fees,
        net: e.net + t.net,
        received: e.received + t.received,
        pending: e.pending + t.pending,
        count: e.count + t.count,
      }),
      { gross: 0, fees: 0, net: 0, received: 0, pending: 0, count: 0 },
    ),
  }));
  const f = Array.from({ length: 12 }, (e, t) =>
    p.reduce(
      (e, n) => ({
        gross: e.gross + n.months[t].gross,
        fees: e.fees + n.months[t].fees,
        net: e.net + n.months[t].net,
        received: e.received + n.months[t].received,
        pending: e.pending + n.months[t].pending,
        count: e.count + n.months[t].count,
      }),
      { gross: 0, fees: 0, net: 0, received: 0, pending: 0, count: 0 },
    ),
  );
  const g = f.reduce(
    (e, t) => ({
      gross: e.gross + t.gross,
      fees: e.fees + t.fees,
      net: e.net + t.net,
      received: e.received + t.received,
      pending: e.pending + t.pending,
      count: e.count + t.count,
    }),
    { gross: 0, fees: 0, net: 0, received: 0, pending: 0, count: 0 },
  );
  const y = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
  const m = await renderToBuffer(
    <CH data={{ year: n, accounts: p, monthlyTotals: f, grandTotal: g, generatedOn: y }} />,
  );
  const T = `str-annual-report-${n}.pdf`;
  return new NextResponse(new Uint8Array(m), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${T}"`,
      "Content-Length": String(m.byteLength),
    },
  });
});

// Reconstructed from the production build (module 197818).
import { Document, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { balanceOf, isOverdue, receivedOf, sumMoney } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const h = StyleSheet.create({
  page: { fontFamily: "Helvetica", fontSize: 10, padding: 40, color: "#1a1a1a" },
  header: {
    marginBottom: 24,
    borderBottomWidth: 2,
    borderBottomColor: "#2563eb",
    paddingBottom: 12,
  },
  headerTitle: { fontSize: 20, fontFamily: "Helvetica-Bold", color: "#2563eb", marginBottom: 4 },
  headerPeriod: { fontSize: 11, color: "#6b7280" },
  section: { marginBottom: 20 },
  sectionTitle: {
    fontSize: 13,
    fontFamily: "Helvetica-Bold",
    color: "#1e40af",
    marginBottom: 8,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#dbeafe",
  },
  table: { width: "100%" },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
    paddingVertical: 5,
    alignItems: "center",
  },
  tableHeaderRow: {
    flexDirection: "row",
    backgroundColor: "#eff6ff",
    paddingVertical: 6,
    borderRadius: 4,
    marginBottom: 2,
  },
  tableHeaderCell: {
    fontFamily: "Helvetica-Bold",
    fontSize: 9,
    color: "#374151",
    paddingHorizontal: 6,
  },
  tableCell: { fontSize: 9, color: "#4b5563", paddingHorizontal: 6 },
  revenueRow: { flexDirection: "row", gap: 12, marginTop: 4 },
  revenueCard: {
    flex: 1,
    backgroundColor: "#f9fafb",
    borderRadius: 6,
    padding: 10,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  revenueLabel: { fontSize: 9, color: "#6b7280", marginBottom: 4 },
  revenueAmount: { fontSize: 13, fontFamily: "Helvetica-Bold", color: "#111827" },
  revenueAmountGreen: { fontSize: 13, fontFamily: "Helvetica-Bold", color: "#16a34a" },
  revenueAmountRed: { fontSize: 13, fontFamily: "Helvetica-Bold", color: "#dc2626" },
  maintenanceRow: { flexDirection: "row", gap: 10, marginTop: 4 },
  maintenanceChip: { flex: 1, borderRadius: 6, padding: 10, alignItems: "center" },
  maintenanceCount: { fontSize: 18, fontFamily: "Helvetica-Bold" },
  maintenanceLabel: { fontSize: 8, marginTop: 2 },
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
  noData: { fontSize: 9, color: "#9ca3af", fontStyle: "italic", paddingVertical: 6 },
});
function u(e) {
  return `AED ${new Intl.NumberFormat("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(e)}`;
}
function CP({ data }) {
  return (
    <Document>
      <Page size="A4" style={h.page}>
        <View style={h.header}>
          <Text style={h.headerTitle}>Swiss Properties — Property Report</Text>
          <Text style={h.headerPeriod}>{data.period}</Text>
        </View>
        <View style={h.section}>
          <Text style={h.sectionTitle}>Property Summary</Text>
          <View style={h.table}>
            <View style={h.tableHeaderRow}>
              <Text style={[h.tableHeaderCell, { flex: 3 }]}>Property</Text>
              <Text style={[h.tableHeaderCell, { flex: 1, textAlign: "center" }]}>Units</Text>
              <Text style={[h.tableHeaderCell, { flex: 1, textAlign: "center" }]}>Occupied</Text>
              <Text style={[h.tableHeaderCell, { flex: 1, textAlign: "center" }]}>Occupancy %</Text>
            </View>
            {data.properties.length === 0 ? (
              <Text style={h.noData}>No properties found</Text>
            ) : (
              data.properties.map((e, t) => (
                <View key={t} style={h.tableRow}>
                  <Text style={[h.tableCell, { flex: 3 }]}>{e.name}</Text>
                  <Text style={[h.tableCell, { flex: 1, textAlign: "center" }]}>
                    {e.totalUnits}
                  </Text>
                  <Text style={[h.tableCell, { flex: 1, textAlign: "center" }]}>
                    {e.occupiedUnits}
                  </Text>
                  <Text style={[h.tableCell, { flex: 1, textAlign: "center" }]}>
                    {e.occupancyPct}%
                  </Text>
                </View>
              ))
            )}
          </View>
        </View>
        <View style={h.section}>
          <Text style={h.sectionTitle}>Revenue Summary</Text>
          <View style={h.revenueRow}>
            <View style={h.revenueCard}>
              <Text style={h.revenueLabel}>Expected</Text>
              <Text style={h.revenueAmount}>{u(data.revenue.expected)}</Text>
            </View>
            <View style={h.revenueCard}>
              <Text style={h.revenueLabel}>Collected</Text>
              <Text style={h.revenueAmountGreen}>{u(data.revenue.collected)}</Text>
            </View>
            <View style={h.revenueCard}>
              <Text style={h.revenueLabel}>Outstanding</Text>
              <Text style={h.revenueAmountRed}>{u(data.revenue.outstanding)}</Text>
            </View>
          </View>
        </View>
        <View style={h.section}>
          <Text style={h.sectionTitle}>Overdue Payments</Text>
          {data.payments.length === 0 ? (
            <Text style={h.noData}>No overdue payments</Text>
          ) : (
            <View style={h.table}>
              <View style={h.tableHeaderRow}>
                <Text style={[h.tableHeaderCell, { flex: 2 }]}>Tenant</Text>
                <Text style={[h.tableHeaderCell, { flex: 1 }]}>Unit</Text>
                <Text style={[h.tableHeaderCell, { flex: 2 }]}>Property</Text>
                <Text style={[h.tableHeaderCell, { flex: 1.5, textAlign: "right" }]}>Amount</Text>
                <Text style={[h.tableHeaderCell, { flex: 1, textAlign: "center" }]}>
                  Days Overdue
                </Text>
              </View>
              {data.payments.map((e, t) => (
                <View key={t} style={h.tableRow}>
                  <Text style={[h.tableCell, { flex: 2 }]}>{e.tenantName}</Text>
                  <Text style={[h.tableCell, { flex: 1 }]}>{e.unitNumber}</Text>
                  <Text style={[h.tableCell, { flex: 2 }]}>{e.propertyName}</Text>
                  <Text style={[h.tableCell, { flex: 1.5, textAlign: "right" }]}>
                    {u(e.amount)}
                  </Text>
                  <Text style={[h.tableCell, { flex: 1, textAlign: "center", color: "#dc2626" }]}>
                    {e.daysOverdue}d
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
        <View style={h.section}>
          <Text style={h.sectionTitle}>Maintenance Summary</Text>
          <View style={h.maintenanceRow}>
            <View style={[h.maintenanceChip, { backgroundColor: "#fef9c3" }]}>
              <Text style={[h.maintenanceCount, { color: "#854d0e" }]}>
                {data.maintenance.open}
              </Text>
              <Text style={[h.maintenanceLabel, { color: "#854d0e" }]}>Open</Text>
            </View>
            <View style={[h.maintenanceChip, { backgroundColor: "#dbeafe" }]}>
              <Text style={[h.maintenanceCount, { color: "#1e40af" }]}>
                {data.maintenance.inProgress}
              </Text>
              <Text style={[h.maintenanceLabel, { color: "#1e40af" }]}>In Progress</Text>
            </View>
            <View style={[h.maintenanceChip, { backgroundColor: "#dcfce7" }]}>
              <Text style={[h.maintenanceCount, { color: "#15803d" }]}>
                {data.maintenance.resolved}
              </Text>
              <Text style={[h.maintenanceLabel, { color: "#15803d" }]}>Resolved</Text>
            </View>
            <View style={[h.maintenanceChip, { backgroundColor: "#f3f4f6" }]}>
              <Text style={[h.maintenanceCount, { color: "#374151" }]}>
                {data.maintenance.closed}
              </Text>
              <Text style={[h.maintenanceLabel, { color: "#374151" }]}>Closed</Text>
            </View>
          </View>
        </View>
        <View style={h.footer} fixed={true}>
          <Text style={h.footerText}>Swiss Properties — Confidential</Text>
          <Text style={h.footerText}>
            {"Generated on "}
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
  const n = searchParams.get("propertyId");
  const c = parseInt(searchParams.get("month") ?? "1", 10);
  const u = parseInt(searchParams.get("year") ?? String(new Date().getFullYear()), 10);
  const x = new Date(u, c - 1, 1);
  const h = new Date(u, c, 0, 23, 59, 59, 999);
  const m = await getActiveBrand();
  if (!m) {
    return NextResponse.json({ error: "No workspace selected" }, { status: 400 });
  }
  if (n && n !== "all") {
    const e = await prisma.property.findUnique({ where: { id: n }, select: { brand: true } });
    if (!e || e.brand !== m) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }
  }
  const f = await prisma.property.findMany({
    where: n && n !== "all" ? { id: n } : { brand: m },
    include: { units: { include: { leases: { where: { status: "ACTIVE" } } } } },
  });
  const y = f.map((e) => {
    const t = e.units.length;
    const n = e.units.filter((e) => e.leases.length > 0).length;
    const r = t > 0 ? Math.round((n / t) * 100) : 0;
    return { name: e.name, totalUnits: t, occupiedUnits: n, occupancyPct: r };
  });
  const g = f.flatMap((e) => e.units.map((e) => e.id));
  const w = await prisma.payment.findMany({
    where: { dueDate: { gte: x, lte: h }, lease: { unitId: { in: g } } },
    include: { lease: { include: { tenant: true, unit: { include: { property: true } } } } },
  });
  const b = w.reduce((e, t) => e + Number(t.amount), 0);
  const v = sumMoney(w.map(receivedOf));
  const C = new Date();
  const T = w
    .filter((e) => isOverdue(e, C))
    .map((e) => ({
      tenantName: `${e.lease.tenant.firstName} ${e.lease.tenant.lastName}`,
      unitNumber: e.lease.unit.unitNumber,
      propertyName: e.lease.unit.property.name,
      amount: balanceOf(e),
      daysOverdue: Math.floor((C.getTime() - new Date(e.dueDate).getTime()) / 864e5),
    }))
    .sort((e, t) => t.daysOverdue - e.daysOverdue);
  const R = await prisma.maintenanceRequest.findMany({ where: { unitId: { in: g } } });
  const j = {
    open: R.filter((e) => e.status === "OPEN").length,
    inProgress: R.filter((e) => e.status === "IN_PROGRESS").length,
    resolved: R.filter((e) => e.status === "RESOLVED").length,
    closed: R.filter((e) => e.status === "CLOSED").length,
  };
  const A = await prisma.expense.findMany({
    where: { date: { gte: x, lte: h }, propertyId: { in: f.map((e) => e.id) } },
  });
  const E = {};
  for (let e of A) {
    E[e.category] = (E[e.category] ?? 0) + Number(e.amount);
  }
  const S = Object.entries(E)
    .map(([e, t]) => ({ category: e, total: t }))
    .sort((e, t) => t.total - e.total);
  const N = `${new Date(2e3, c - 1, 1).toLocaleString("en-AE", { month: "long" })} ${u}`;
  const P = C.toLocaleDateString("en-AE", { day: "2-digit", month: "long", year: "numeric" });
  const D = await renderToBuffer(
    <CP
      data={{
        properties: y,
        revenue: { expected: b, collected: v, outstanding: b - v },
        payments: T,
        maintenance: j,
        topExpenses: S,
        period: N,
        generatedOn: P,
      }}
    />,
  );
  const H = `report-${u}-${String(c).padStart(2, "0")}.pdf`;
  return new NextResponse(new Uint8Array(D), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${H}"`,
      "Content-Length": String(D.byteLength),
    },
  });
});

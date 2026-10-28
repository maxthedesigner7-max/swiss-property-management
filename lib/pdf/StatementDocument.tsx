// Reconstructed from the production build (module 147867).
import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import path from "path";
const d = path.join(process.cwd(), "public", "logo.png");
const c = "#2563eb";
const u = "#eff6ff";
const x = "#111827";
const m = "#374151";
const h = "#6b7280";
const p = "#ffffff";
const y = "#16a34a";
const g = "#dc2626";
const f = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 10,
    color: x,
    paddingTop: 36,
    paddingBottom: 48,
    paddingHorizontal: 48,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 24,
  },
  logo: { width: 100, height: 32, objectFit: "contain" },
  headerRight: { alignItems: "flex-end" },
  title: { fontSize: 18, fontFamily: "Helvetica-Bold", color: c },
  subtitle: { fontSize: 10, color: h, marginTop: 2 },
  section: { marginBottom: 16 },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: c,
    marginBottom: 6,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: c,
  },
  row: {
    flexDirection: "row",
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  rowAlt: { backgroundColor: u },
  col: { flex: 1, color: m },
  colRight: { flex: 1, textAlign: "right", color: m },
  colBold: { flex: 1, fontFamily: "Helvetica-Bold", color: x },
  colRightBold: { flex: 1, textAlign: "right", fontFamily: "Helvetica-Bold", color: x },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: c,
    paddingVertical: 5,
    paddingHorizontal: 4,
    borderRadius: 3,
  },
  tableHeaderText: { flex: 1, color: p, fontFamily: "Helvetica-Bold", fontSize: 9 },
  tableHeaderRight: {
    flex: 1,
    color: p,
    fontFamily: "Helvetica-Bold",
    fontSize: 9,
    textAlign: "right",
  },
  totalRow: {
    flexDirection: "row",
    backgroundColor: u,
    paddingVertical: 6,
    paddingHorizontal: 4,
    marginTop: 4,
    borderRadius: 3,
  },
  totalLabel: { flex: 1, fontFamily: "Helvetica-Bold", color: c },
  totalValue: { flex: 1, textAlign: "right", fontFamily: "Helvetica-Bold", color: c },
  summaryBox: { flexDirection: "row", gap: 12, marginBottom: 20 },
  summaryCard: { flex: 1, backgroundColor: u, borderRadius: 6, padding: 10 },
  summaryLabel: { fontSize: 9, color: h, marginBottom: 3 },
  summaryValue: { fontSize: 14, fontFamily: "Helvetica-Bold", color: c },
  summaryValueGreen: { fontSize: 14, fontFamily: "Helvetica-Bold", color: y },
  summaryValueRed: { fontSize: 14, fontFamily: "Helvetica-Bold", color: g },
  propertyMeta: { marginBottom: 16, padding: 10, backgroundColor: u, borderRadius: 6 },
  metaRow: { flexDirection: "row", marginBottom: 3 },
  metaLabel: { width: 90, color: h, fontFamily: "Helvetica-Bold", fontSize: 9 },
  metaValue: { flex: 1, color: m },
  footer: {
    position: "absolute",
    bottom: 24,
    left: 48,
    right: 48,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 8,
    color: h,
  },
  noteText: { fontSize: 9, color: h, marginTop: 8, fontStyle: "italic" },
});
function o(e) {
  return `AED ${e.toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
function s(e) {
  return new Date(e).toLocaleDateString("en-AE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
export function StatementDocument({ data }) {
  const { property, period, payments, expenses, generatedAt } = data;
  const u = new Date(period.year, period.month - 1).toLocaleString("en-AE", { month: "long" });
  const x = `${u} ${period.year}`;
  const m = payments.filter((e) => e.status === "PAID");
  const p = payments.filter((e) => e.status !== "PAID");
  const w = m.reduce((e, t) => e + t.amount, 0);
  const T = p.reduce((e, t) => e + t.amount, 0);
  const j = expenses.reduce((e, t) => e + t.amount, 0);
  const R = w - j;
  return (
    <Document title={`Owner Statement — ${property.name} — ${x}`} author="Swiss Properties">
      <Page size="A4" style={f.page}>
        <View style={f.header}>
          <Image style={f.logo} src={d} />
          <View style={f.headerRight}>
            <Text style={f.title}>Owner Statement</Text>
            <Text style={f.subtitle}>{x}</Text>
            <Text style={[f.subtitle, { marginTop: 4 }]}>
              {"Generated: "}
              {s(generatedAt)}
            </Text>
          </View>
        </View>
        <View style={f.propertyMeta}>
          <View style={f.metaRow}>
            <Text style={f.metaLabel}>Property</Text>
            <Text style={f.metaValue}>{property.name}</Text>
          </View>
          <View style={f.metaRow}>
            <Text style={f.metaLabel}>Address</Text>
            <Text style={f.metaValue}>
              {property.street}
              {", "}
              {property.city}
              {", "}
              {property.emirate}
              {", "}
              {property.country}
            </Text>
          </View>
          <View style={f.metaRow}>
            <Text style={f.metaLabel}>Period</Text>
            <Text style={f.metaValue}>{x}</Text>
          </View>
        </View>
        <View style={f.summaryBox}>
          <View style={f.summaryCard}>
            <Text style={f.summaryLabel}>Total Collected</Text>
            <Text style={f.summaryValueGreen}>{o(w)}</Text>
          </View>
          <View style={f.summaryCard}>
            <Text style={f.summaryLabel}>Outstanding</Text>
            <Text style={f.summaryValueRed}>{o(T)}</Text>
          </View>
          <View style={f.summaryCard}>
            <Text style={f.summaryLabel}>Expenses</Text>
            <Text style={f.summaryValue}>{o(j)}</Text>
          </View>
          <View style={f.summaryCard}>
            <Text style={f.summaryLabel}>Net Income</Text>
            <Text style={R >= 0 ? f.summaryValueGreen : f.summaryValueRed}>{o(R)}</Text>
          </View>
        </View>
        <View style={f.section}>
          <Text style={f.sectionTitle}>
            Rent Collected ({m.length}
            {" payments)"}
          </Text>
          <View style={f.tableHeader}>
            <Text style={f.tableHeaderText}>Unit</Text>
            <Text style={f.tableHeaderText}>Tenant</Text>
            <Text style={f.tableHeaderText}>Due Date</Text>
            <Text style={f.tableHeaderText}>Paid Date</Text>
            <Text style={f.tableHeaderText}>Method</Text>
            <Text style={f.tableHeaderRight}>Amount</Text>
          </View>
          {m.length === 0 && (
            <View style={f.row}>
              <Text style={[f.col, { color: h }]}>No payments collected this period.</Text>
            </View>
          )}
          {m.map((e, t) => (
            <View key={e.id} style={[f.row, t % 2 == 1 ? f.rowAlt : {}]}>
              <Text style={f.col}>
                {"Unit "}
                {e.unit.unitNumber}
              </Text>
              <Text style={f.col}>
                {e.tenant.firstName} {e.tenant.lastName}
              </Text>
              <Text style={f.col}>{s(e.dueDate)}</Text>
              <Text style={f.col}>{e.paidDate ? s(e.paidDate) : "—"}</Text>
              <Text style={f.col}>{e.method ?? "—"}</Text>
              <Text style={f.colRight}>{o(e.amount)}</Text>
            </View>
          ))}
          {m.length > 0 && (
            <View style={f.totalRow}>
              <Text style={f.totalLabel}>Total Collected</Text>
              <Text style={[f.totalValue, { flex: 5 }]}>{o(w)}</Text>
            </View>
          )}
        </View>
        {p.length > 0 && (
          <View style={f.section}>
            <Text style={f.sectionTitle}>Outstanding Payments ({p.length})</Text>
            <View style={f.tableHeader}>
              <Text style={f.tableHeaderText}>Unit</Text>
              <Text style={f.tableHeaderText}>Tenant</Text>
              <Text style={f.tableHeaderText}>Due Date</Text>
              <Text style={f.tableHeaderText}>Status</Text>
              <Text style={f.tableHeaderRight}>Amount</Text>
            </View>
            {p.map((e, t) => (
              <View key={e.id} style={[f.row, t % 2 == 1 ? f.rowAlt : {}]}>
                <Text style={f.col}>
                  {"Unit "}
                  {e.unit.unitNumber}
                </Text>
                <Text style={f.col}>
                  {e.tenant.firstName} {e.tenant.lastName}
                </Text>
                <Text style={f.col}>{s(e.dueDate)}</Text>
                <Text style={[f.col, { color: g }]}>{e.status}</Text>
                <Text style={f.colRight}>{o(e.amount)}</Text>
              </View>
            ))}
          </View>
        )}
        {expenses.length > 0 && (
          <View style={f.section}>
            <Text style={f.sectionTitle}>Expenses ({expenses.length})</Text>
            <View style={f.tableHeader}>
              <Text style={[f.tableHeaderText, { flex: 3 }]}>Description</Text>
              <Text style={f.tableHeaderText}>Category</Text>
              <Text style={f.tableHeaderText}>Date</Text>
              <Text style={f.tableHeaderRight}>Amount</Text>
            </View>
            {expenses.map((e, t) => (
              <View key={e.id} style={[f.row, t % 2 == 1 ? f.rowAlt : {}]}>
                <Text style={[f.col, { flex: 3 }]}>{e.description}</Text>
                <Text style={f.col}>{e.category}</Text>
                <Text style={f.col}>{s(e.date)}</Text>
                <Text style={f.colRight}>{o(e.amount)}</Text>
              </View>
            ))}
            <View style={f.totalRow}>
              <Text style={f.totalLabel}>Total Expenses</Text>
              <Text style={[f.totalValue, { flex: 3 }]}>{o(j)}</Text>
            </View>
          </View>
        )}
        <View style={[f.totalRow, { marginTop: 8 }]}>
          <Text style={[f.totalLabel, { fontSize: 12 }]}>
            {"Net Income for "}
            {x}
          </Text>
          <Text style={[f.totalValue, { fontSize: 12, color: R >= 0 ? y : g }]}>{o(R)}</Text>
        </View>
        <Text style={f.noteText}>
          This statement is generated automatically. Please contact Swiss Properties for any
          discrepancies.
        </Text>
        <View style={f.footer}>
          <Text>Swiss Properties Management</Text>
          <Text>Confidential — For Owner Use Only</Text>
        </View>
      </Page>
    </Document>
  );
}

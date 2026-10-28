// Reconstructed from the production build (module 662155).
import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import path from "path";
const d = path.join(process.cwd(), "public", "logo.png");
const c = "#2563eb";
const p = "#1e40af";
const u = "#111827";
const h = "#374151";
const m = "#6b7280";
const y = "#e5e7eb";
const f = "#15803d";
const x = "#b91c1c";
const g = StyleSheet.create({
  page: { fontFamily: "Helvetica", fontSize: 9.5, color: u, paddingBottom: 70 },
  topBar: { backgroundColor: c, height: 6 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 40,
    paddingTop: 18,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: y,
  },
  logo: { width: 130, height: 104, objectFit: "contain" },
  headerRight: { alignItems: "flex-end" },
  reportLabel: { fontSize: 18, fontFamily: "Helvetica-Bold", color: c, letterSpacing: 0.5 },
  reportSub: { fontSize: 9, color: m, marginTop: 2 },
  metaRow: { flexDirection: "row", gap: 6, marginTop: 6 },
  metaLabel: { fontSize: 8, color: m, fontFamily: "Helvetica-Bold", textTransform: "uppercase" },
  metaValue: { fontSize: 9, color: u, fontFamily: "Helvetica-Bold" },
  body: { paddingHorizontal: 40, paddingTop: 20 },
  cardRow: { flexDirection: "row", gap: 8, marginBottom: 10 },
  card: {
    flex: 1,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: y,
    padding: 10,
    backgroundColor: "#f9fafb",
  },
  cardLabel: { fontSize: 7.5, color: m, fontFamily: "Helvetica-Bold", textTransform: "uppercase" },
  cardValue: { fontSize: 13, fontFamily: "Helvetica-Bold", marginTop: 4 },
  netBox: {
    borderRadius: 6,
    padding: 12,
    marginBottom: 22,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  netLabel: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  netValue: { fontSize: 20, fontFamily: "Helvetica-Bold" },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: p,
    marginBottom: 8,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#dbeafe",
  },
  brRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
  },
  brLabel: { fontSize: 9.5, color: h },
  brValue: { fontSize: 9.5, fontFamily: "Helvetica-Bold" },
  tHead: {
    flexDirection: "row",
    backgroundColor: "#eff6ff",
    paddingVertical: 6,
    borderRadius: 4,
    marginBottom: 2,
    marginTop: 6,
  },
  th: { fontFamily: "Helvetica-Bold", fontSize: 8, color: h, paddingHorizontal: 6 },
  tRow: {
    flexDirection: "row",
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
    alignItems: "center",
  },
  td: { fontSize: 8.5, color: h, paddingHorizontal: 6 },
  empty: { fontSize: 9, color: m, fontStyle: "italic", paddingVertical: 8 },
  footer: { position: "absolute", bottom: 0, left: 0, right: 0 },
  footerContent: {
    marginHorizontal: 40,
    borderTopWidth: 1,
    borderTopColor: y,
    paddingVertical: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  footerName: { fontSize: 8, fontFamily: "Helvetica-Bold", color: c, marginBottom: 2 },
  footerLine: { fontSize: 7, color: m, marginBottom: 1 },
  footerRight: { fontSize: 7, color: m, textAlign: "right" },
  footerBar: { backgroundColor: c, height: 4 },
});
function l(e) {
  return new Intl.NumberFormat("en-AE", {
    style: "currency",
    currency: "AED",
    minimumFractionDigits: 2,
  }).format(e);
}
function s(e) {
  return new Date(e).toLocaleDateString("en-AE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
export function MonthlyReportDocument({ data }) {
  const t = data.totals;
  const r = t.net >= 0;
  return (
    <Document
      title={`Monthly Financial Report — ${data.period}`}
      author="Swiss Properties"
      creator="Swiss Properties Management System"
    >
      <Page size="A4" style={g.page}>
        <View style={g.topBar} />
        <View style={g.header}>
          <Image src={d} style={g.logo} />
          <View style={g.headerRight}>
            <Text style={g.reportLabel}>MONTHLY FINANCIAL REPORT</Text>
            <Text style={g.reportSub}>GENERAL LEDGER SUMMARY</Text>
            <View style={g.metaRow}>
              <Text style={g.metaLabel}>Period:</Text>
              <Text style={g.metaValue}>{data.period}</Text>
            </View>
            <View style={g.metaRow}>
              <Text style={g.metaLabel}>Scope:</Text>
              <Text style={g.metaValue}>{data.propertyName}</Text>
            </View>
          </View>
        </View>
        <View style={g.body}>
          <View style={g.cardRow}>
            <View style={g.card}>
              <Text style={g.cardLabel}>Total Income</Text>
              <Text style={[g.cardValue, { color: f }]}>{l(t.totalIncome)}</Text>
            </View>
            <View style={g.card}>
              <Text style={g.cardLabel}>Total Expenses</Text>
              <Text style={[g.cardValue, { color: x }]}>{l(t.expenses)}</Text>
            </View>
            <View style={g.card}>
              <Text style={g.cardLabel}>Transactions</Text>
              <Text style={[g.cardValue, { color: u }]}>{data.transactions.length}</Text>
            </View>
          </View>
          <View
            style={[
              g.netBox,
              {
                backgroundColor: r ? "#eff6ff" : "#fef2f2",
                borderWidth: 1,
                borderColor: r ? "#bfdbfe" : "#fecaca",
              },
            ]}
          >
            <Text style={[g.netLabel, { color: r ? p : x }]}>
              {"Net "}
              {r ? "Profit" : "Loss"}
            </Text>
            <Text style={[g.netValue, { color: r ? p : x }]}>{l(t.net)}</Text>
          </View>
          <Text style={g.sectionTitle}>Income Breakdown</Text>
          <View style={{ marginBottom: 18 }}>
            <View style={g.brRow}>
              <Text style={g.brLabel}>Rent Income (paid leases)</Text>
              <Text style={[g.brValue, { color: f }]}>{l(t.rentIncome)}</Text>
            </View>
            <View style={g.brRow}>
              <Text style={g.brLabel}>Short-Term Rental Income (net payouts)</Text>
              <Text style={[g.brValue, { color: f }]}>{l(t.strIncome)}</Text>
            </View>
            <View style={g.brRow}>
              <Text style={g.brLabel}>Other Income (journal)</Text>
              <Text style={[g.brValue, { color: f }]}>{l(t.otherIncome)}</Text>
            </View>
            {t.adjustments > 0 && (
              <View style={g.brRow}>
                <Text style={g.brLabel}>Adjustments</Text>
                <Text style={[g.brValue, { color: x }]}>-{l(t.adjustments)}</Text>
              </View>
            )}
            <View style={[g.brRow, { borderBottomWidth: 0, marginTop: 2 }]}>
              <Text style={[g.brLabel, { fontFamily: "Helvetica-Bold", color: u }]}>
                Total Income
              </Text>
              <Text style={[g.brValue, { color: f }]}>{l(t.totalIncome)}</Text>
            </View>
          </View>
          <Text style={g.sectionTitle}>Transactions ({data.transactions.length})</Text>
          <View style={g.tHead}>
            <Text style={[g.th, { width: 62 }]}>DATE</Text>
            <Text style={[g.th, { width: 52 }]}>TYPE</Text>
            <Text style={[g.th, { flex: 1 }]}>DESCRIPTION</Text>
            <Text style={[g.th, { width: 70 }]}>REFERENCE</Text>
            <Text style={[g.th, { width: 78, textAlign: "right" }]}>AMOUNT</Text>
          </View>
          {data.transactions.length === 0 ? (
            <Text style={g.empty}>No transactions recorded for this period.</Text>
          ) : (
            data.transactions.map((e, t) => (
              <View key={t} style={g.tRow} wrap={false}>
                <Text style={[g.td, { width: 62 }]}>{s(e.date)}</Text>
                <Text
                  style={[
                    g.td,
                    { width: 52, color: e.type === "INCOME" ? f : x, fontFamily: "Helvetica-Bold" },
                  ]}
                >
                  {e.type === "INCOME" ? "Income" : "Expense"}
                </Text>
                <Text style={[g.td, { flex: 1 }]}>{e.description}</Text>
                <Text style={[g.td, { width: 70, color: m }]}>{e.reference || "—"}</Text>
                <Text
                  style={[
                    g.td,
                    {
                      width: 78,
                      textAlign: "right",
                      fontFamily: "Helvetica-Bold",
                      color: e.type === "INCOME" ? f : x,
                    },
                  ]}
                >
                  {e.type === "INCOME" ? "+" : "-"}
                  {l(e.amount)}
                </Text>
              </View>
            ))
          )}
        </View>
        <View style={g.footer} fixed={true}>
          <View style={g.footerContent}>
            <View>
              <Text style={g.footerName}>Swiss Properties Management LLC</Text>
              <Text style={g.footerLine}>
                Al Ammar bin Yasir St, Al Rashidiya 1, Ajman, United Arab Emirates
              </Text>
              <Text style={g.footerLine}>info@swissproperties.net · www.swissproperties.net</Text>
            </View>
            <View>
              <Text style={g.footerRight}>
                {"Generated "}
                {s(data.generatedAt)}
              </Text>
              <Text
                style={g.footerRight}
                render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`}
              />
            </View>
          </View>
          <View style={g.footerBar} />
        </View>
      </Page>
    </Document>
  );
}

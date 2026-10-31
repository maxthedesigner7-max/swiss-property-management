import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { type Company, companyFooter } from "@/lib/company";
import path from "path";
const LOGO_PATH = path.join(process.cwd(), "public", "logo_cropped.png");
const BLUE = "#2563eb";
const BLUE_DARK = "#1e40af";
const TEXT_DARK = "#111827";
const TEXT = "#374151";
const TEXT_MUTED = "#6b7280";
const BORDER = "#e5e7eb";
const GREEN = "#15803d";
const RED = "#b91c1c";
const styles = StyleSheet.create({
  page: { fontFamily: "Helvetica", fontSize: 9.5, color: TEXT_DARK, paddingBottom: 70 },
  topBar: { backgroundColor: BLUE, height: 6 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 40,
    paddingTop: 18,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  logo: { width: 130, height: 104, objectFit: "contain" },
  headerRight: { alignItems: "flex-end" },
  reportLabel: { fontSize: 18, fontFamily: "Helvetica-Bold", color: BLUE, letterSpacing: 0.5 },
  reportSub: { fontSize: 9, color: TEXT_MUTED, marginTop: 2 },
  metaRow: { flexDirection: "row", gap: 6, marginTop: 6 },
  metaLabel: { fontSize: 8, color: TEXT_MUTED, fontFamily: "Helvetica-Bold", textTransform: "uppercase" },
  metaValue: { fontSize: 9, color: TEXT_DARK, fontFamily: "Helvetica-Bold" },
  body: { paddingHorizontal: 40, paddingTop: 20 },
  cardRow: { flexDirection: "row", gap: 8, marginBottom: 10 },
  card: {
    flex: 1,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 10,
    backgroundColor: "#f9fafb",
  },
  cardLabel: { fontSize: 7.5, color: TEXT_MUTED, fontFamily: "Helvetica-Bold", textTransform: "uppercase" },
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
    color: BLUE_DARK,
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
  brLabel: { fontSize: 9.5, color: TEXT },
  brValue: { fontSize: 9.5, fontFamily: "Helvetica-Bold" },
  tHead: {
    flexDirection: "row",
    backgroundColor: "#eff6ff",
    paddingVertical: 6,
    borderRadius: 4,
    marginBottom: 2,
    marginTop: 6,
  },
  th: { fontFamily: "Helvetica-Bold", fontSize: 8, color: TEXT, paddingHorizontal: 6 },
  tRow: {
    flexDirection: "row",
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
    alignItems: "center",
  },
  td: { fontSize: 8.5, color: TEXT, paddingHorizontal: 6 },
  empty: { fontSize: 9, color: TEXT_MUTED, fontStyle: "italic", paddingVertical: 8 },
  footer: { position: "absolute", bottom: 0, left: 0, right: 0 },
  footerContent: {
    marginHorizontal: 40,
    borderTopWidth: 1,
    borderTopColor: BORDER,
    paddingVertical: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  footerName: { fontSize: 8, fontFamily: "Helvetica-Bold", color: BLUE, marginBottom: 2 },
  footerLine: { fontSize: 7, color: TEXT_MUTED, marginBottom: 1 },
  footerRight: { fontSize: 7, color: TEXT_MUTED, textAlign: "right" },
  footerBar: { backgroundColor: BLUE, height: 4 },
});
function formatAed(amount) {
  return new Intl.NumberFormat("en-AE", {
    style: "currency",
    currency: "AED",
    minimumFractionDigits: 2,
  }).format(amount);
}
function formatShortDate(date) {
  return new Date(date).toLocaleDateString("en-AE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
export function MonthlyReportDocument({ data, company }: { data: any; company: Company }) {
  const footer = companyFooter(company);
  const totals = data.totals;
  const isProfit = totals.net >= 0;
  return (
    <Document
      title={`Monthly Financial Report — ${data.period}`}
      author="Swiss Properties"
      creator="Swiss Properties Management System"
    >
      <Page size="A4" style={styles.page}>
        <View style={styles.topBar} />
        <View style={styles.header}>
          <Image src={LOGO_PATH} style={styles.logo} />
          <View style={styles.headerRight}>
            <Text style={styles.reportLabel}>MONTHLY FINANCIAL REPORT</Text>
            <Text style={styles.reportSub}>GENERAL LEDGER SUMMARY</Text>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Period:</Text>
              <Text style={styles.metaValue}>{data.period}</Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Scope:</Text>
              <Text style={styles.metaValue}>{data.propertyName}</Text>
            </View>
          </View>
        </View>
        <View style={styles.body}>
          <View style={styles.cardRow}>
            <View style={styles.card}>
              <Text style={styles.cardLabel}>Total Income</Text>
              <Text style={[styles.cardValue, { color: GREEN }]}>{formatAed(totals.totalIncome)}</Text>
            </View>
            <View style={styles.card}>
              <Text style={styles.cardLabel}>Total Expenses</Text>
              <Text style={[styles.cardValue, { color: RED }]}>{formatAed(totals.expenses)}</Text>
            </View>
            <View style={styles.card}>
              <Text style={styles.cardLabel}>Transactions</Text>
              <Text style={[styles.cardValue, { color: TEXT_DARK }]}>{data.transactions.length}</Text>
            </View>
          </View>
          <View
            style={[
              styles.netBox,
              {
                backgroundColor: isProfit ? "#eff6ff" : "#fef2f2",
                borderWidth: 1,
                borderColor: isProfit ? "#bfdbfe" : "#fecaca",
              },
            ]}
          >
            <Text style={[styles.netLabel, { color: isProfit ? BLUE_DARK : RED }]}>
              {"Net "}
              {isProfit ? "Profit" : "Loss"}
            </Text>
            <Text style={[styles.netValue, { color: isProfit ? BLUE_DARK : RED }]}>{formatAed(totals.net)}</Text>
          </View>
          <Text style={styles.sectionTitle}>Income Breakdown</Text>
          <View style={{ marginBottom: 18 }}>
            <View style={styles.brRow}>
              <Text style={styles.brLabel}>Rent Income (paid leases)</Text>
              <Text style={[styles.brValue, { color: GREEN }]}>{formatAed(totals.rentIncome)}</Text>
            </View>
            <View style={styles.brRow}>
              <Text style={styles.brLabel}>Short-Term Rental Income (net payouts)</Text>
              <Text style={[styles.brValue, { color: GREEN }]}>{formatAed(totals.strIncome)}</Text>
            </View>
            <View style={styles.brRow}>
              <Text style={styles.brLabel}>Other Income (journal)</Text>
              <Text style={[styles.brValue, { color: GREEN }]}>{formatAed(totals.otherIncome)}</Text>
            </View>
            {totals.adjustments > 0 && (
              <View style={styles.brRow}>
                <Text style={styles.brLabel}>Adjustments</Text>
                <Text style={[styles.brValue, { color: RED }]}>-{formatAed(totals.adjustments)}</Text>
              </View>
            )}
            <View style={[styles.brRow, { borderBottomWidth: 0, marginTop: 2 }]}>
              <Text style={[styles.brLabel, { fontFamily: "Helvetica-Bold", color: TEXT_DARK }]}>
                Total Income
              </Text>
              <Text style={[styles.brValue, { color: GREEN }]}>{formatAed(totals.totalIncome)}</Text>
            </View>
          </View>
          <Text style={styles.sectionTitle}>Transactions ({data.transactions.length})</Text>
          <View style={styles.tHead}>
            <Text style={[styles.th, { width: 62 }]}>DATE</Text>
            <Text style={[styles.th, { width: 52 }]}>TYPE</Text>
            <Text style={[styles.th, { flex: 1 }]}>DESCRIPTION</Text>
            <Text style={[styles.th, { width: 70 }]}>REFERENCE</Text>
            <Text style={[styles.th, { width: 78, textAlign: "right" }]}>AMOUNT</Text>
          </View>
          {data.transactions.length === 0 ? (
            <Text style={styles.empty}>No transactions recorded for this period.</Text>
          ) : (
            data.transactions.map((transaction, index) => (
              <View key={index} style={styles.tRow} wrap={false}>
                <Text style={[styles.td, { width: 62 }]}>{formatShortDate(transaction.date)}</Text>
                <Text
                  style={[
                    styles.td,
                    { width: 52, color: transaction.type === "INCOME" ? GREEN : RED, fontFamily: "Helvetica-Bold" },
                  ]}
                >
                  {transaction.type === "INCOME" ? "Income" : "Expense"}
                </Text>
                <Text style={[styles.td, { flex: 1 }]}>{transaction.description}</Text>
                <Text style={[styles.td, { width: 70, color: TEXT_MUTED }]}>{transaction.reference || "—"}</Text>
                <Text
                  style={[
                    styles.td,
                    {
                      width: 78,
                      textAlign: "right",
                      fontFamily: "Helvetica-Bold",
                      color: transaction.type === "INCOME" ? GREEN : RED,
                    },
                  ]}
                >
                  {transaction.type === "INCOME" ? "+" : "-"}
                  {formatAed(transaction.amount)}
                </Text>
              </View>
            ))
          )}
        </View>
        <View style={styles.footer} fixed={true}>
          <View style={styles.footerContent}>
            <View>
              <Text style={styles.footerName}>{footer.name}</Text>
              <Text style={styles.footerLine}>{footer.address}</Text>
              <Text style={styles.footerLine}>{[footer.contactLine, footer.website].filter(Boolean).join(" · ")}</Text>
            </View>
            <View>
              <Text style={styles.footerRight}>
                {"Generated "}
                {formatShortDate(data.generatedAt)}
              </Text>
              <Text
                style={styles.footerRight}
                render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`}
              />
            </View>
          </View>
          <View style={styles.footerBar} />
        </View>
      </Page>
    </Document>
  );
}

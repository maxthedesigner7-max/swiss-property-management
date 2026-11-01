import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import path from "path";
import { balanceOf, receivedOf, sumMoney } from "@/lib/payments";
const LOGO_PATH = path.join(process.cwd(), "public", "logo_cropped.png");
const BLUE = "#2563eb";
const BLUE_LIGHT = "#eff6ff";
const TEXT_DARK = "#111827";
const TEXT = "#374151";
const TEXT_MUTED = "#6b7280";
const WHITE = "#ffffff";
const GREEN = "#16a34a";
const RED = "#dc2626";
const styles = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 10,
    color: TEXT_DARK,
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
  title: { fontSize: 18, fontFamily: "Helvetica-Bold", color: BLUE },
  subtitle: { fontSize: 10, color: TEXT_MUTED, marginTop: 2 },
  section: { marginBottom: 16 },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: BLUE,
    marginBottom: 6,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: BLUE,
  },
  row: {
    flexDirection: "row",
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  rowAlt: { backgroundColor: BLUE_LIGHT },
  col: { flex: 1, color: TEXT },
  colRight: { flex: 1, textAlign: "right", color: TEXT },
  colBold: { flex: 1, fontFamily: "Helvetica-Bold", color: TEXT_DARK },
  colRightBold: { flex: 1, textAlign: "right", fontFamily: "Helvetica-Bold", color: TEXT_DARK },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: BLUE,
    paddingVertical: 5,
    paddingHorizontal: 4,
    borderRadius: 3,
  },
  tableHeaderText: { flex: 1, color: WHITE, fontFamily: "Helvetica-Bold", fontSize: 9 },
  tableHeaderRight: {
    flex: 1,
    color: WHITE,
    fontFamily: "Helvetica-Bold",
    fontSize: 9,
    textAlign: "right",
  },
  totalRow: {
    flexDirection: "row",
    backgroundColor: BLUE_LIGHT,
    paddingVertical: 6,
    paddingHorizontal: 4,
    marginTop: 4,
    borderRadius: 3,
  },
  totalLabel: { flex: 1, fontFamily: "Helvetica-Bold", color: BLUE },
  totalValue: { flex: 1, textAlign: "right", fontFamily: "Helvetica-Bold", color: BLUE },
  summaryBox: { flexDirection: "row", gap: 12, marginBottom: 20 },
  summaryCard: { flex: 1, backgroundColor: BLUE_LIGHT, borderRadius: 6, padding: 10 },
  summaryLabel: { fontSize: 9, color: TEXT_MUTED, marginBottom: 3 },
  summaryValue: { fontSize: 14, fontFamily: "Helvetica-Bold", color: BLUE },
  summaryValueGreen: { fontSize: 14, fontFamily: "Helvetica-Bold", color: GREEN },
  summaryValueRed: { fontSize: 14, fontFamily: "Helvetica-Bold", color: RED },
  propertyMeta: { marginBottom: 16, padding: 10, backgroundColor: BLUE_LIGHT, borderRadius: 6 },
  metaRow: { flexDirection: "row", marginBottom: 3 },
  metaLabel: { width: 90, color: TEXT_MUTED, fontFamily: "Helvetica-Bold", fontSize: 9 },
  metaValue: { flex: 1, color: TEXT },
  footer: {
    position: "absolute",
    bottom: 24,
    left: 48,
    right: 48,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 8,
    color: TEXT_MUTED,
  },
  noteText: { fontSize: 9, color: TEXT_MUTED, marginTop: 8, fontStyle: "italic" },
});
function formatAed(amount) {
  return `AED ${amount.toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
function formatShortDate(date) {
  return new Date(date).toLocaleDateString("en-AE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
export function StatementDocument({ data }: { data: any }) {
  const { property, period, payments, expenses, generatedAt } = data;
  const monthName = new Date(period.year, period.month - 1).toLocaleString("en-AE", { month: "long" });
  const periodLabel = `${monthName} ${period.year}`;
  // A part-paid bill appears in both lists: what came in, and what is still owed.
  const paidPayments = payments.filter((payment) => receivedOf(payment) > 0);
  const unpaidPayments = payments.filter((payment) => balanceOf(payment) > 0);
  const collected = sumMoney(paidPayments.map(receivedOf));
  const outstanding = sumMoney(unpaidPayments.map(balanceOf));
  const expensesTotal = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const netIncome = collected - expensesTotal;
  return (
    <Document title={`Owner Statement — ${property.name} — ${periodLabel}`} author="Swiss Properties">
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Image style={styles.logo} src={LOGO_PATH} />
          <View style={styles.headerRight}>
            <Text style={styles.title}>Owner Statement</Text>
            <Text style={styles.subtitle}>{periodLabel}</Text>
            <Text style={[styles.subtitle, { marginTop: 4 }]}>
              {"Generated: "}
              {formatShortDate(generatedAt)}
            </Text>
          </View>
        </View>
        <View style={styles.propertyMeta}>
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Property</Text>
            <Text style={styles.metaValue}>{property.name}</Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Address</Text>
            <Text style={styles.metaValue}>
              {property.street}
              {", "}
              {property.city}
              {", "}
              {property.emirate}
              {", "}
              {property.country}
            </Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Period</Text>
            <Text style={styles.metaValue}>{periodLabel}</Text>
          </View>
        </View>
        <View style={styles.summaryBox}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Total Collected</Text>
            <Text style={styles.summaryValueGreen}>{formatAed(collected)}</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Outstanding</Text>
            <Text style={styles.summaryValueRed}>{formatAed(outstanding)}</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Expenses</Text>
            <Text style={styles.summaryValue}>{formatAed(expensesTotal)}</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Net Income</Text>
            <Text style={netIncome >= 0 ? styles.summaryValueGreen : styles.summaryValueRed}>{formatAed(netIncome)}</Text>
          </View>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Rent Collected ({paidPayments.length}
            {" payments)"}
          </Text>
          <View style={styles.tableHeader}>
            <Text style={styles.tableHeaderText}>Unit</Text>
            <Text style={styles.tableHeaderText}>Tenant</Text>
            <Text style={styles.tableHeaderText}>Due Date</Text>
            <Text style={styles.tableHeaderText}>Paid Date</Text>
            <Text style={styles.tableHeaderText}>Method</Text>
            <Text style={styles.tableHeaderRight}>Amount</Text>
          </View>
          {paidPayments.length === 0 && (
            <View style={styles.row}>
              <Text style={[styles.col, { color: TEXT_MUTED }]}>No payments collected this period.</Text>
            </View>
          )}
          {paidPayments.map((payment, index) => (
            <View key={payment.id} style={[styles.row, index % 2 == 1 ? styles.rowAlt : {}]}>
              <Text style={styles.col}>
                {"Unit "}
                {payment.unit.unitNumber}
              </Text>
              <Text style={styles.col}>
                {payment.tenant.firstName} {payment.tenant.lastName}
              </Text>
              <Text style={styles.col}>{formatShortDate(payment.dueDate)}</Text>
              <Text style={styles.col}>{payment.paidDate ? formatShortDate(payment.paidDate) : "—"}</Text>
              <Text style={styles.col}>{payment.method ?? "—"}</Text>
              <Text style={styles.colRight}>{formatAed(receivedOf(payment))}</Text>
            </View>
          ))}
          {paidPayments.length > 0 && (
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total Collected</Text>
              <Text style={[styles.totalValue, { flex: 5 }]}>{formatAed(collected)}</Text>
            </View>
          )}
        </View>
        {unpaidPayments.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Outstanding Payments ({unpaidPayments.length})</Text>
            <View style={styles.tableHeader}>
              <Text style={styles.tableHeaderText}>Unit</Text>
              <Text style={styles.tableHeaderText}>Tenant</Text>
              <Text style={styles.tableHeaderText}>Due Date</Text>
              <Text style={styles.tableHeaderText}>Status</Text>
              <Text style={styles.tableHeaderRight}>Amount</Text>
            </View>
            {unpaidPayments.map((payment, index) => (
              <View key={payment.id} style={[styles.row, index % 2 == 1 ? styles.rowAlt : {}]}>
                <Text style={styles.col}>
                  {"Unit "}
                  {payment.unit.unitNumber}
                </Text>
                <Text style={styles.col}>
                  {payment.tenant.firstName} {payment.tenant.lastName}
                </Text>
                <Text style={styles.col}>{formatShortDate(payment.dueDate)}</Text>
                <Text style={[styles.col, { color: RED }]}>{payment.status}</Text>
                <Text style={styles.colRight}>{formatAed(balanceOf(payment))}</Text>
              </View>
            ))}
          </View>
        )}
        {expenses.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Expenses ({expenses.length})</Text>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableHeaderText, { flex: 3 }]}>Description</Text>
              <Text style={styles.tableHeaderText}>Category</Text>
              <Text style={styles.tableHeaderText}>Date</Text>
              <Text style={styles.tableHeaderRight}>Amount</Text>
            </View>
            {expenses.map((expense, index) => (
              <View key={expense.id} style={[styles.row, index % 2 == 1 ? styles.rowAlt : {}]}>
                <Text style={[styles.col, { flex: 3 }]}>{expense.description}</Text>
                <Text style={styles.col}>{expense.category}</Text>
                <Text style={styles.col}>{formatShortDate(expense.date)}</Text>
                <Text style={styles.colRight}>{formatAed(expense.amount)}</Text>
              </View>
            ))}
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total Expenses</Text>
              <Text style={[styles.totalValue, { flex: 3 }]}>{formatAed(expensesTotal)}</Text>
            </View>
          </View>
        )}
        <View style={[styles.totalRow, { marginTop: 8 }]}>
          <Text style={[styles.totalLabel, { fontSize: 12 }]}>
            {"Net Income for "}
            {periodLabel}
          </Text>
          <Text style={[styles.totalValue, { fontSize: 12, color: netIncome >= 0 ? GREEN : RED }]}>{formatAed(netIncome)}</Text>
        </View>
        <Text style={styles.noteText}>
          This statement is generated automatically. Please contact Swiss Properties for any
          discrepancies.
        </Text>
        <View style={styles.footer}>
          <Text>Swiss Properties Management</Text>
          <Text>Confidential — For Owner Use Only</Text>
        </View>
      </Page>
    </Document>
  );
}

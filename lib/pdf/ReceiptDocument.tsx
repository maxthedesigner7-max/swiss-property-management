import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import path from "path";
import { type Company, companyFooter, formatTrn } from "@/lib/company";
const LOGO_PATH = path.join(process.cwd(), "public", "logo.png");
const BLUE = "#2563eb";
const BLUE_DARK = "#1e40af";
const TEXT_DARK = "#111827";
const TEXT = "#374151";
const TEXT_MUTED = "#6b7280";
const BORDER = "#e5e7eb";
const WHITE = "#ffffff";
const styles = StyleSheet.create({
  page: { fontFamily: "Helvetica", fontSize: 10, color: TEXT_DARK, backgroundColor: WHITE },
  topBar: { backgroundColor: BLUE, height: 6 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 44,
    paddingTop: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  logo: { width: 180, height: 144, objectFit: "contain" },
  headerRight: { alignItems: "flex-end" },
  receiptLabel: { fontSize: 20, fontFamily: "Helvetica-Bold", color: BLUE, letterSpacing: 1 },
  receiptSubLabel: { fontSize: 9, color: TEXT_MUTED, marginTop: 2, letterSpacing: 0.5 },
  receiptMetaBox: { marginTop: 10, alignItems: "flex-end" },
  receiptMetaRow: { flexDirection: "row", gap: 8, marginTop: 3 },
  receiptMetaLabel: {
    fontSize: 8,
    color: TEXT_MUTED,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    width: 80,
    textAlign: "right",
  },
  receiptMetaValue: {
    fontSize: 9,
    color: TEXT_DARK,
    fontFamily: "Helvetica-Bold",
    minWidth: 120,
    textAlign: "right",
  },
  body: { paddingHorizontal: 44, paddingTop: 24 },
  amountHero: {
    backgroundColor: BLUE,
    borderRadius: 8,
    paddingVertical: 20,
    paddingHorizontal: 24,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  amountHeroLabel: {
    color: "#bfdbfe",
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  amountHeroValue: { color: WHITE, fontSize: 26, fontFamily: "Helvetica-Bold" },
  paidStampWrap: { alignItems: "flex-end" },
  paidStamp: {
    backgroundColor: "#16a34a",
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  paidStampText: { color: WHITE, fontSize: 11, fontFamily: "Helvetica-Bold", letterSpacing: 2 },
  grid: { flexDirection: "row", gap: 16, marginBottom: 20 },
  gridCol: {
    flex: 1,
    backgroundColor: "#f9fafb",
    borderRadius: 6,
    padding: 14,
    borderWidth: 1,
    borderColor: BORDER,
  },
  gridColTitle: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: BLUE,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 10,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  gridRow: { flexDirection: "row", marginBottom: 6 },
  gridLabel: {
    width: 90,
    fontSize: 8,
    color: TEXT_MUTED,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
  },
  gridValue: { flex: 1, fontSize: 9, color: TEXT },
  detailSection: {
    backgroundColor: "#eff6ff",
    borderRadius: 6,
    padding: 14,
    borderWidth: 1,
    borderColor: "#bfdbfe",
    marginBottom: 20,
  },
  detailSectionTitle: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: BLUE_DARK,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 10,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#bfdbfe",
  },
  detailRow: { flexDirection: "row", marginBottom: 6 },
  detailLabel: {
    width: 120,
    fontSize: 8,
    color: BLUE_DARK,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
  },
  detailValue: { flex: 1, fontSize: 9, color: TEXT },
  notesBox: { borderWidth: 1, borderColor: BORDER, borderRadius: 6, padding: 12, marginBottom: 20 },
  notesTitle: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: TEXT_MUTED,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  notesText: { fontSize: 9, color: TEXT, lineHeight: 1.5 },
  footer: { position: "absolute", bottom: 0, left: 0, right: 0 },
  footerContent: {
    marginHorizontal: 44,
    borderTopWidth: 1,
    borderTopColor: BORDER,
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  footerLogo: { width: 90, height: 36, objectFit: "contain" },
  footerCompany: { flex: 1 },
  footerCompanyName: { fontSize: 8, fontFamily: "Helvetica-Bold", color: BLUE, marginBottom: 2 },
  footerLine: { fontSize: 7.5, color: TEXT_MUTED, marginBottom: 1 },
  footerRight: { alignItems: "flex-end" },
  footerRightText: { fontSize: 7.5, color: TEXT_MUTED, textAlign: "right", marginBottom: 1 },
  footerRef: {
    fontSize: 8,
    color: BLUE,
    fontFamily: "Helvetica-Bold",
    textAlign: "right",
    marginTop: 3,
  },
  footerBottomBar: { backgroundColor: BLUE, height: 4 },
  watermark: {
    position: "absolute",
    top: 280,
    left: 80,
    right: 80,
    opacity: 0.06,
    transform: "rotate(-30deg)",
  },
  watermarkText: {
    fontSize: 90,
    fontFamily: "Helvetica-Bold",
    color: "#000000",
    textAlign: "center",
  },
});
function formatAed(amount) {
  return new Intl.NumberFormat("en-AE", {
    style: "currency",
    currency: "AED",
    minimumFractionDigits: 2,
  }).format(amount);
}
function formatLongDate(date) {
  return date
    ? new Date(date).toLocaleDateString("en-AE", { day: "2-digit", month: "long", year: "numeric" })
    : "—";
}
export function ReceiptDocument({ payment, company }: { payment: any; company: Company }) {
  var method;
  const tenantName = `${payment.lease.tenant.firstName} ${payment.lease.tenant.lastName}`;
  const property = payment.lease.unit.property;
  const isPaid = payment.status === "PAID" || !!payment.paidDate;
  const receiptDate = formatLongDate(payment.receiptGeneratedAt ?? payment.paidDate ?? new Date());
  const dueDate = formatLongDate(payment.dueDate);
  const paidDate = formatLongDate(payment.paidDate);
  const emirate = property.emirate ?? "Ajman";
  const address = `${property.street}, ${emirate}, UAE`;
  // The VAT actually charged on this bill; the receipt never adds VAT of its own.
  const total = Number(payment.amount);
  const vatAmount = Number(payment.vatAmount ?? 0);
  const netAmount = Number(payment.netAmount ?? total);
  const vatRate = payment.vatRate ?? 0;
  const hasVat = vatAmount > 0 && Boolean(company.trn);
  const footer = companyFooter(company);
  return (
    <Document
      title={`Receipt ${payment.receiptNumber ?? ""} — ${tenantName}`}
      author={company.legalName}
      creator="Swiss Properties Management System"
    >
      <Page size="A4" style={styles.page}>
        <View style={styles.topBar} />
        <View style={styles.header}>
          <Image src={LOGO_PATH} style={styles.logo} />
          <View style={styles.headerRight}>
            <Text style={styles.receiptLabel}>PAYMENT RECEIPT</Text>
            <Text style={styles.receiptSubLabel}>OFFICIAL DOCUMENT</Text>
            <View style={styles.receiptMetaBox}>
              <View style={styles.receiptMetaRow}>
                <Text style={styles.receiptMetaLabel}>Receipt No.</Text>
                <Text style={styles.receiptMetaValue}>{payment.receiptNumber ?? "PENDING"}</Text>
              </View>
              <View style={styles.receiptMetaRow}>
                <Text style={styles.receiptMetaLabel}>Date Issued</Text>
                <Text style={styles.receiptMetaValue}>{receiptDate}</Text>
              </View>
            </View>
          </View>
        </View>
        <View style={styles.body}>
          <View style={styles.amountHero}>
            <View>
              <Text style={styles.amountHeroLabel}>Total Amount Received</Text>
              <Text style={styles.amountHeroValue}>{formatAed(total)}</Text>
            </View>
            {isPaid && (
              <View style={styles.paidStampWrap}>
                <View style={styles.paidStamp}>
                  <Text style={styles.paidStampText}>PAID</Text>
                </View>
              </View>
            )}
          </View>
          <View style={styles.grid}>
            <View style={styles.gridCol}>
              <Text style={styles.gridColTitle}>Tenant Information</Text>
              <View style={styles.gridRow}>
                <Text style={styles.gridLabel}>Name</Text>
                <Text style={styles.gridValue}>{tenantName}</Text>
              </View>
              <View style={styles.gridRow}>
                <Text style={styles.gridLabel}>Unit</Text>
                <Text style={styles.gridValue}>
                  {"Unit "}
                  {payment.lease.unit.unitNumber}
                  {payment.lease.unit.floor != null ? `, Floor ${payment.lease.unit.floor}` : ""}
                </Text>
              </View>
            </View>
            <View style={styles.gridCol}>
              <Text style={styles.gridColTitle}>Property Information</Text>
              <View style={styles.gridRow}>
                <Text style={styles.gridLabel}>Property</Text>
                <Text style={styles.gridValue}>{property.name}</Text>
              </View>
              <View style={styles.gridRow}>
                <Text style={styles.gridLabel}>Address</Text>
                <Text style={styles.gridValue}>{address}</Text>
              </View>
            </View>
          </View>
          <View style={styles.detailSection}>
            <Text style={styles.detailSectionTitle}>Payment Details</Text>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Due Date</Text>
              <Text style={styles.detailValue}>{dueDate}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Date Paid</Text>
              <Text style={styles.detailValue}>{isPaid ? paidDate : "—"}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Payment Method</Text>
              <Text style={styles.detailValue}>
                {(method = payment.method)
                  ? ({
                      BANK_TRANSFER: "Bank Transfer",
                      CASH: "Cash",
                      CARD: "Card",
                      CHEQUE: "Cheque (PDC)",
                    }[method] ?? method)
                  : "—"}
              </Text>
            </View>
            {payment.lease.rentAmount != null && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Monthly Rent</Text>
                <Text style={styles.detailValue}>{formatAed(Number(payment.lease.rentAmount))}</Text>
              </View>
            )}
            {hasVat && (
              <>
                <View
                  style={[
                    styles.detailRow,
                    { borderTopWidth: 1, borderTopColor: "#bfdbfe", paddingTop: 6, marginTop: 4 },
                  ]}
                >
                  <Text style={styles.detailLabel}>Amount excl. VAT</Text>
                  <Text style={styles.detailValue}>{formatAed(netAmount)}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>VAT ({Math.round(1000 * vatRate) / 10}%)</Text>
                  <Text style={styles.detailValue}>{formatAed(vatAmount)}</Text>
                </View>
                <View
                  style={[
                    styles.detailRow,
                    { borderTopWidth: 1, borderTopColor: "#bfdbfe", paddingTop: 6, marginTop: 2 },
                  ]}
                >
                  <Text style={[styles.detailLabel, { color: BLUE_DARK }]}>Total (incl. VAT)</Text>
                  <Text style={[styles.detailValue, { fontFamily: "Helvetica-Bold", color: BLUE_DARK }]}>
                    {formatAed(total)}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={[styles.detailLabel, { fontSize: 7 }]}>Supplier TRN</Text>
                  <Text style={[styles.detailValue, { fontSize: 8 }]}>{formatTrn(company.trn)}</Text>
                </View>
                {payment.taxInvoiceNumber ? (
                  <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, { fontSize: 7 }]}>Tax Invoice</Text>
                    <Text style={[styles.detailValue, { fontSize: 8 }]}>{payment.taxInvoiceNumber}</Text>
                  </View>
                ) : null}
              </>
            )}
          </View>
          {payment.notes ? (
            <View style={styles.notesBox}>
              <Text style={styles.notesTitle}>Notes</Text>
              <Text style={styles.notesText}>{payment.notes}</Text>
            </View>
          ) : null}
        </View>
        {!isPaid && (
          <View style={styles.watermark}>
            <Text style={styles.watermarkText}>UNPAID</Text>
          </View>
        )}
        <View style={styles.footer} fixed={true}>
          <View style={styles.footerContent}>
            <Image src={LOGO_PATH} style={styles.footerLogo} />
            <View style={styles.footerCompany}>
              <Text style={styles.footerCompanyName}>{footer.name}</Text>
              <Text style={styles.footerLine}>{footer.address}</Text>
              {/* Plain labels: the built-in PDF font (Helvetica) has no emoji or symbol glyphs. */}
              <Text style={styles.footerLine}>{footer.contactLine}</Text>
              <Text style={styles.footerLine}>{footer.website}</Text>
            </View>
            <View style={styles.footerRight}>
              <Text style={styles.footerRightText}>This is an official payment receipt.</Text>
              <Text style={styles.footerRightText}>Please retain for your records.</Text>
              <Text style={styles.footerRightText}>Powered by Swiss Properties System</Text>
              {payment.receiptNumber && (
                <Text style={styles.footerRef}>
                  {"Ref: "}
                  {payment.receiptNumber}
                </Text>
              )}
            </View>
          </View>
          <View style={styles.footerBottomBar} />
        </View>
      </Page>
    </Document>
  );
}

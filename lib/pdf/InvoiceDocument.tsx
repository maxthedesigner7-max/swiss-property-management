import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import path from "path";
import { type Company, companyFooter, formatTrn } from "@/lib/company";
const LOGO_PATH = path.join(process.cwd(), "public", "logo_cropped.png");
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
  logo: { width: 160, height: 128, objectFit: "contain" },
  headerRight: { alignItems: "flex-end" },
  docLabel: { fontSize: 20, fontFamily: "Helvetica-Bold", color: BLUE, letterSpacing: 1 },
  docSubLabel: { fontSize: 9, color: TEXT_MUTED, marginTop: 2, letterSpacing: 0.5 },
  metaBox: { marginTop: 10, alignItems: "flex-end" },
  metaRow: { flexDirection: "row", gap: 8, marginTop: 3 },
  metaLabel: {
    fontSize: 8,
    color: TEXT_MUTED,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    width: 90,
    textAlign: "right",
  },
  metaValue: {
    fontSize: 9,
    color: TEXT_DARK,
    fontFamily: "Helvetica-Bold",
    minWidth: 110,
    textAlign: "right",
  },
  body: { paddingHorizontal: 44, paddingTop: 24 },
  amountHero: {
    borderRadius: 8,
    paddingVertical: 20,
    paddingHorizontal: 24,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  amountHeroLabel: {
    color: "#dbeafe",
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  amountHeroValue: { color: WHITE, fontSize: 26, fontFamily: "Helvetica-Bold" },
  typeStampWrap: { alignItems: "flex-end" },
  typeStamp: {
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: "rgba(255,255,255,0.25)",
  },
  typeStampText: { color: WHITE, fontSize: 11, fontFamily: "Helvetica-Bold", letterSpacing: 2 },
  section: {
    backgroundColor: "#eff6ff",
    borderRadius: 6,
    padding: 14,
    borderWidth: 1,
    borderColor: "#bfdbfe",
    marginBottom: 20,
  },
  sectionTitle: {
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
  row: { flexDirection: "row", marginBottom: 6 },
  label: {
    width: 130,
    fontSize: 8,
    color: BLUE_DARK,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
  },
  value: { flex: 1, fontSize: 9, color: TEXT },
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
});
function formatAed(amount) {
  return new Intl.NumberFormat("en-AE", {
    style: "currency",
    currency: "AED",
    minimumFractionDigits: 2,
  }).format(amount);
}
const DOCUMENT_TITLES = { INCOME: "INVOICE", EXPENSE: "BILL", ADJUSTMENT: "ADJUSTMENT NOTE" };
const TYPE_COLORS = { INCOME: "#059669", EXPENSE: "#dc2626", ADJUSTMENT: "#d97706" };
export function InvoiceDocument({ entry, company }: { entry: any; company: Company }) {
  var date;
  const footer = companyFooter(company);
  const netAmount = Number(entry.amount);
  const vatAmount = entry.vatAmount != null ? Number(entry.vatAmount) : 0;
  const total = netAmount + vatAmount;
  const hasVat = vatAmount > 0;
  // Income with VAT from a VAT-registered company is a tax invoice (supplier TRN shown).
  // Only Swiss Properties entries fall under the TRN.
  const isTaxInvoice =
    entry.type === "INCOME" && hasVat && entry.brand === "SWISS_PROPERTIES" && Boolean(company.vatRegistered && company.trn);
  const documentTitle = isTaxInvoice ? "TAX INVOICE" : DOCUMENT_TITLES[entry.type];
  const accentColor = TYPE_COLORS[entry.type];
  const counterparty = entry.type === "EXPENSE" ? entry.vendor : entry.billedToName;
  const counterpartyLabel = entry.type === "EXPENSE" ? "Vendor" : "Billed To";
  return (
    <Document
      title={`${documentTitle} ${entry.invoiceNumber ?? ""} — ${entry.description}`}
      author={company.legalName}
      creator="Swiss Properties Management System"
    >
      <Page size="A4" style={styles.page}>
        <View style={styles.topBar} />
        <View style={styles.header}>
          <Image src={LOGO_PATH} style={styles.logo} />
          <View style={styles.headerRight}>
            <Text style={styles.docLabel}>{documentTitle}</Text>
            <Text style={styles.docSubLabel}>OFFICIAL DOCUMENT</Text>
            <View style={styles.metaBox}>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Number</Text>
                <Text style={styles.metaValue}>{entry.invoiceNumber ?? "PENDING"}</Text>
              </View>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Date</Text>
                <Text style={styles.metaValue}>
                  {(date = entry.date)
                    ? new Date(date).toLocaleDateString("en-AE", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                      })
                    : "—"}
                </Text>
              </View>
            </View>
          </View>
        </View>
        <View style={styles.body}>
          <View style={[styles.amountHero, { backgroundColor: accentColor }]}>
            <View>
              <Text style={styles.amountHeroLabel}>
                {hasVat ? "Total Amount (incl. VAT)" : "Total Amount"}
              </Text>
              <Text style={styles.amountHeroValue}>{formatAed(hasVat ? total : netAmount)}</Text>
            </View>
            <View style={styles.typeStampWrap}>
              <View style={styles.typeStamp}>
                <Text style={styles.typeStampText}>{entry.category.toUpperCase()}</Text>
              </View>
            </View>
          </View>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Details</Text>
            {counterparty && (
              <View style={styles.row}>
                <Text style={styles.label}>{counterpartyLabel}</Text>
                <Text style={styles.value}>{counterparty}</Text>
              </View>
            )}
            <View style={styles.row}>
              <Text style={styles.label}>Description</Text>
              <Text style={styles.value}>{entry.description}</Text>
            </View>
            {entry.property && (
              <View style={styles.row}>
                <Text style={styles.label}>Property</Text>
                <Text style={styles.value}>{entry.property.name}</Text>
              </View>
            )}
            {entry.reference && (
              <View style={styles.row}>
                <Text style={styles.label}>Reference</Text>
                <Text style={styles.value}>{entry.reference}</Text>
              </View>
            )}
            <View
              style={[
                styles.row,
                { borderTopWidth: 1, borderTopColor: "#bfdbfe", paddingTop: 6, marginTop: 4 },
              ]}
            >
              <Text style={styles.label}>Amount</Text>
              <Text style={styles.value}>{formatAed(netAmount)}</Text>
            </View>
            {hasVat && (
              <>
                <View style={styles.row}>
                  <Text style={styles.label}>VAT</Text>
                  <Text style={styles.value}>{formatAed(vatAmount)}</Text>
                </View>
                <View
                  style={[
                    styles.row,
                    { borderTopWidth: 1, borderTopColor: "#bfdbfe", paddingTop: 6, marginTop: 2 },
                  ]}
                >
                  <Text style={[styles.label, { color: BLUE_DARK }]}>Total</Text>
                  <Text style={[styles.value, { fontFamily: "Helvetica-Bold", color: BLUE_DARK }]}>{formatAed(total)}</Text>
                </View>
                {isTaxInvoice ? (
                  <View style={styles.row}>
                    <Text style={[styles.label, { fontSize: 7 }]}>Supplier TRN</Text>
                    <Text style={[styles.value, { fontSize: 8 }]}>{formatTrn(company.trn)}</Text>
                  </View>
                ) : null}
              </>
            )}
          </View>
          {entry.notes ? (
            <View style={styles.notesBox}>
              <Text style={styles.notesTitle}>Notes</Text>
              <Text style={styles.notesText}>{entry.notes}</Text>
            </View>
          ) : null}
        </View>
        <View style={styles.footer} fixed={true}>
          <View style={styles.footerContent}>
            <Image src={LOGO_PATH} style={styles.footerLogo} />
            <View style={styles.footerCompany}>
              <Text style={styles.footerCompanyName}>{footer.name}</Text>
              <Text style={styles.footerLine}>{footer.address}</Text>
              <Text style={styles.footerLine}>{footer.contactLine}</Text>
              <Text style={styles.footerLine}>{footer.website}</Text>
            </View>
            <View style={styles.footerRight}>
              <Text style={styles.footerRightText}>
                {"This is an official "}
                {documentTitle.toLowerCase()}.
              </Text>
              <Text style={styles.footerRightText}>Please retain for your records.</Text>
              <Text style={styles.footerRightText}>Powered by Swiss Properties System</Text>
              {entry.invoiceNumber && (
                <Text style={styles.footerRef}>
                  {"Ref: "}
                  {entry.invoiceNumber}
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

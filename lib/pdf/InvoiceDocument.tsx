// Reconstructed from the production build (module 175603).
import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import path from "path";
const s = path.join(process.cwd(), "public", "logo.png");
const d = "#2563eb";
const c = "#1e40af";
const u = "#111827";
const p = "#374151";
const h = "#6b7280";
const m = "#e5e7eb";
const x = "#ffffff";
const f = StyleSheet.create({
  page: { fontFamily: "Helvetica", fontSize: 10, color: u, backgroundColor: x },
  topBar: { backgroundColor: d, height: 6 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 44,
    paddingTop: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: m,
  },
  logo: { width: 160, height: 128, objectFit: "contain" },
  headerRight: { alignItems: "flex-end" },
  docLabel: { fontSize: 20, fontFamily: "Helvetica-Bold", color: d, letterSpacing: 1 },
  docSubLabel: { fontSize: 9, color: h, marginTop: 2, letterSpacing: 0.5 },
  metaBox: { marginTop: 10, alignItems: "flex-end" },
  metaRow: { flexDirection: "row", gap: 8, marginTop: 3 },
  metaLabel: {
    fontSize: 8,
    color: h,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    width: 90,
    textAlign: "right",
  },
  metaValue: {
    fontSize: 9,
    color: u,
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
  amountHeroValue: { color: x, fontSize: 26, fontFamily: "Helvetica-Bold" },
  typeStampWrap: { alignItems: "flex-end" },
  typeStamp: {
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: "rgba(255,255,255,0.25)",
  },
  typeStampText: { color: x, fontSize: 11, fontFamily: "Helvetica-Bold", letterSpacing: 2 },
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
    color: c,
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
    color: c,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
  },
  value: { flex: 1, fontSize: 9, color: p },
  notesBox: { borderWidth: 1, borderColor: m, borderRadius: 6, padding: 12, marginBottom: 20 },
  notesTitle: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: h,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  notesText: { fontSize: 9, color: p, lineHeight: 1.5 },
  footer: { position: "absolute", bottom: 0, left: 0, right: 0 },
  footerContent: {
    marginHorizontal: 44,
    borderTopWidth: 1,
    borderTopColor: m,
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  footerLogo: { width: 90, height: 36, objectFit: "contain" },
  footerCompany: { flex: 1 },
  footerCompanyName: { fontSize: 8, fontFamily: "Helvetica-Bold", color: d, marginBottom: 2 },
  footerLine: { fontSize: 7.5, color: h, marginBottom: 1 },
  footerRight: { alignItems: "flex-end" },
  footerRightText: { fontSize: 7.5, color: h, textAlign: "right", marginBottom: 1 },
  footerRef: {
    fontSize: 8,
    color: d,
    fontFamily: "Helvetica-Bold",
    textAlign: "right",
    marginTop: 3,
  },
  footerBottomBar: { backgroundColor: d, height: 4 },
});
function l(e) {
  return new Intl.NumberFormat("en-AE", {
    style: "currency",
    currency: "AED",
    minimumFractionDigits: 2,
  }).format(e);
}
const y = { INCOME: "INVOICE", EXPENSE: "BILL", ADJUSTMENT: "ADJUSTMENT NOTE" };
const g = { INCOME: "#059669", EXPENSE: "#dc2626", ADJUSTMENT: "#d97706" };
export function InvoiceDocument({ entry }) {
  var t;
  const o = Number(entry.amount);
  const i = entry.vatAmount != null ? Number(entry.vatAmount) : 0;
  const a = o + i;
  const d = i > 0;
  const u = g[entry.type];
  const p = entry.type === "EXPENSE" ? entry.vendor : entry.billedToName;
  const h = entry.type === "EXPENSE" ? "Vendor" : "Billed To";
  return (
    <Document
      title={`${y[entry.type]} ${entry.invoiceNumber ?? ""} — ${entry.description}`}
      author="Swiss Properties"
      creator="Swiss Properties Management System"
    >
      <Page size="A4" style={f.page}>
        <View style={f.topBar} />
        <View style={f.header}>
          <Image src={s} style={f.logo} />
          <View style={f.headerRight}>
            <Text style={f.docLabel}>{y[entry.type]}</Text>
            <Text style={f.docSubLabel}>OFFICIAL DOCUMENT</Text>
            <View style={f.metaBox}>
              <View style={f.metaRow}>
                <Text style={f.metaLabel}>Number</Text>
                <Text style={f.metaValue}>{entry.invoiceNumber ?? "PENDING"}</Text>
              </View>
              <View style={f.metaRow}>
                <Text style={f.metaLabel}>Date</Text>
                <Text style={f.metaValue}>
                  {(t = entry.date)
                    ? new Date(t).toLocaleDateString("en-AE", {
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
        <View style={f.body}>
          <View style={[f.amountHero, { backgroundColor: u }]}>
            <View>
              <Text style={f.amountHeroLabel}>
                {d ? "Total Amount (incl. VAT)" : "Total Amount"}
              </Text>
              <Text style={f.amountHeroValue}>{l(d ? a : o)}</Text>
            </View>
            <View style={f.typeStampWrap}>
              <View style={f.typeStamp}>
                <Text style={f.typeStampText}>{entry.category.toUpperCase()}</Text>
              </View>
            </View>
          </View>
          <View style={f.section}>
            <Text style={f.sectionTitle}>Details</Text>
            {p && (
              <View style={f.row}>
                <Text style={f.label}>{h}</Text>
                <Text style={f.value}>{p}</Text>
              </View>
            )}
            <View style={f.row}>
              <Text style={f.label}>Description</Text>
              <Text style={f.value}>{entry.description}</Text>
            </View>
            {entry.property && (
              <View style={f.row}>
                <Text style={f.label}>Property</Text>
                <Text style={f.value}>{entry.property.name}</Text>
              </View>
            )}
            {entry.reference && (
              <View style={f.row}>
                <Text style={f.label}>Reference</Text>
                <Text style={f.value}>{entry.reference}</Text>
              </View>
            )}
            <View
              style={[
                f.row,
                { borderTopWidth: 1, borderTopColor: "#bfdbfe", paddingTop: 6, marginTop: 4 },
              ]}
            >
              <Text style={f.label}>Amount</Text>
              <Text style={f.value}>{l(o)}</Text>
            </View>
            {d && (
              <>
                <View style={f.row}>
                  <Text style={f.label}>VAT</Text>
                  <Text style={f.value}>{l(i)}</Text>
                </View>
                <View
                  style={[
                    f.row,
                    { borderTopWidth: 1, borderTopColor: "#bfdbfe", paddingTop: 6, marginTop: 2 },
                  ]}
                >
                  <Text style={[f.label, { color: c }]}>Total</Text>
                  <Text style={[f.value, { fontFamily: "Helvetica-Bold", color: c }]}>{l(a)}</Text>
                </View>
                <View style={f.row}>
                  <Text style={[f.label, { fontSize: 7 }]}>TRN</Text>
                  <Text style={[f.value, { fontSize: 8 }]}>100-XXX-XXX-XXXXX-003</Text>
                </View>
              </>
            )}
          </View>
          {entry.notes ? (
            <View style={f.notesBox}>
              <Text style={f.notesTitle}>Notes</Text>
              <Text style={f.notesText}>{entry.notes}</Text>
            </View>
          ) : null}
        </View>
        <View style={f.footer} fixed={true}>
          <View style={f.footerContent}>
            <Image src={s} style={f.footerLogo} />
            <View style={f.footerCompany}>
              <Text style={f.footerCompanyName}>Swiss Properties Management LLC</Text>
              <Text style={f.footerLine}>
                Al Ammar bin Yasir St, Al Rashidiya 1, Ajman, United Arab Emirates
              </Text>
              <Text style={f.footerLine}>+971 55 123 4567 · info@swissproperties.net</Text>
              <Text style={f.footerLine}>www.swissproperties.net</Text>
            </View>
            <View style={f.footerRight}>
              <Text style={f.footerRightText}>
                {"This is an official "}
                {y[entry.type].toLowerCase()}.
              </Text>
              <Text style={f.footerRightText}>Please retain for your records.</Text>
              <Text style={f.footerRightText}>Powered by Swiss Properties System</Text>
              {entry.invoiceNumber && (
                <Text style={f.footerRef}>
                  {"Ref: "}
                  {entry.invoiceNumber}
                </Text>
              )}
            </View>
          </View>
          <View style={f.footerBottomBar} />
        </View>
      </Page>
    </Document>
  );
}

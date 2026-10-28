// Reconstructed from the production build (module 263518).
import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import path from "path";
const d = path.join(process.cwd(), "public", "logo.png");
const c = "#2563eb";
const p = "#1e40af";
const u = "#111827";
const h = "#374151";
const m = "#6b7280";
const x = "#e5e7eb";
const f = "#ffffff";
const y = StyleSheet.create({
  page: { fontFamily: "Helvetica", fontSize: 10, color: u, backgroundColor: f },
  topBar: { backgroundColor: c, height: 6 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 44,
    paddingTop: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: x,
  },
  logo: { width: 180, height: 144, objectFit: "contain" },
  headerRight: { alignItems: "flex-end" },
  receiptLabel: { fontSize: 20, fontFamily: "Helvetica-Bold", color: c, letterSpacing: 1 },
  receiptSubLabel: { fontSize: 9, color: m, marginTop: 2, letterSpacing: 0.5 },
  receiptMetaBox: { marginTop: 10, alignItems: "flex-end" },
  receiptMetaRow: { flexDirection: "row", gap: 8, marginTop: 3 },
  receiptMetaLabel: {
    fontSize: 8,
    color: m,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    width: 80,
    textAlign: "right",
  },
  receiptMetaValue: {
    fontSize: 9,
    color: u,
    fontFamily: "Helvetica-Bold",
    minWidth: 120,
    textAlign: "right",
  },
  body: { paddingHorizontal: 44, paddingTop: 24 },
  amountHero: {
    backgroundColor: c,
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
  amountHeroValue: { color: f, fontSize: 26, fontFamily: "Helvetica-Bold" },
  paidStampWrap: { alignItems: "flex-end" },
  paidStamp: {
    backgroundColor: "#16a34a",
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  paidStampText: { color: f, fontSize: 11, fontFamily: "Helvetica-Bold", letterSpacing: 2 },
  grid: { flexDirection: "row", gap: 16, marginBottom: 20 },
  gridCol: {
    flex: 1,
    backgroundColor: "#f9fafb",
    borderRadius: 6,
    padding: 14,
    borderWidth: 1,
    borderColor: x,
  },
  gridColTitle: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: c,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 10,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: x,
  },
  gridRow: { flexDirection: "row", marginBottom: 6 },
  gridLabel: {
    width: 90,
    fontSize: 8,
    color: m,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
  },
  gridValue: { flex: 1, fontSize: 9, color: h },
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
    color: p,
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
    color: p,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
  },
  detailValue: { flex: 1, fontSize: 9, color: h },
  notesBox: { borderWidth: 1, borderColor: x, borderRadius: 6, padding: 12, marginBottom: 20 },
  notesTitle: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: m,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  notesText: { fontSize: 9, color: h, lineHeight: 1.5 },
  footer: { position: "absolute", bottom: 0, left: 0, right: 0 },
  footerContent: {
    marginHorizontal: 44,
    borderTopWidth: 1,
    borderTopColor: x,
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  footerLogo: { width: 90, height: 36, objectFit: "contain" },
  footerCompany: { flex: 1 },
  footerCompanyName: { fontSize: 8, fontFamily: "Helvetica-Bold", color: c, marginBottom: 2 },
  footerLine: { fontSize: 7.5, color: m, marginBottom: 1 },
  footerRight: { alignItems: "flex-end" },
  footerRightText: { fontSize: 7.5, color: m, textAlign: "right", marginBottom: 1 },
  footerRef: {
    fontSize: 8,
    color: c,
    fontFamily: "Helvetica-Bold",
    textAlign: "right",
    marginTop: 3,
  },
  footerBottomBar: { backgroundColor: c, height: 4 },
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
function l(e) {
  return new Intl.NumberFormat("en-AE", {
    style: "currency",
    currency: "AED",
    minimumFractionDigits: 2,
  }).format(e);
}
function s(e) {
  return e
    ? new Date(e).toLocaleDateString("en-AE", { day: "2-digit", month: "long", year: "numeric" })
    : "—";
}
export function ReceiptDocument({ payment }) {
  var t;
  const r = `${payment.lease.tenant.firstName} ${payment.lease.tenant.lastName}`;
  const o = payment.lease.unit.property;
  const n = payment.status === "PAID" || !!payment.paidDate;
  const c = s(payment.receiptGeneratedAt ?? payment.paidDate ?? new Date());
  const u = s(payment.dueDate);
  const h = s(payment.paidDate);
  const m = o.emirate ?? "Ajman";
  const x = `${o.street}, ${m}, UAE`;
  const f = payment.lease.vatRate ?? 0;
  const g = Number(payment.amount);
  const w = Math.round(g * f * 100) / 100;
  const T = g + w;
  const b = f > 0;
  return (
    <Document
      title={`Receipt ${payment.receiptNumber ?? ""} — ${r}`}
      author="Swiss Properties"
      creator="Swiss Properties Management System"
    >
      <Page size="A4" style={y.page}>
        <View style={y.topBar} />
        <View style={y.header}>
          <Image src={d} style={y.logo} />
          <View style={y.headerRight}>
            <Text style={y.receiptLabel}>PAYMENT RECEIPT</Text>
            <Text style={y.receiptSubLabel}>OFFICIAL DOCUMENT</Text>
            <View style={y.receiptMetaBox}>
              <View style={y.receiptMetaRow}>
                <Text style={y.receiptMetaLabel}>Receipt No.</Text>
                <Text style={y.receiptMetaValue}>{payment.receiptNumber ?? "PENDING"}</Text>
              </View>
              <View style={y.receiptMetaRow}>
                <Text style={y.receiptMetaLabel}>Date Issued</Text>
                <Text style={y.receiptMetaValue}>{c}</Text>
              </View>
            </View>
          </View>
        </View>
        <View style={y.body}>
          <View style={y.amountHero}>
            <View>
              <Text style={y.amountHeroLabel}>Total Amount Received</Text>
              <Text style={y.amountHeroValue}>{l(b ? T : g)}</Text>
            </View>
            {n && (
              <View style={y.paidStampWrap}>
                <View style={y.paidStamp}>
                  <Text style={y.paidStampText}>✓ PAID</Text>
                </View>
              </View>
            )}
          </View>
          <View style={y.grid}>
            <View style={y.gridCol}>
              <Text style={y.gridColTitle}>Tenant Information</Text>
              <View style={y.gridRow}>
                <Text style={y.gridLabel}>Name</Text>
                <Text style={y.gridValue}>{r}</Text>
              </View>
              <View style={y.gridRow}>
                <Text style={y.gridLabel}>Unit</Text>
                <Text style={y.gridValue}>
                  {"Unit "}
                  {payment.lease.unit.unitNumber}
                  {payment.lease.unit.floor != null ? `, Floor ${payment.lease.unit.floor}` : ""}
                </Text>
              </View>
            </View>
            <View style={y.gridCol}>
              <Text style={y.gridColTitle}>Property Information</Text>
              <View style={y.gridRow}>
                <Text style={y.gridLabel}>Property</Text>
                <Text style={y.gridValue}>{o.name}</Text>
              </View>
              <View style={y.gridRow}>
                <Text style={y.gridLabel}>Address</Text>
                <Text style={y.gridValue}>{x}</Text>
              </View>
            </View>
          </View>
          <View style={y.detailSection}>
            <Text style={y.detailSectionTitle}>Payment Details</Text>
            <View style={y.detailRow}>
              <Text style={y.detailLabel}>Due Date</Text>
              <Text style={y.detailValue}>{u}</Text>
            </View>
            <View style={y.detailRow}>
              <Text style={y.detailLabel}>Date Paid</Text>
              <Text style={y.detailValue}>{n ? h : "—"}</Text>
            </View>
            <View style={y.detailRow}>
              <Text style={y.detailLabel}>Payment Method</Text>
              <Text style={y.detailValue}>
                {(t = payment.method)
                  ? ({
                      BANK_TRANSFER: "Bank Transfer",
                      CASH: "Cash",
                      CARD: "Card",
                      CHEQUE: "Cheque (PDC)",
                    }[t] ?? t)
                  : "—"}
              </Text>
            </View>
            {payment.lease.rentAmount != null && (
              <View style={y.detailRow}>
                <Text style={y.detailLabel}>Monthly Rent</Text>
                <Text style={y.detailValue}>{l(Number(payment.lease.rentAmount))}</Text>
              </View>
            )}
            {b && (
              <>
                <View
                  style={[
                    y.detailRow,
                    { borderTopWidth: 1, borderTopColor: "#bfdbfe", paddingTop: 6, marginTop: 4 },
                  ]}
                >
                  <Text style={y.detailLabel}>Sub-Total</Text>
                  <Text style={y.detailValue}>{l(g)}</Text>
                </View>
                <View style={y.detailRow}>
                  <Text style={y.detailLabel}>VAT ({Math.round(100 * f)}%)</Text>
                  <Text style={y.detailValue}>{l(w)}</Text>
                </View>
                <View
                  style={[
                    y.detailRow,
                    { borderTopWidth: 1, borderTopColor: "#bfdbfe", paddingTop: 6, marginTop: 2 },
                  ]}
                >
                  <Text style={[y.detailLabel, { color: p }]}>Total (incl. VAT)</Text>
                  <Text style={[y.detailValue, { fontFamily: "Helvetica-Bold", color: p }]}>
                    {l(T)}
                  </Text>
                </View>
                <View style={y.detailRow}>
                  <Text style={[y.detailLabel, { fontSize: 7 }]}>TRN</Text>
                  <Text style={[y.detailValue, { fontSize: 8 }]}>100-XXX-XXX-XXXXX-003</Text>
                </View>
              </>
            )}
          </View>
          {payment.notes ? (
            <View style={y.notesBox}>
              <Text style={y.notesTitle}>Notes</Text>
              <Text style={y.notesText}>{payment.notes}</Text>
            </View>
          ) : null}
        </View>
        {!n && (
          <View style={y.watermark}>
            <Text style={y.watermarkText}>UNPAID</Text>
          </View>
        )}
        <View style={y.footer} fixed={true}>
          <View style={y.footerContent}>
            <Image src={d} style={y.footerLogo} />
            <View style={y.footerCompany}>
              <Text style={y.footerCompanyName}>Swiss Properties Management LLC</Text>
              <Text style={y.footerLine}>
                Al Ammar bin Yasir St, Al Rashidiya 1, Ajman, United Arab Emirates
              </Text>
              <Text style={y.footerLine}>📞 +971 55 123 4567 · ✉ info@swissproperties.net</Text>
              <Text style={y.footerLine}>🌐 www.swissproperties.net</Text>
            </View>
            <View style={y.footerRight}>
              <Text style={y.footerRightText}>This is an official payment receipt.</Text>
              <Text style={y.footerRightText}>Please retain for your records.</Text>
              <Text style={y.footerRightText}>Powered by Swiss Properties System</Text>
              {payment.receiptNumber && (
                <Text style={y.footerRef}>
                  {"Ref: "}
                  {payment.receiptNumber}
                </Text>
              )}
            </View>
          </View>
          <View style={y.footerBottomBar} />
        </View>
      </Page>
    </Document>
  );
}

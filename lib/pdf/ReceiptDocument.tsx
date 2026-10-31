import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { type Company, formatTrn } from "@/lib/company";
import { BRAND, DocFooter, Letterhead, PAGE_PADDING, formatAed, formatMoney, longDate, shortDate } from "@/lib/pdf/brand";
import type { ReceiptData } from "@/lib/pdf/receipt-data";

/*
 * Payment receipt laid out like a real one: letterhead, receipt number and date, who paid,
 * what for (property, unit, period), net / VAT / total, amount in words, how and when it
 * was paid, a PAID stamp, signature and stamp boxes, and a QR code with the receipt details.
 */

const s = StyleSheet.create({
  page: { fontFamily: "Helvetica", fontSize: 9.5, color: BRAND.ink, backgroundColor: "#ffffff", ...PAGE_PADDING },
  titleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 },
  title: { fontSize: 22, fontFamily: "Helvetica-Bold", letterSpacing: 1.5, color: BRAND.ink },
  subtitle: { fontSize: 9, color: BRAND.muted, marginTop: 3 },
  meta: { borderWidth: 1, borderColor: BRAND.border, borderRadius: 6, width: 236 },
  metaRow: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: BRAND.border },
  metaRowLast: { flexDirection: "row" },
  metaLabel: { width: 82, fontSize: 7.5, fontFamily: "Helvetica-Bold", color: BRAND.muted, paddingVertical: 6, paddingHorizontal: 8, backgroundColor: BRAND.panel, letterSpacing: 0.4 },
  metaValue: { width: 154, fontSize: 9, fontFamily: "Helvetica-Bold", paddingVertical: 6, paddingHorizontal: 8, textAlign: "right" },
  paidPill: { alignSelf: "flex-end", backgroundColor: BRAND.greenSoft, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  paidPillText: { fontSize: 8, fontFamily: "Helvetica-Bold", color: BRAND.green, letterSpacing: 1 },
  parties: { flexDirection: "row", gap: 12, marginBottom: 16 },
  party: { flex: 1, borderWidth: 1, borderColor: BRAND.border, borderRadius: 6, padding: 11, borderTopWidth: 3, borderTopColor: BRAND.orange },
  partyLabel: { fontSize: 7.5, fontFamily: "Helvetica-Bold", color: BRAND.orangeDark, letterSpacing: 1, marginBottom: 6 },
  partyName: { fontSize: 11, fontFamily: "Helvetica-Bold", marginBottom: 3 },
  partyLine: { fontSize: 8.5, color: BRAND.text, marginBottom: 2, lineHeight: 1.35 },
  table: { borderWidth: 1, borderColor: BRAND.border, borderRadius: 6, overflow: "hidden" },
  thead: { flexDirection: "row", backgroundColor: BRAND.ink },
  th: { fontSize: 7.5, fontFamily: "Helvetica-Bold", color: "#ffffff", paddingVertical: 7, paddingHorizontal: 10, letterSpacing: 0.6 },
  tr: { flexDirection: "row", borderTopWidth: 1, borderTopColor: BRAND.border },
  td: { fontSize: 9.5, paddingVertical: 10, paddingHorizontal: 10, color: BRAND.ink },
  tdSub: { fontSize: 8, color: BRAND.muted, marginTop: 2 },
  cNo: { width: 30 },
  cDesc: { flex: 1 },
  cPeriod: { width: 150 },
  cAmount: { width: 100, textAlign: "right" },
  summary: { flexDirection: "row", marginTop: 12, gap: 14, alignItems: "flex-start" },
  words: { flex: 1, backgroundColor: BRAND.orangeSoft, borderRadius: 6, padding: 11, borderLeftWidth: 3, borderLeftColor: BRAND.orange },
  wordsLabel: { fontSize: 7.5, fontFamily: "Helvetica-Bold", color: BRAND.orangeDark, letterSpacing: 0.8, marginBottom: 4 },
  wordsText: { fontSize: 9.5, fontFamily: "Helvetica-Oblique", color: BRAND.ink, lineHeight: 1.4 },
  totals: { width: 230 },
  totalRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4, paddingHorizontal: 4 },
  totalLabel: { fontSize: 9, color: BRAND.muted },
  totalValue: { fontSize: 9.5, fontFamily: "Helvetica-Bold" },
  grand: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: BRAND.ink, borderRadius: 5, paddingVertical: 9, paddingHorizontal: 10, marginTop: 4, borderLeftWidth: 4, borderLeftColor: BRAND.orange },
  grandLabel: { fontSize: 8.5, fontFamily: "Helvetica-Bold", color: "#ffffff", letterSpacing: 0.8 },
  grandValue: { fontSize: 13, fontFamily: "Helvetica-Bold", color: "#ffffff" },
  details: { flexDirection: "row", borderWidth: 1, borderColor: BRAND.border, borderRadius: 6, marginTop: 16 },
  detailCell: { flex: 1, paddingVertical: 8, paddingHorizontal: 10, borderRightWidth: 1, borderRightColor: BRAND.border },
  detailCellLast: { flex: 1, paddingVertical: 8, paddingHorizontal: 10 },
  detailLabel: { fontSize: 7, fontFamily: "Helvetica-Bold", color: BRAND.muted, letterSpacing: 0.6, marginBottom: 3 },
  detailValue: { fontSize: 9, fontFamily: "Helvetica-Bold" },
  notes: { marginTop: 12, borderWidth: 1, borderColor: BRAND.border, borderRadius: 6, padding: 10 },
  bottom: { flexDirection: "row", marginTop: 20, alignItems: "flex-end", gap: 18 },
  qrBox: { alignItems: "center", width: 86 },
  qr: { width: 74, height: 74 },
  qrCaption: { fontSize: 6.5, color: BRAND.muted, marginTop: 4, textAlign: "center" },
  sign: { flex: 1 },
  signLine: { borderBottomWidth: 1, borderBottomColor: BRAND.ink, height: 40, marginBottom: 4 },
  signLabel: { fontSize: 8, color: BRAND.muted },
  signName: { fontSize: 8.5, fontFamily: "Helvetica-Bold", marginTop: 1 },
  stampCircle: { width: 92, height: 92, borderRadius: 46, borderWidth: 1, borderColor: "#C9CDD2", borderStyle: "dashed", alignItems: "center", justifyContent: "center" },
  stampText: { fontSize: 7, color: BRAND.muted, textAlign: "center" },
  paidStamp: { position: "absolute", left: 120, top: -2, borderWidth: 2.5, borderColor: BRAND.green, borderRadius: 6, paddingHorizontal: 12, paddingVertical: 4, transform: "rotate(-9deg)", opacity: 0.8 },
  paidStampText: { fontSize: 19, fontFamily: "Helvetica-Bold", color: BRAND.green, letterSpacing: 3, textAlign: "center" },
  paidStampSub: { fontSize: 6.5, fontFamily: "Helvetica-Bold", color: BRAND.green, textAlign: "center", letterSpacing: 1 },
  footnote: { fontSize: 7.5, color: BRAND.muted, marginTop: 12, textAlign: "center" },
});

export function ReceiptDocument({ payment, company }: { payment: ReceiptData; company: Company }) {
  const tenant = payment.lease.tenant;
  const tenantName = tenant.companyName || `${tenant.firstName} ${tenant.lastName}`;
  const unit = payment.lease.unit;
  const property = unit.property;
  const hasVat = payment.vatAmount > 0 && Boolean(company.trn);
  const ratePct = `${Math.round(payment.vatRate * 1000) / 10}%`;
  const rentLabel =
    payment.periodMonths === 1 ? "Monthly rent" : payment.periodMonths === 12 ? "Annual rent" : `Rent — ${payment.periodMonths} months`;
  // Street, city and emirate without repeats ("Dubai, Dubai").
  const address = [property.street, property.city, property.emirate]
    .filter((part, index, parts) => part && parts.findIndex((other) => other?.toLowerCase() === part.toLowerCase()) === index)
    .join(", ");
  return (
    <Document title={`Receipt ${payment.receiptNumber ?? ""} — ${tenantName}`} author={company.legalName} creator={company.legalName}>
      <Page size="A4" style={s.page}>
        <Letterhead company={company} />

        <View style={s.titleRow}>
          <View>
            <Text style={s.title}>PAYMENT RECEIPT</Text>
            <Text style={s.subtitle}>Official receipt for rent received</Text>
          </View>
          <View style={s.meta}>
            <View style={s.metaRow}>
              <Text style={s.metaLabel}>RECEIPT NO.</Text>
              <Text style={s.metaValue}>{payment.receiptNumber ?? "—"}</Text>
            </View>
            <View style={s.metaRow}>
              <Text style={s.metaLabel}>DATE</Text>
              <Text style={s.metaValue}>{longDate(payment.receiptGeneratedAt ?? payment.paidDate)}</Text>
            </View>
            <View style={hasVat ? s.metaRow : s.metaRowLast}>
              <Text style={s.metaLabel}>STATUS</Text>
              <View style={[s.metaValue, { alignItems: "flex-end" }]}>
                <View style={s.paidPill}>
                  <Text style={s.paidPillText}>PAID IN FULL</Text>
                </View>
              </View>
            </View>
            {hasVat && (
              <View style={s.metaRowLast}>
                <Text style={s.metaLabel}>SUPPLIER TRN</Text>
                <Text style={s.metaValue}>{formatTrn(company.trn)}</Text>
              </View>
            )}
          </View>
        </View>

        <View style={s.parties}>
          <View style={s.party}>
            <Text style={s.partyLabel}>RECEIVED FROM</Text>
            <Text style={s.partyName}>{tenantName}</Text>
            {tenant.companyName ? (
              <Text style={s.partyLine}>
                Attn: {tenant.firstName} {tenant.lastName}
              </Text>
            ) : null}
            {tenant.phone ? <Text style={s.partyLine}>Tel {tenant.phone}</Text> : null}
            {tenant.email ? <Text style={s.partyLine}>{tenant.email}</Text> : null}
            {tenant.trn ? <Text style={[s.partyLine, { fontFamily: "Helvetica-Bold" }]}>TRN {formatTrn(tenant.trn)}</Text> : null}
          </View>
          <View style={s.party}>
            <Text style={s.partyLabel}>PROPERTY</Text>
            <Text style={s.partyName}>{property.name}</Text>
            <Text style={s.partyLine}>
              Unit {unit.unitNumber}
              {unit.floor != null ? `, Floor ${unit.floor}` : ""}
            </Text>
            <Text style={s.partyLine}>{address}, United Arab Emirates</Text>
          </View>
        </View>

        <View style={s.table}>
          <View style={s.thead}>
            <Text style={[s.th, s.cNo]}>#</Text>
            <Text style={[s.th, s.cDesc]}>DESCRIPTION</Text>
            <Text style={[s.th, s.cPeriod]}>PERIOD</Text>
            <Text style={[s.th, s.cAmount]}>AMOUNT (AED)</Text>
          </View>
          <View style={s.tr}>
            <Text style={[s.td, s.cNo, { color: BRAND.muted }]}>1</Text>
            <View style={[s.td, s.cDesc]}>
              <Text style={{ fontFamily: "Helvetica-Bold" }}>{rentLabel}</Text>
              <Text style={s.tdSub}>
                {property.name} · Unit {unit.unitNumber}
              </Text>
            </View>
            <Text style={[s.td, s.cPeriod]}>
              {shortDate(payment.periodFrom)} – {shortDate(payment.periodTo)}
            </Text>
            <Text style={[s.td, s.cAmount, { fontFamily: "Helvetica-Bold" }]}>
              {formatMoney(hasVat ? payment.netAmount : payment.amount)}
            </Text>
          </View>
        </View>

        <View style={s.summary}>
          <View style={s.words}>
            <Text style={s.wordsLabel}>AMOUNT IN WORDS</Text>
            <Text style={s.wordsText}>UAE {payment.amountInWords}</Text>
          </View>
          <View style={s.totals}>
            {hasVat && (
              <>
                <View style={s.totalRow}>
                  <Text style={s.totalLabel}>Amount excl. VAT</Text>
                  <Text style={s.totalValue}>{formatAed(payment.netAmount)}</Text>
                </View>
                <View style={s.totalRow}>
                  <Text style={s.totalLabel}>VAT {ratePct}</Text>
                  <Text style={s.totalValue}>{formatAed(payment.vatAmount)}</Text>
                </View>
              </>
            )}
            <View style={s.grand}>
              <Text style={s.grandLabel}>TOTAL RECEIVED</Text>
              <Text style={s.grandValue}>{formatAed(payment.amount)}</Text>
            </View>
          </View>
        </View>

        <View style={s.details}>
          <View style={s.detailCell}>
            <Text style={s.detailLabel}>PAYMENT METHOD</Text>
            <Text style={s.detailValue}>{payment.methodLabel ?? "—"}</Text>
          </View>
          <View style={s.detailCell}>
            <Text style={s.detailLabel}>DATE RECEIVED</Text>
            <Text style={s.detailValue}>{shortDate(payment.paidDate)}</Text>
          </View>
          <View style={s.detailCell}>
            <Text style={s.detailLabel}>BILL DUE DATE</Text>
            <Text style={s.detailValue}>{shortDate(payment.dueDate)}</Text>
          </View>
          <View style={s.detailCellLast}>
            <Text style={s.detailLabel}>{payment.taxInvoiceNumber ? "TAX INVOICE" : "BALANCE DUE"}</Text>
            <Text style={s.detailValue}>{payment.taxInvoiceNumber ?? "AED 0.00"}</Text>
          </View>
        </View>

        {payment.notes ? (
          <View style={s.notes}>
            <Text style={s.detailLabel}>NOTES</Text>
            <Text style={{ fontSize: 9, color: BRAND.text, lineHeight: 1.4 }}>{payment.notes}</Text>
          </View>
        ) : null}

        <View style={s.bottom} wrap={false}>
          {payment.qrDataUrl ? (
            <View style={s.qrBox}>
              <Image src={payment.qrDataUrl} style={s.qr} />
              <Text style={s.qrCaption}>Scan for receipt details</Text>
            </View>
          ) : null}
          <View style={s.sign}>
            <View style={s.paidStamp}>
              <Text style={s.paidStampText}>PAID</Text>
              <Text style={s.paidStampSub}>{shortDate(payment.paidDate).toUpperCase()}</Text>
            </View>
            <View style={s.signLine} />
            <Text style={s.signLabel}>Received by / Authorised signatory</Text>
            <Text style={s.signName}>{company.legalName}</Text>
          </View>
          <View style={s.stampCircle}>
            <Text style={s.stampText}>Company{"\n"}stamp</Text>
          </View>
        </View>

        <Text style={s.footnote}>
          This is a computer-generated receipt and is valid without a signature. Please keep it for your records.
        </Text>

        <DocFooter company={company} reference={payment.receiptNumber} />
      </Page>
    </Document>
  );
}

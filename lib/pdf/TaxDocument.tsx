import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import path from "path";
import { type Company, companyFooter, formatTrn } from "@/lib/company";

/*
 * Tax invoice / tax credit note (UAE VAT Executive Regulation, Art. 59 and 60):
 * title, supplier name/address/TRN, recipient name/address (+ TRN if registered),
 * sequential number, issue date, date of supply, description, net, rate, VAT and
 * total in AED. A credit note also names the invoice it corrects and why.
 */

const LOGO_PATH = path.join(process.cwd(), "public", "logo.png");
const BLUE = "#2563eb";
const BLUE_DARK = "#1e40af";
const RED = "#b91c1c";
const TEXT_DARK = "#111827";
const TEXT = "#374151";
const TEXT_MUTED = "#6b7280";
const BORDER = "#e5e7eb";

const styles = StyleSheet.create({
  page: { fontFamily: "Helvetica", fontSize: 9.5, color: TEXT_DARK, backgroundColor: "#ffffff", paddingBottom: 90 },
  topBar: { height: 6 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 40,
    paddingTop: 18,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  logo: { width: 130, height: 90, objectFit: "contain" },
  headerRight: { alignItems: "flex-end" },
  title: { fontSize: 20, fontFamily: "Helvetica-Bold", letterSpacing: 1 },
  metaRow: { flexDirection: "row", marginTop: 4 },
  metaLabel: { fontSize: 8, color: TEXT_MUTED, fontFamily: "Helvetica-Bold", width: 92, textAlign: "right", marginRight: 8 },
  metaValue: { fontSize: 9, fontFamily: "Helvetica-Bold", minWidth: 110, textAlign: "right" },
  body: { paddingHorizontal: 40, paddingTop: 18 },
  parties: { flexDirection: "row", gap: 14, marginBottom: 16 },
  party: { flex: 1, borderWidth: 1, borderColor: BORDER, borderRadius: 6, padding: 12, backgroundColor: "#f9fafb" },
  partyTitle: { fontSize: 7.5, fontFamily: "Helvetica-Bold", color: BLUE, letterSpacing: 0.8, marginBottom: 6 },
  partyName: { fontSize: 10, fontFamily: "Helvetica-Bold", marginBottom: 3 },
  partyLine: { fontSize: 8.5, color: TEXT, marginBottom: 2, lineHeight: 1.35 },
  partyTrn: { fontSize: 8.5, fontFamily: "Helvetica-Bold", marginTop: 3 },
  table: { borderWidth: 1, borderColor: BORDER, borderRadius: 6, marginBottom: 14 },
  tableHead: { flexDirection: "row", backgroundColor: "#eff6ff", borderBottomWidth: 1, borderBottomColor: BORDER },
  th: { fontSize: 7.5, fontFamily: "Helvetica-Bold", color: BLUE_DARK, paddingVertical: 6, paddingHorizontal: 8 },
  tr: { flexDirection: "row" },
  td: { fontSize: 9, paddingVertical: 8, paddingHorizontal: 8, color: TEXT },
  colDesc: { flex: 1 },
  colNum: { width: 78, textAlign: "right" },
  colRate: { width: 46, textAlign: "right" },
  totals: { alignSelf: "flex-end", width: 250, marginBottom: 16 },
  totalRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 },
  totalLabel: { fontSize: 9, color: TEXT_MUTED },
  totalValue: { fontSize: 9, fontFamily: "Helvetica-Bold" },
  grandRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 7, paddingHorizontal: 10, borderRadius: 4, marginTop: 4 },
  grandLabel: { fontSize: 10, fontFamily: "Helvetica-Bold", color: "#ffffff" },
  grandValue: { fontSize: 11, fontFamily: "Helvetica-Bold", color: "#ffffff" },
  note: { borderWidth: 1, borderColor: BORDER, borderRadius: 6, padding: 10, marginBottom: 10 },
  noteTitle: { fontSize: 7.5, fontFamily: "Helvetica-Bold", color: TEXT_MUTED, letterSpacing: 0.8, marginBottom: 4 },
  noteText: { fontSize: 8.5, color: TEXT, lineHeight: 1.45 },
  stamp: { alignSelf: "flex-start", backgroundColor: "#16a34a", borderRadius: 4, paddingHorizontal: 10, paddingVertical: 3, marginBottom: 10 },
  stampText: { color: "#ffffff", fontSize: 9, fontFamily: "Helvetica-Bold", letterSpacing: 1.5 },
  footer: { position: "absolute", bottom: 0, left: 0, right: 0 },
  footerContent: {
    marginHorizontal: 40,
    borderTopWidth: 1,
    borderTopColor: BORDER,
    paddingVertical: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  footerName: { fontSize: 8, fontFamily: "Helvetica-Bold", color: BLUE, marginBottom: 2 },
  footerLine: { fontSize: 7.5, color: TEXT_MUTED, marginBottom: 1 },
  footerRight: { alignItems: "flex-end", justifyContent: "center" },
  footerBar: { height: 4 },
});

export interface TaxDocumentData {
  kind: "INVOICE" | "CREDIT_NOTE";
  number: string;
  issuedAt: string;
  supplyDate?: string | null;
  recipient: { name: string; address?: string | null; trn?: string | null };
  supplier: { name: string; address: string; trn: string };
  line: { description: string; periodFrom?: string | null; periodTo?: string | null; net: number; rate: number; vat: number; total: number };
  treatment: "STANDARD" | "ZERO_RATED" | "EXEMPT";
  /** Credit note: the invoice it corrects. */
  original?: { number: string; issuedAt: string; total: number };
  reason?: string | null;
  /** Invoice: already paid in full (receipt reference). */
  paid?: { receiptNumber: string | null; paidDate: string | null } | null;
  creditedSoFar?: number;
}

function aed(amount: number) {
  return `AED ${amount.toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function longDate(iso: string | null | undefined) {
  return iso
    ? new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Dubai" })
    : "—";
}

export function TaxDocument({ data, company }: { data: TaxDocumentData; company: Company }) {
  const isCredit = data.kind === "CREDIT_NOTE";
  const accent = isCredit ? RED : BLUE;
  const footer = companyFooter(company);
  const sign = isCredit ? -1 : 1;
  const ratePct = `${Math.round(data.line.rate * 1000) / 10}%`;
  const period =
    data.line.periodFrom && data.line.periodTo ? `Period: ${longDate(data.line.periodFrom)} – ${longDate(data.line.periodTo)}` : null;
  return (
    <Document title={`${isCredit ? "Tax Credit Note" : "Tax Invoice"} ${data.number}`} author={company.legalName}>
      <Page size="A4" style={styles.page}>
        <View style={[styles.topBar, { backgroundColor: accent }]} />
        <View style={styles.header}>
          <Image src={LOGO_PATH} style={styles.logo} />
          <View style={styles.headerRight}>
            <Text style={[styles.title, { color: accent }]}>{isCredit ? "TAX CREDIT NOTE" : "TAX INVOICE"}</Text>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>{isCredit ? "CREDIT NOTE NO." : "INVOICE NO."}</Text>
              <Text style={styles.metaValue}>{data.number}</Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>DATE OF ISSUE</Text>
              <Text style={styles.metaValue}>{longDate(data.issuedAt)}</Text>
            </View>
            {!isCredit && (
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>DATE OF SUPPLY</Text>
                <Text style={styles.metaValue}>{longDate(data.supplyDate)}</Text>
              </View>
            )}
            {isCredit && data.original && (
              <>
                <View style={styles.metaRow}>
                  <Text style={styles.metaLabel}>ORIGINAL INVOICE</Text>
                  <Text style={styles.metaValue}>{data.original.number}</Text>
                </View>
                <View style={styles.metaRow}>
                  <Text style={styles.metaLabel}>INVOICE DATE</Text>
                  <Text style={styles.metaValue}>{longDate(data.original.issuedAt)}</Text>
                </View>
              </>
            )}
          </View>
        </View>
        <View style={styles.body}>
          <View style={styles.parties}>
            <View style={styles.party}>
              <Text style={styles.partyTitle}>SUPPLIER</Text>
              <Text style={styles.partyName}>{data.supplier.name}</Text>
              <Text style={styles.partyLine}>{data.supplier.address}</Text>
              <Text style={styles.partyTrn}>TRN: {formatTrn(data.supplier.trn)}</Text>
            </View>
            <View style={styles.party}>
              <Text style={styles.partyTitle}>{isCredit ? "CREDITED TO" : "BILL TO"}</Text>
              <Text style={styles.partyName}>{data.recipient.name}</Text>
              {data.recipient.address ? <Text style={styles.partyLine}>{data.recipient.address}</Text> : null}
              {data.recipient.trn ? <Text style={styles.partyTrn}>TRN: {formatTrn(data.recipient.trn)}</Text> : null}
            </View>
          </View>
          {!isCredit && data.paid && (
            <View style={styles.stamp}>
              <Text style={styles.stampText}>PAID{data.paid.receiptNumber ? ` · ${data.paid.receiptNumber}` : ""}</Text>
            </View>
          )}
          <View style={styles.table}>
            <View style={styles.tableHead}>
              <Text style={[styles.th, styles.colDesc]}>DESCRIPTION</Text>
              <Text style={[styles.th, styles.colNum]}>AMOUNT (AED)</Text>
              <Text style={[styles.th, styles.colRate]}>VAT %</Text>
              <Text style={[styles.th, styles.colNum]}>VAT (AED)</Text>
              <Text style={[styles.th, styles.colNum]}>TOTAL (AED)</Text>
            </View>
            <View style={styles.tr}>
              <View style={[styles.td, styles.colDesc]}>
                <Text>{data.line.description}</Text>
                {period ? <Text style={{ fontSize: 8, color: TEXT_MUTED, marginTop: 2 }}>{period}</Text> : null}
                {data.treatment === "ZERO_RATED" ? (
                  <Text style={{ fontSize: 8, color: TEXT_MUTED, marginTop: 2 }}>Zero-rated supply</Text>
                ) : null}
              </View>
              <Text style={[styles.td, styles.colNum]}>{(sign * data.line.net).toFixed(2)}</Text>
              <Text style={[styles.td, styles.colRate]}>{ratePct}</Text>
              <Text style={[styles.td, styles.colNum]}>{(sign * data.line.vat).toFixed(2)}</Text>
              <Text style={[styles.td, styles.colNum]}>{(sign * data.line.total).toFixed(2)}</Text>
            </View>
          </View>
          <View style={styles.totals}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>{isCredit ? "Amount credited (excl. VAT)" : "Total excluding VAT"}</Text>
              <Text style={styles.totalValue}>{aed(sign * data.line.net)}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>VAT {ratePct}</Text>
              <Text style={styles.totalValue}>{aed(sign * data.line.vat)}</Text>
            </View>
            <View style={[styles.grandRow, { backgroundColor: accent }]}>
              <Text style={styles.grandLabel}>{isCredit ? "Total credited" : "Total payable"}</Text>
              <Text style={styles.grandValue}>{aed(sign * data.line.total)}</Text>
            </View>
          </View>
          {isCredit && data.reason ? (
            <View style={styles.note}>
              <Text style={styles.noteTitle}>REASON FOR CREDIT</Text>
              <Text style={styles.noteText}>{data.reason}</Text>
            </View>
          ) : null}
          {!isCredit && data.creditedSoFar ? (
            <View style={styles.note}>
              <Text style={styles.noteTitle}>CREDIT NOTES</Text>
              <Text style={styles.noteText}>
                {`${aed(data.creditedSoFar)} of this invoice has been credited by tax credit note(s); the amount due is reduced accordingly.`}
              </Text>
            </View>
          ) : null}
          <View style={styles.note}>
            <Text style={styles.noteText}>All amounts are in UAE Dirhams (AED).</Text>
          </View>
        </View>
        <View style={styles.footer} fixed={true}>
          <View style={styles.footerContent}>
            <View>
              <Text style={styles.footerName}>{footer.name}</Text>
              <Text style={styles.footerLine}>{footer.address}</Text>
              <Text style={styles.footerLine}>{footer.contactLine}</Text>
              <Text style={styles.footerLine}>{footer.website}</Text>
            </View>
            <View style={styles.footerRight}>
              <Text style={styles.footerLine}>TRN {formatTrn(data.supplier.trn)}</Text>
              <Text style={[styles.footerLine, { color: accent, fontFamily: "Helvetica-Bold" }]}>{data.number}</Text>
            </View>
          </View>
          <View style={[styles.footerBar, { backgroundColor: accent }]} />
        </View>
      </Page>
    </Document>
  );
}

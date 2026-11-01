import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { Company } from "@/lib/company";
import { type ContractContent, type ContractRow, dayToDate } from "@/lib/contracts/content";
import { BRAND, DocFooter, Letterhead, PAGE_PADDING, Watermark, formatMoney, longDate } from "@/lib/pdf/brand";

/*
 * Annual tenancy contract on the company letterhead: parties, premises, term and rent,
 * the payment schedule, numbered terms and conditions, and signature blocks. It draws
 * ContractContent (lib/contracts/content.ts): built from the lease, or as edited on the
 * Contracts page.
 */

const s = StyleSheet.create({
  page: { fontFamily: "Helvetica", fontSize: 9.5, color: BRAND.ink, backgroundColor: "#ffffff", ...PAGE_PADDING },
  titleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 6 },
  title: { fontSize: 21, fontFamily: "Helvetica-Bold", letterSpacing: 1.6 },
  subtitle: { fontSize: 9, color: BRAND.muted, marginTop: 3 },
  ref: { alignItems: "flex-end" },
  refLabel: { fontSize: 7, fontFamily: "Helvetica-Bold", color: BRAND.muted, letterSpacing: 0.8 },
  refValue: { fontSize: 10, fontFamily: "Helvetica-Bold", marginBottom: 4 },
  intro: { fontSize: 9, color: BRAND.text, lineHeight: 1.5, marginTop: 8, marginBottom: 12 },
  section: { marginTop: 14 },
  sectionHead: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  sectionNo: { width: 18, height: 18, borderRadius: 9, backgroundColor: BRAND.orange, color: "#ffffff", fontSize: 8.5, fontFamily: "Helvetica-Bold", textAlign: "center", paddingTop: 4.5, marginRight: 8 },
  sectionTitle: { fontSize: 10.5, fontFamily: "Helvetica-Bold", letterSpacing: 1, color: BRAND.ink },
  sectionRule: { flex: 1, height: 0.8, backgroundColor: BRAND.orangeLine, marginLeft: 10 },
  parties: { flexDirection: "row", gap: 12 },
  party: { flex: 1, borderWidth: 1, borderColor: BRAND.border, borderRadius: 6, overflow: "hidden" },
  partyHead: { backgroundColor: BRAND.ink, paddingVertical: 6, paddingHorizontal: 10 },
  partyHeadText: { color: "#ffffff", fontSize: 8, fontFamily: "Helvetica-Bold", letterSpacing: 1 },
  kv: { flexDirection: "row", borderTopWidth: 1, borderTopColor: BRAND.border },
  kvFirst: { flexDirection: "row" },
  k: { width: 84, fontSize: 7.5, color: BRAND.muted, fontFamily: "Helvetica-Bold", paddingVertical: 5.5, paddingHorizontal: 10, backgroundColor: BRAND.panel },
  v: { flex: 1, fontSize: 9, paddingVertical: 5.5, paddingHorizontal: 10 },
  grid: { flexDirection: "row", flexWrap: "wrap", borderWidth: 1, borderColor: BRAND.border, borderRadius: 6 },
  cell: { width: "33.333%", paddingVertical: 7, paddingHorizontal: 10, borderBottomWidth: 1, borderBottomColor: BRAND.border },
  cellLabel: { fontSize: 7, fontFamily: "Helvetica-Bold", color: BRAND.muted, letterSpacing: 0.6, marginBottom: 2 },
  cellValue: { fontSize: 9.5, fontFamily: "Helvetica-Bold" },
  figures: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  figure: { flex: 1, minWidth: 100, borderRadius: 6, paddingVertical: 9, paddingHorizontal: 10, backgroundColor: BRAND.panel, borderWidth: 1, borderColor: BRAND.border },
  figureAccent: { flex: 1.3, minWidth: 120, borderRadius: 6, paddingVertical: 9, paddingHorizontal: 10, backgroundColor: BRAND.ink, borderLeftWidth: 4, borderLeftColor: BRAND.orange },
  figureLabel: { fontSize: 7, fontFamily: "Helvetica-Bold", color: BRAND.muted, letterSpacing: 0.6, marginBottom: 3 },
  figureValue: { fontSize: 11, fontFamily: "Helvetica-Bold" },
  words: { fontSize: 8.5, fontFamily: "Helvetica-Oblique", color: BRAND.text, marginTop: 6 },
  table: { borderWidth: 1, borderColor: BRAND.border, borderRadius: 6, overflow: "hidden" },
  thead: { flexDirection: "row", backgroundColor: BRAND.ink },
  th: { fontSize: 7.5, fontFamily: "Helvetica-Bold", color: "#ffffff", paddingVertical: 6, paddingHorizontal: 8, letterSpacing: 0.5 },
  tr: { flexDirection: "row", borderTopWidth: 1, borderTopColor: BRAND.border },
  trAlt: { flexDirection: "row", borderTopWidth: 1, borderTopColor: BRAND.border, backgroundColor: "#FBFBFA" },
  td: { fontSize: 9, paddingVertical: 5.5, paddingHorizontal: 8 },
  tfoot: { flexDirection: "row", borderTopWidth: 1.5, borderTopColor: BRAND.ink, backgroundColor: BRAND.orangeSoft },
  cNo: { width: 30 },
  cDate: { flex: 1 },
  cNum: { width: 92, textAlign: "right" },
  clause: { flexDirection: "row", marginBottom: 7 },
  clauseNo: { width: 26, fontSize: 9, fontFamily: "Helvetica-Bold", color: BRAND.orangeDark },
  clauseBody: { flex: 1 },
  clauseTitle: { fontSize: 9.5, fontFamily: "Helvetica-Bold", marginBottom: 2 },
  clauseText: { fontSize: 9, color: BRAND.text, lineHeight: 1.5, textAlign: "justify" },
  sigs: { flexDirection: "row", gap: 12, marginTop: 6 },
  sig: { flex: 1, borderWidth: 1, borderColor: BRAND.border, borderRadius: 6, padding: 10 },
  sigRole: { fontSize: 7.5, fontFamily: "Helvetica-Bold", color: BRAND.orangeDark, letterSpacing: 0.8 },
  sigName: { fontSize: 9.5, fontFamily: "Helvetica-Bold", marginTop: 3, minHeight: 24 },
  sigLine: { borderBottomWidth: 1, borderBottomColor: BRAND.ink, height: 34, marginBottom: 3 },
  sigCaption: { fontSize: 7.5, color: BRAND.muted, marginBottom: 8 },
});

function SectionHead({ no, title }: { no: number; title: string }) {
  return (
    <View style={s.sectionHead} minPresenceAhead={60}>
      <Text style={s.sectionNo}>{no}</Text>
      <Text style={s.sectionTitle}>{title.toUpperCase()}</Text>
      <View style={s.sectionRule} />
    </View>
  );
}

function KeyValues({ rows }: { rows: ContractRow[] }) {
  const shown = rows.filter((row) => row.value.trim());
  return (
    <>
      {shown.map((row, index) => (
        <View key={`${row.label}-${index}`} style={index === 0 ? s.kvFirst : s.kv}>
          <Text style={s.k}>{row.label}</Text>
          <Text style={s.v}>{row.value}</Text>
        </View>
      ))}
    </>
  );
}

const isAddress = (label: string) => /address/i.test(label);

export function ContractDocument({ content, company }: { content: ContractContent; company: Company }) {
  const scheduleTotals = content.schedule.reduce(
    (sum, row) => ({ rent: sum.rent + row.rent, vat: sum.vat + row.vat }),
    { rent: 0, vat: 0 },
  );
  let sectionNo = 0;
  const next = () => ++sectionNo;
  const premisesCells = content.details.filter((row) => !isAddress(row.label));
  const addressRows = content.details.filter((row) => isAddress(row.label));
  const partyBName = content.partyB.rows.find((row) => /name/i.test(row.label))?.value;

  return (
    <Document title={`${content.title} ${content.contractRef} — ${partyBName ?? ""}`} author={company.legalName} creator={company.legalName}>
      <Page size="A4" style={s.page}>
        <Watermark />
        <Letterhead company={company} />

        <View style={s.titleRow}>
          <View>
            <Text style={s.title}>{content.title}</Text>
            {content.subtitle ? <Text style={s.subtitle}>{content.subtitle}</Text> : null}
          </View>
          <View style={s.ref}>
            <Text style={s.refLabel}>CONTRACT NO.</Text>
            <Text style={s.refValue}>{content.contractRef}</Text>
            <Text style={s.refLabel}>DATE</Text>
            <Text style={[s.refValue, { marginBottom: 0 }]}>{longDate(dayToDate(content.contractDate))}</Text>
          </View>
        </View>
        {content.intro ? <Text style={s.intro}>{content.intro}</Text> : null}

        <SectionHead no={next()} title="Parties" />
        <View style={s.parties} wrap={false}>
          {[content.partyA, content.partyB].map((party, index) => (
            <View key={index} style={s.party}>
              <View style={s.partyHead}>
                <Text style={s.partyHeadText}>{party.heading}</Text>
              </View>
              <KeyValues rows={party.rows} />
            </View>
          ))}
        </View>

        {content.details.length > 0 && (
          <View style={s.section} wrap={false}>
            <SectionHead no={next()} title="Premises" />
            <View style={s.grid}>
              {premisesCells.map((row, index) => (
                <View key={`${row.label}-${index}`} style={s.cell}>
                  <Text style={s.cellLabel}>{row.label.toUpperCase()}</Text>
                  <Text style={s.cellValue}>{row.value || "—"}</Text>
                </View>
              ))}
              {addressRows.map((row, index) => (
                <View key={`address-${index}`} style={[s.cell, { width: "100%", borderBottomWidth: 0 }]}>
                  <Text style={s.cellLabel}>{row.label.toUpperCase()}</Text>
                  <Text style={s.cellValue}>{row.value || "—"}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {(content.term.length > 0 || content.rentNote) && (
          <View style={s.section} wrap={false}>
            <SectionHead no={next()} title="Term and Rent" />
            {content.term.length > 0 && (
              <View style={s.figures}>
                {content.term.map((row, index) =>
                  index === content.term.length - 1 ? (
                    <View key={index} style={s.figureAccent}>
                      <Text style={[s.figureLabel, { color: "#C9CDD3" }]}>{row.label.toUpperCase()}</Text>
                      <Text style={[s.figureValue, { color: "#ffffff", fontSize: 12.5 }]}>{row.value}</Text>
                    </View>
                  ) : (
                    <View key={index} style={s.figure}>
                      <Text style={s.figureLabel}>{row.label.toUpperCase()}</Text>
                      <Text style={s.figureValue}>{row.value}</Text>
                    </View>
                  ),
                )}
              </View>
            )}
            {content.rentNote ? <Text style={s.words}>{content.rentNote}</Text> : null}
          </View>
        )}

        {content.schedule.length > 0 && (
          <View style={s.section}>
            <SectionHead no={next()} title="Payment Schedule" />
            <View style={s.table}>
              <View style={s.thead} fixed={true}>
                <Text style={[s.th, s.cNo]}>#</Text>
                <Text style={[s.th, s.cDate]}>DUE DATE</Text>
                <Text style={[s.th, s.cNum]}>RENT (AED)</Text>
                <Text style={[s.th, s.cNum]}>VAT (AED)</Text>
                <Text style={[s.th, s.cNum]}>TOTAL (AED)</Text>
              </View>
              {content.schedule.map((row, index) => (
                <View key={index} style={index % 2 ? s.trAlt : s.tr} wrap={false}>
                  <Text style={[s.td, s.cNo, { color: BRAND.muted }]}>{index + 1}</Text>
                  <Text style={[s.td, s.cDate]}>{longDate(dayToDate(row.dueDate))}</Text>
                  <Text style={[s.td, s.cNum]}>{formatMoney(row.rent)}</Text>
                  <Text style={[s.td, s.cNum]}>{formatMoney(row.vat)}</Text>
                  <Text style={[s.td, s.cNum, { fontFamily: "Helvetica-Bold" }]}>{formatMoney(row.rent + row.vat)}</Text>
                </View>
              ))}
              <View style={s.tfoot} wrap={false}>
                <Text style={[s.td, s.cNo]} />
                <Text style={[s.td, s.cDate, { fontFamily: "Helvetica-Bold" }]}>Total</Text>
                <Text style={[s.td, s.cNum, { fontFamily: "Helvetica-Bold" }]}>{formatMoney(scheduleTotals.rent)}</Text>
                <Text style={[s.td, s.cNum, { fontFamily: "Helvetica-Bold" }]}>{formatMoney(scheduleTotals.vat)}</Text>
                <Text style={[s.td, s.cNum, { fontFamily: "Helvetica-Bold" }]}>{formatMoney(scheduleTotals.rent + scheduleTotals.vat)}</Text>
              </View>
            </View>
          </View>
        )}

        {content.clauses.length > 0 && (
          <View style={s.section}>
            <SectionHead no={next()} title="Terms and Conditions" />
            {content.clauses.map((clause, index) => (
              <View key={index} style={s.clause} wrap={false}>
                <Text style={s.clauseNo}>{index + 1}.</Text>
                <View style={s.clauseBody}>
                  <Text style={s.clauseTitle}>{clause.title}</Text>
                  {clause.points.map((point, pointIndex) => (
                    <Text key={pointIndex} style={[s.clauseText, pointIndex > 0 ? { marginTop: 3 } : {}, point.important ? { color: BRAND.red } : {}]}>
                      {point.text}
                    </Text>
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={s.section} wrap={false}>
          <SectionHead no={next()} title="Signatures" />
          {content.signatureNote ? <Text style={[s.clauseText, { marginBottom: 4 }]}>{content.signatureNote}</Text> : null}
          <View style={s.sigs}>
            {content.signatures.map((row, index) => (
              <View key={index} style={s.sig}>
                <Text style={s.sigRole}>{row.label}</Text>
                <Text style={s.sigName}>{row.value || "Name:"}</Text>
                <View style={s.sigLine} />
                <Text style={s.sigCaption}>Signature{/landlord/i.test(row.label) ? " & stamp" : ""}</Text>
                <View style={[s.sigLine, { height: 18 }]} />
                <Text style={[s.sigCaption, { marginBottom: 0 }]}>Date</Text>
              </View>
            ))}
          </View>
        </View>

        <DocFooter company={company} reference={content.contractRef} />
      </Page>
    </Document>
  );
}

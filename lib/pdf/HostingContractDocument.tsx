import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { Company } from "@/lib/company";
import { type ContractContent, type ContractRow, dayToDate } from "@/lib/contracts/content";
import { BRAND, DocFooter, Letterhead, PAGE_PADDING, Watermark, shortDate } from "@/lib/pdf/brand";
/*
 * Monthly hosting contract on the company letterhead (the same letterhead as receipts and
 * tenancy contracts, with contact details from Account > Company & VAT). It draws
 * ContractContent (lib/contracts/content.ts): the company's own clause wording, or the
 * contract as edited on the Contracts page; clauses are numbered in order.
 */
const RED = BRAND.red;
const styles = StyleSheet.create({
  page: { fontFamily: "Helvetica", fontSize: 9, color: BRAND.ink, backgroundColor: "#ffffff", ...PAGE_PADDING },
  titleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 12 },
  title: { fontSize: 19, fontFamily: "Helvetica-Bold", letterSpacing: 1.5 },
  subtitle: { fontSize: 8.5, color: BRAND.muted, marginTop: 3 },
  refLabel: { fontSize: 7, fontFamily: "Helvetica-Bold", color: BRAND.muted, letterSpacing: 0.8, textAlign: "right" },
  refValue: { fontSize: 10, fontFamily: "Helvetica-Bold", textAlign: "right" },
  infoTable: { flexDirection: "row", flexWrap: "wrap", borderWidth: 1, borderColor: BRAND.border, borderRadius: 6, marginBottom: 12 },
  infoCell: { width: "33.333%", borderRightWidth: 1, borderRightColor: BRAND.border, borderBottomWidth: 1, borderBottomColor: BRAND.border, paddingVertical: 7, paddingHorizontal: 10 },
  infoLabel: { fontFamily: "Helvetica-Bold", fontSize: 7, color: BRAND.muted, letterSpacing: 0.6 },
  infoValue: { fontSize: 9.5, fontFamily: "Helvetica-Bold", marginTop: 3 },
  sectionHead: { flexDirection: "row", alignItems: "center", marginBottom: 7, marginTop: 4 },
  sectionTitle: { fontSize: 10, fontFamily: "Helvetica-Bold", letterSpacing: 1, color: BRAND.ink },
  sectionRule: { flex: 1, height: 0.8, backgroundColor: BRAND.orangeLine, marginLeft: 10 },
  sectionMark: { width: 4, height: 12, backgroundColor: BRAND.orange, marginRight: 7, borderRadius: 1 },
  partiesRow: { flexDirection: "row", gap: 12, marginBottom: 12 },
  partyCol: { flex: 1, borderWidth: 1, borderColor: BRAND.border, borderRadius: 6, overflow: "hidden" },
  partyHeader: { backgroundColor: BRAND.ink, color: "#ffffff", fontFamily: "Helvetica-Bold", fontSize: 8, letterSpacing: 1, paddingVertical: 6, paddingHorizontal: 10 },
  partyRow: { flexDirection: "row", borderTopWidth: 1, borderTopColor: BRAND.border },
  partyLabel: { width: 92, fontSize: 7.5, fontFamily: "Helvetica-Bold", color: BRAND.muted, backgroundColor: BRAND.panel, paddingVertical: 5, paddingHorizontal: 10 },
  partyValue: { flex: 1, fontSize: 9, paddingVertical: 5, paddingHorizontal: 10 },
  clauseBlock: { marginBottom: 6 },
  clauseTitle: { fontFamily: "Helvetica-Bold", fontSize: 9.5, marginBottom: 2 },
  clauseNo: { color: BRAND.orangeDark },
  bulletRow: { flexDirection: "row", paddingLeft: 14, marginBottom: 1.5, paddingRight: 4 },
  bullet: { width: 10, fontSize: 9, color: BRAND.orange },
  bulletText: { flex: 1, fontSize: 9, lineHeight: 1.4, color: BRAND.text },
  notice: { marginTop: 6, backgroundColor: "#FEF2F2", borderLeftWidth: 3, borderLeftColor: RED, borderRadius: 4, padding: 9 },
  noticeHeading: { fontFamily: "Helvetica-Bold", fontSize: 8.5, color: RED, letterSpacing: 0.8, marginBottom: 3 },
  sigSection: { marginTop: 14 },
  sigRow: { flexDirection: "row", gap: 14 },
  sigCol: { flex: 1, borderWidth: 1, borderColor: BRAND.border, borderRadius: 6, padding: 10 },
  sigPartyLabel: { fontFamily: "Helvetica-Bold", fontSize: 7.5, color: BRAND.orangeDark, letterSpacing: 0.8 },
  sigName: { fontSize: 9.5, fontFamily: "Helvetica-Bold", marginTop: 3, minHeight: 14 },
  sigLine: { borderBottomWidth: 1, borderBottomColor: BRAND.ink, height: 34, marginBottom: 3 },
  sigCaption: { fontSize: 7.5, color: BRAND.muted },
});

export function HostingContractDocument({ content, company }: { content: ContractContent; company: Company }) {
  const party = (title: string, rows: ContractRow[]) => (
    <View style={styles.partyCol}>
      <Text style={styles.partyHeader}>{title}</Text>
      {rows.map((row, index) => (
        <View key={`${row.label}-${index}`} style={styles.partyRow}>
          <Text style={styles.partyLabel}>{row.label}</Text>
          <Text style={styles.partyValue}>{row.value || "-"}</Text>
        </View>
      ))}
    </View>
  );
  const section = (title: string) => (
    <View style={styles.sectionHead} minPresenceAhead={50}>
      <View style={styles.sectionMark} />
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionRule} />
    </View>
  );
  const infoCells: ContractRow[] = [{ label: "Contract date", value: shortDate(dayToDate(content.contractDate)) }, ...content.details];
  const guestName = content.partyB.rows.find((row) => /name/i.test(row.label))?.value ?? "";
  return (
    <Document title={`${content.title} — ${guestName}`} author={company.legalName}>
      <Page size="A4" style={styles.page}>
        <Watermark />
        <Letterhead company={company} />
        <View style={styles.titleRow}>
          <View>
            <Text style={styles.title}>{content.title}</Text>
            {content.subtitle ? <Text style={styles.subtitle}>{content.subtitle}</Text> : null}
          </View>
          <View>
            <Text style={styles.refLabel}>CONTRACT NO.</Text>
            <Text style={styles.refValue}>{content.contractRef}</Text>
          </View>
        </View>
        <View style={styles.infoTable}>
          {infoCells.map((row, index) => {
            const isLastInRow = (index + 1) % 3 === 0 || index === infoCells.length - 1;
            const isLastRow = index >= Math.floor((infoCells.length - 1) / 3) * 3;
            return (
              <View
                key={`${row.label}-${index}`}
                style={[
                  styles.infoCell,
                  isLastInRow ? { borderRightWidth: 0 } : {},
                  isLastRow ? { borderBottomWidth: 0 } : {},
                ]}
              >
                <Text style={styles.infoLabel}>{row.label.toUpperCase()}</Text>
                <Text style={styles.infoValue}>{row.value || "-"}</Text>
              </View>
            );
          })}
        </View>
        {section("PARTIES TO THE AGREEMENT")}
        <View style={styles.partiesRow} wrap={false}>
          {party(content.partyA.heading, content.partyA.rows)}
          {party(content.partyB.heading, content.partyB.rows)}
        </View>
        {content.intro ? <Text style={[styles.bulletText, { marginBottom: 10 }]}>{content.intro}</Text> : null}
        {content.clauses.length > 0 && section("TERMS & CONDITIONS")}
        {content.clauses.map((clause, index) => (
          <View key={index} style={styles.clauseBlock} wrap={false}>
            <Text style={styles.clauseTitle}>
              <Text style={styles.clauseNo}>{index + 1}. </Text>
              {clause.title}
            </Text>
            {clause.points.map((point, pointIndex) => (
              <View key={pointIndex} style={styles.bulletRow}>
                <Text style={[styles.bullet, point.important ? { color: RED } : {}]}>•</Text>
                <Text style={[styles.bulletText, point.important ? { color: RED } : {}]}>{point.text}</Text>
              </View>
            ))}
          </View>
        ))}
        {content.notice.points.length > 0 && (
          <View style={styles.notice} wrap={false}>
            {content.notice.heading ? <Text style={styles.noticeHeading}>{content.notice.heading}</Text> : null}
            {content.notice.points.map((note, index) => (
              <View key={index} style={[styles.bulletRow, { paddingLeft: 0 }]}>
                <Text style={[styles.bullet, { color: RED }]}>•</Text>
                <Text style={[styles.bulletText, { color: RED }]}>{note}</Text>
              </View>
            ))}
          </View>
        )}
        <View style={styles.sigSection} wrap={false}>
          {section("SIGNATURES")}
          {content.signatureNote ? <Text style={[styles.bulletText, { marginBottom: 6 }]}>{content.signatureNote}</Text> : null}
          <View style={styles.sigRow}>
            {content.signatures.map((row, index) => (
              <View key={index} style={styles.sigCol}>
                <Text style={styles.sigPartyLabel}>{row.label}</Text>
                <Text style={styles.sigName}>{row.value}</Text>
                <View style={styles.sigLine} />
                <Text style={styles.sigCaption}>Signature & Date</Text>
              </View>
            ))}
          </View>
        </View>
        <DocFooter company={company} reference={content.contractRef} />
      </Page>
    </Document>
  );
}

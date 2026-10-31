import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { amountInWordsAED } from "@/lib/amount-in-words";
import type { Company } from "@/lib/company";
import { BRAND, DocFooter, Letterhead, PAGE_PADDING, Watermark } from "@/lib/pdf/brand";

/*
 * Monthly hosting contract on the company letterhead (the same letterhead as receipts and
 * tenancy contracts, with contact details from Account > Company & VAT). The clause wording is
 * the company's own and is kept as written; clauses are numbered in order.
 */

const RED = BRAND.red;
const styles = StyleSheet.create({
  page: { fontFamily: "Helvetica", fontSize: 9, color: BRAND.ink, backgroundColor: "#ffffff", ...PAGE_PADDING },
  titleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 12 },
  title: { fontSize: 19, fontFamily: "Helvetica-Bold", letterSpacing: 1.5 },
  subtitle: { fontSize: 8.5, color: BRAND.muted, marginTop: 3 },
  refLabel: { fontSize: 7, fontFamily: "Helvetica-Bold", color: BRAND.muted, letterSpacing: 0.8, textAlign: "right" },
  refValue: { fontSize: 10, fontFamily: "Helvetica-Bold", textAlign: "right" },
  infoTable: { flexDirection: "row", borderWidth: 1, borderColor: BRAND.border, borderRadius: 6, marginBottom: 12 },
  infoCell: { flex: 1, borderRightWidth: 1, borderRightColor: BRAND.border, paddingVertical: 7, paddingHorizontal: 10 },
  infoCellLast: { flex: 1.3, paddingVertical: 7, paddingHorizontal: 10 },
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
function formatShortDate(date) {
  return new Date(date).toLocaleDateString("en-AE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
function formatNumber(amount) {
  return new Intl.NumberFormat("en-AE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
function orDash(value) {
  return value && value.trim() ? value : "-";
}
export interface HostingContractData {
  contractRef: string;
  contractDate: Date | string;
  propertyName: string;
  unitNumber: string;
  hostingPeriodStart: Date | string;
  hostingPeriodEnd?: Date | string | null;
  rentAmount: number;
  depositAmount: number;
  host: { fullName: string; nationality?: string | null; emiratesId?: string | null };
  guest: { fullName: string; nationality?: string | null; passportOrEid?: string | null };
}

interface Clause {
  num: number;
  title: string;
  /** Bullet points; `red` ones are printed in red as warnings. */
  bullets: (data: HostingContractData) => { text: string; red?: boolean }[];
}

const CLAUSES: Clause[] = [
  {
    num: 1,
    title: "Nature of Agreement",
    bullets: () => [
      {
        text: "This agreement is a Hosting Contract only. It does not constitute a tenancy or lease agreement under Ajman Municipality or Ejari regulations.",
      },
    ],
  },
  {
    num: 2,
    title: "Hosting Fee",
    bullets: (data) => [
      {
        text: `Total hosting amount: (Monthly) AED ${formatNumber(data.rentAmount)} (In word) ${amountInWordsAED(data.rentAmount)} Payable.`,
      },
      {
        text: "The hosting fee is strictly non-refundable, if the Second Party vacates the property before the agreed end date.",
      },
    ],
  },
  {
    num: 3,
    title: "Security Deposit",
    bullets: (data) => [
      {
        text: data.depositAmount
          ? `A refundable security deposit of AED ${formatNumber(data.depositAmount)} (In word) ${amountInWordsAED(data.depositAmount)} is collected from the Second Party.`
          : "A refundable security deposit of AED - (In word) - is collected from the Second Party.",
      },
      {
        text: "The deposit will be refunded upon checkout, provided: Apartment key, No damage to the property; no missing items.",
      },
    ],
  },
  {
    num: 4,
    title: "Utilities & Usage",
    bullets: () => [
      {
        text: "The Second Party shall use utilities (water, electricity, sewage, internet) responsibly.",
      },
      {
        text: "The Second Party undertakes to return the property in the same condition as received, excluding normal wear and tear.",
      },
      {
        text: "If the property is returned unclean, AED 150 Will be deducted from the security deposit for cleaning.",
        red: true,
      },
    ],
  },
  {
    num: 6,
    title: "Payment Default & Termination",
    bullets: () => [
      {
        text: "In the event of payment delay or default, the First Party reserves the right to terminate this agreement immediately.",
      },
      { text: "Upon termination under this clause, the security deposit shall be forfeited." },
    ],
  },
  {
    num: 7,
    title: "Responsibility & Conduct",
    bullets: () => [
      {
        text: "The Second Party assumes full responsibility for the property from the commencement of this contract.",
      },
      {
        text: "Any illegal activity, disturbance, subletting, or violation of UAE law shall result in immediate termination and legal liability.",
      },
    ],
  },
  {
    num: 8,
    title: "Occupancy Restrictions",
    bullets: () => [
      {
        text: "The Second Party shall not sublet, share, or permit additional occupants without prior written approval from the First Party.",
      },
    ],
  },
  {
    num: 9,
    title: "Renewal & Early Departure",
    bullets: () => [
      {
        text: "The Second Party must notify the First Party in advance of any renewal or early departure.",
      },
      { text: "Failure to provide notice shall result in forfeiture of the security deposit." },
      {
        text: "After Monthly Rent Payment done for next Month. Contract will Auto Renewal for Next Month.",
      },
    ],
  },
];
const PAYMENT_NOTES = [
  "In case of payment delay, penalties may apply and the security deposit shall not be refunded.",
  "If payment delay and No response call or message The First Party reserves the right to FEWA, INTERNET, AC Cooling off, Smart Door Lock Password Change.",
];
export function HostingContractDocument({ data, company }: { data: HostingContractData; company: Company }) {
  const propertyLabel = `${data.propertyName} / ${data.unitNumber}`;
  const periodLabel = `${formatShortDate(data.hostingPeriodStart)} - ${data.hostingPeriodEnd ? formatShortDate(data.hostingPeriodEnd) : "Ongoing"}`;
  const party = (title: string, rows: [string, string][]) => (
    <View style={styles.partyCol}>
      <Text style={styles.partyHeader}>{title}</Text>
      {rows.map(([label, value]) => (
        <View key={label} style={styles.partyRow}>
          <Text style={styles.partyLabel}>{label}</Text>
          <Text style={styles.partyValue}>{value}</Text>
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
  return (
    <Document title={`Hosting Contract — ${data.guest.fullName}`} author={company.legalName}>
      <Page size="A4" style={styles.page}>
        <Watermark />
        <Letterhead company={company} />
        <View style={styles.titleRow}>
          <View>
            <Text style={styles.title}>HOSTING CONTRACT</Text>
            <Text style={styles.subtitle}>Monthly hosting agreement</Text>
          </View>
          <View>
            <Text style={styles.refLabel}>CONTRACT NO.</Text>
            <Text style={styles.refValue}>{data.contractRef}</Text>
          </View>
        </View>
        <View style={styles.infoTable}>
          <View style={styles.infoCell}>
            <Text style={styles.infoLabel}>CONTRACT DATE</Text>
            <Text style={styles.infoValue}>{formatShortDate(data.contractDate)}</Text>
          </View>
          <View style={styles.infoCell}>
            <Text style={styles.infoLabel}>HOSTING PERIOD</Text>
            <Text style={styles.infoValue}>{periodLabel}</Text>
          </View>
          <View style={styles.infoCellLast}>
            <Text style={styles.infoLabel}>TOWER NAME / APARTMENT NO.</Text>
            <Text style={styles.infoValue}>{propertyLabel}</Text>
          </View>
        </View>
        {section("PARTIES TO THE AGREEMENT")}
        <View style={styles.partiesRow} wrap={false}>
          {party("FIRST PARTY (HOST)", [
            ["Full Name", orDash(data.host.fullName)],
            ["Nationality", orDash(data.host.nationality)],
            ["Emirates ID", orDash(data.host.emiratesId)],
            ["Contract Number", data.contractRef],
          ])}
          {party("SECOND PARTY (GUEST)", [
            ["Full Name", orDash(data.guest.fullName)],
            ["Nationality", orDash(data.guest.nationality)],
            ["Passport No / EID", orDash(data.guest.passportOrEid)],
            ["Contract Number", data.contractRef],
          ])}
        </View>
        {section("TERMS & CONDITIONS")}
        {CLAUSES.map((clause, index) => (
          <View key={clause.title} style={styles.clauseBlock} wrap={false}>
            <Text style={styles.clauseTitle}>
              <Text style={styles.clauseNo}>{index + 1}. </Text>
              {clause.title}
            </Text>
            {clause.bullets(data).map((bullet, bulletIndex) => (
              <View key={bulletIndex} style={styles.bulletRow}>
                <Text style={[styles.bullet, bullet.red ? { color: RED } : {}]}>•</Text>
                <Text style={[styles.bulletText, bullet.red ? { color: RED } : {}]}>{bullet.text}</Text>
              </View>
            ))}
          </View>
        ))}
        <View style={styles.notice} wrap={false}>
          <Text style={styles.noticeHeading}>IMPORTANT NOTICE</Text>
          {PAYMENT_NOTES.map((note, index) => (
            <View key={index} style={[styles.bulletRow, { paddingLeft: 0 }]}>
              <Text style={[styles.bullet, { color: RED }]}>•</Text>
              <Text style={[styles.bulletText, { color: RED }]}>{note}</Text>
            </View>
          ))}
        </View>
        <View style={styles.sigSection} wrap={false}>
          {section("SIGNATURES")}
          <View style={styles.sigRow}>
            {(
              [
                ["FIRST PARTY (HOST)", data.host.fullName || company.legalName],
                ["SECOND PARTY (GUEST)", data.guest.fullName],
              ] as [string, string][]
            ).map(([role, name]) => (
              <View key={role} style={styles.sigCol}>
                <Text style={styles.sigPartyLabel}>{role}</Text>
                <Text style={styles.sigName}>{name}</Text>
                <View style={styles.sigLine} />
                <Text style={styles.sigCaption}>Signature & Date</Text>
              </View>
            ))}
          </View>
        </View>
        <DocFooter company={company} reference={data.contractRef} />
      </Page>
    </Document>
  );
}

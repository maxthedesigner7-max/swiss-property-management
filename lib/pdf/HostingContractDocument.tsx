import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import path from "path";
import { amountInWordsAED } from "@/lib/amount-in-words";
const LETTERHEAD_PATH = path.join(process.cwd(), "public", "hosting-contract-letterhead.png");
const RED = "#FF0000";
const BLACK = "#000000";
const styles = StyleSheet.create({
  page: {
    fontFamily: "Times-Roman",
    fontSize: 9,
    color: BLACK,
    paddingTop: 118,
    paddingBottom: 60,
    paddingHorizontal: 38,
    lineHeight: 1.3,
  },
  background: { position: "absolute", top: 0, left: 0, width: 595.28, height: 841.89 },
  infoTable: { flexDirection: "row", borderWidth: 1, borderColor: BLACK, marginBottom: 6 },
  infoCell: { flex: 1, borderRightWidth: 1, borderRightColor: BLACK, padding: 5 },
  infoCellLast: { flex: 1, padding: 5 },
  infoLabel: { fontFamily: "Times-Bold", fontSize: 8.5 },
  infoValue: { fontSize: 8.5, marginTop: 5 },
  sectionHeading: {
    textAlign: "center",
    fontFamily: "Times-Bold",
    fontSize: 10.5,
    color: "#ED7D31",
    textDecoration: "underline",
    marginBottom: 5,
  },
  partiesRow: { flexDirection: "row", gap: 10 },
  partyCol: { flex: 1 },
  partyHeader: { fontFamily: "Times-Bold", fontSize: 8.7, marginBottom: 2 },
  partyTable: { borderWidth: 1, borderColor: BLACK },
  partyRow: { borderTopWidth: 1, borderTopColor: BLACK, paddingHorizontal: 4, paddingVertical: 2.5 },
  partyRowFirst: { paddingHorizontal: 4, paddingVertical: 2.5 },
  partyText: { fontSize: 8.5 },
  bold: { fontFamily: "Times-Bold" },
  clauseBlock: { marginTop: 3 },
  clauseTitle: { fontFamily: "Times-Bold", fontSize: 9, marginBottom: 1 },
  bulletRow: { flexDirection: "row", paddingLeft: 16, marginBottom: 0.5, paddingRight: 4 },
  bullet: { width: 10, fontSize: 8.7 },
  bulletText: { flex: 1, fontSize: 8.7, lineHeight: 1.22 },
  noticeHeading: { fontFamily: "Times-Bold", fontSize: 9.5, marginTop: 4, marginBottom: 1 },
  sigSection: { marginTop: 6 },
  sigRule: { borderTopWidth: 1, borderTopColor: BLACK, marginBottom: 4 },
  sigHeading: {
    textAlign: "center",
    fontFamily: "Times-Bold",
    fontSize: 10.5,
    textDecoration: "underline",
    marginBottom: 8,
  },
  sigRow: { flexDirection: "row", gap: 40 },
  sigCol: { flex: 1, alignItems: "center" },
  sigPartyLabel: { fontFamily: "Times-Bold", fontSize: 9, marginBottom: 10 },
  sigBox: {
    alignSelf: "stretch",
    borderTopWidth: 1,
    borderTopColor: BLACK,
    paddingTop: 3,
    alignItems: "center",
  },
  sigCaption: { fontFamily: "Times-Bold", fontSize: 8 },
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
export function HostingContractDocument({ data }: { data: HostingContractData }) {
  const propertyLabel = `${data.propertyName} / ${data.unitNumber}`;
  const periodLabel = `${formatShortDate(data.hostingPeriodStart)} - ${data.hostingPeriodEnd ? formatShortDate(data.hostingPeriodEnd) : "Ongoing"}`;
  return (
    <Document title={`Hosting Contract — ${data.guest.fullName}`} author="Swiss Properties LLC">
      <Page size="A4" style={styles.page}>
        <Image src={LETTERHEAD_PATH} style={styles.background} fixed={true} />
        <View style={styles.infoTable}>
          <View style={styles.infoCell}>
            <Text style={styles.infoLabel}>Contract Date</Text>
            <Text style={styles.infoValue}>{formatShortDate(data.contractDate)}</Text>
          </View>
          <View style={styles.infoCell}>
            <Text style={styles.infoLabel}>Hosting Period</Text>
            <Text style={styles.infoValue}>{periodLabel}</Text>
          </View>
          <View style={styles.infoCellLast}>
            <Text style={styles.infoLabel}>Tower name / Apartment No.</Text>
            <Text style={styles.infoValue}>{propertyLabel}</Text>
          </View>
        </View>
        <Text style={styles.sectionHeading}>PARTIES TO THE AGREEMENT</Text>
        <View style={styles.partiesRow}>
          <View style={styles.partyCol}>
            <Text style={styles.partyHeader}>FIRST PARTY (HOST)</Text>
            <View style={styles.partyTable}>
              <View style={styles.partyRowFirst}>
                <Text style={styles.partyText}>
                  <Text style={styles.bold}>{"Full Name: "}</Text>
                  {orDash(data.host.fullName)}
                </Text>
              </View>
              <View style={styles.partyRow}>
                <Text style={styles.partyText}>
                  <Text style={styles.bold}>{"Nationality: "}</Text>
                  {orDash(data.host.nationality)}
                </Text>
              </View>
              <View style={styles.partyRow}>
                <Text style={styles.partyText}>
                  <Text style={styles.bold}>{"Emirates ID: "}</Text>
                  {orDash(data.host.emiratesId)}
                </Text>
              </View>
              <View style={styles.partyRow}>
                <Text style={styles.partyText}>
                  <Text style={styles.bold}>{"Contract Number: "}</Text>
                  {data.contractRef}
                </Text>
              </View>
            </View>
          </View>
          <View style={styles.partyCol}>
            <Text style={styles.partyHeader}>SECOND PARTY (GUEST)</Text>
            <View style={styles.partyTable}>
              <View style={styles.partyRowFirst}>
                <Text style={styles.partyText}>
                  <Text style={styles.bold}>{"Full Name: "}</Text>
                  {orDash(data.guest.fullName)}
                </Text>
              </View>
              <View style={styles.partyRow}>
                <Text style={styles.partyText}>
                  <Text style={styles.bold}>{"Nationality: "}</Text>
                  {orDash(data.guest.nationality)}
                </Text>
              </View>
              <View style={styles.partyRow}>
                <Text style={styles.partyText}>
                  <Text style={styles.bold}>{"Passport No/ EID: "}</Text>
                  {orDash(data.guest.passportOrEid)}
                </Text>
              </View>
              <View style={styles.partyRow}>
                <Text style={styles.partyText}>
                  <Text style={styles.bold}>{"Contract Number: "}</Text>
                  {data.contractRef}
                </Text>
              </View>
            </View>
          </View>
        </View>
        <Text style={[styles.sectionHeading, { marginTop: 8 }]}>TERMS & CONDITIONS</Text>
        {CLAUSES.map((clause) => (
          <View key={clause.num} style={styles.clauseBlock} wrap={false}>
            <Text style={styles.clauseTitle}>
              {clause.num}
              {". "}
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
        <View wrap={false}>
          <Text style={styles.noticeHeading}>IMPORTANT NOTICE</Text>
          {PAYMENT_NOTES.map((note, index) => (
            <View key={index} style={styles.bulletRow}>
              <Text style={[styles.bullet, { color: RED }]}>•</Text>
              <Text style={[styles.bulletText, { color: RED }]}>{note}</Text>
            </View>
          ))}
        </View>
        <View style={styles.sigSection} wrap={false}>
          <View style={styles.sigRule} />
          <Text style={styles.sigHeading}>SIGNATURES</Text>
          <View style={styles.sigRow}>
            <View style={styles.sigCol}>
              <Text style={styles.sigPartyLabel}>FIRST PARTY (HOST)</Text>
              <View style={styles.sigBox}>
                <Text style={styles.sigCaption}>Signature & Date</Text>
              </View>
            </View>
            <View style={styles.sigCol}>
              <Text style={styles.sigPartyLabel}>SECOND PARTY (GUEST)</Text>
              <View style={styles.sigBox}>
                <Text style={styles.sigCaption}>Signature & Date</Text>
              </View>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
}

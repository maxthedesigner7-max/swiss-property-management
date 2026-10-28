// Reconstructed from the production build (module 187993).
import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import path from "path";
import { amountInWordsAED } from "@/lib/amount-in-words";
const u = path.join(process.cwd(), "public", "hosting-contract-letterhead.png");
const p = "#FF0000";
const h = "#000000";
const y = StyleSheet.create({
  page: {
    fontFamily: "Times-Roman",
    fontSize: 9,
    color: h,
    paddingTop: 118,
    paddingBottom: 60,
    paddingHorizontal: 38,
    lineHeight: 1.3,
  },
  background: { position: "absolute", top: 0, left: 0, width: 595.28, height: 841.89 },
  infoTable: { flexDirection: "row", borderWidth: 1, borderColor: h, marginBottom: 6 },
  infoCell: { flex: 1, borderRightWidth: 1, borderRightColor: h, padding: 5 },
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
  partyTable: { borderWidth: 1, borderColor: h },
  partyRow: { borderTopWidth: 1, borderTopColor: h, paddingHorizontal: 4, paddingVertical: 2.5 },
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
  sigRule: { borderTopWidth: 1, borderTopColor: h, marginBottom: 4 },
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
    borderTopColor: h,
    paddingTop: 3,
    alignItems: "center",
  },
  sigCaption: { fontFamily: "Times-Bold", fontSize: 8 },
});
function s(e) {
  return new Date(e).toLocaleDateString("en-AE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
function d(e) {
  return new Intl.NumberFormat("en-AE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(e);
}
function c(e) {
  return e && e.trim() ? e : "-";
}
const m = [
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
    bullets: (e) => [
      {
        text: `Total hosting amount: (Monthly) AED ${d(e.rentAmount)} (In word) ${amountInWordsAED(e.rentAmount)} Payable.`,
      },
      {
        text: "The hosting fee is strictly non-refundable, if the Second Party vacates the property before the agreed end date.",
      },
    ],
  },
  {
    num: 3,
    title: "Security Deposit",
    bullets: (e) => [
      {
        text: e.depositAmount
          ? `A refundable security deposit of AED ${d(e.depositAmount)} (In word) ${amountInWordsAED(e.depositAmount)} is collected from the Second Party.`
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
const x = [
  "In case of payment delay, penalties may apply and the security deposit shall not be refunded.",
  "If payment delay and No response call or message The First Party reserves the right to FEWA, INTERNET, AC Cooling off, Smart Door Lock Password Change.",
];
export function HostingContractDocument({ data }) {
  const t = `${data.propertyName} / ${data.unitNumber}`;
  const n = `${s(data.hostingPeriodStart)} - ${data.hostingPeriodEnd ? s(data.hostingPeriodEnd) : "Ongoing"}`;
  return (
    <Document title={`Hosting Contract — ${data.guest.fullName}`} author="Swiss Properties LLC">
      <Page size="A4" style={y.page}>
        <Image src={u} style={y.background} fixed={true} />
        <View style={y.infoTable}>
          <View style={y.infoCell}>
            <Text style={y.infoLabel}>Contract Date</Text>
            <Text style={y.infoValue}>{s(data.contractDate)}</Text>
          </View>
          <View style={y.infoCell}>
            <Text style={y.infoLabel}>Hosting Period</Text>
            <Text style={y.infoValue}>{n}</Text>
          </View>
          <View style={y.infoCellLast}>
            <Text style={y.infoLabel}>Tower name / Apartment No.</Text>
            <Text style={y.infoValue}>{t}</Text>
          </View>
        </View>
        <Text style={y.sectionHeading}>PARTIES TO THE AGREEMENT</Text>
        <View style={y.partiesRow}>
          <View style={y.partyCol}>
            <Text style={y.partyHeader}>FIRST PARTY (HOST)</Text>
            <View style={y.partyTable}>
              <View style={y.partyRowFirst}>
                <Text style={y.partyText}>
                  <Text style={y.bold}>{"Full Name: "}</Text>
                  {c(data.host.fullName)}
                </Text>
              </View>
              <View style={y.partyRow}>
                <Text style={y.partyText}>
                  <Text style={y.bold}>{"Nationality: "}</Text>
                  {c(data.host.nationality)}
                </Text>
              </View>
              <View style={y.partyRow}>
                <Text style={y.partyText}>
                  <Text style={y.bold}>{"Emirates ID: "}</Text>
                  {c(data.host.emiratesId)}
                </Text>
              </View>
              <View style={y.partyRow}>
                <Text style={y.partyText}>
                  <Text style={y.bold}>{"Contract Number: "}</Text>
                  {data.contractRef}
                </Text>
              </View>
            </View>
          </View>
          <View style={y.partyCol}>
            <Text style={y.partyHeader}>SECOND PARTY (GUEST)</Text>
            <View style={y.partyTable}>
              <View style={y.partyRowFirst}>
                <Text style={y.partyText}>
                  <Text style={y.bold}>{"Full Name: "}</Text>
                  {c(data.guest.fullName)}
                </Text>
              </View>
              <View style={y.partyRow}>
                <Text style={y.partyText}>
                  <Text style={y.bold}>{"Nationality: "}</Text>
                  {c(data.guest.nationality)}
                </Text>
              </View>
              <View style={y.partyRow}>
                <Text style={y.partyText}>
                  <Text style={y.bold}>{"Passport No/ EID: "}</Text>
                  {c(data.guest.passportOrEid)}
                </Text>
              </View>
              <View style={y.partyRow}>
                <Text style={y.partyText}>
                  <Text style={y.bold}>{"Contract Number: "}</Text>
                  {data.contractRef}
                </Text>
              </View>
            </View>
          </View>
        </View>
        <Text style={[y.sectionHeading, { marginTop: 8 }]}>TERMS & CONDITIONS</Text>
        {m.map((t) => (
          <View key={t.num} style={y.clauseBlock} wrap={false}>
            <Text style={y.clauseTitle}>
              {t.num}
              {". "}
              {t.title}
            </Text>
            {t.bullets(data).map((e, t) => (
              <View key={t} style={y.bulletRow}>
                <Text style={[y.bullet, e.red ? { color: p } : {}]}>•</Text>
                <Text style={[y.bulletText, e.red ? { color: p } : {}]}>{e.text}</Text>
              </View>
            ))}
          </View>
        ))}
        <View wrap={false}>
          <Text style={y.noticeHeading}>IMPORTANT NOTICE</Text>
          {x.map((e, t) => (
            <View key={t} style={y.bulletRow}>
              <Text style={[y.bullet, { color: p }]}>•</Text>
              <Text style={[y.bulletText, { color: p }]}>{e}</Text>
            </View>
          ))}
        </View>
        <View style={y.sigSection} wrap={false}>
          <View style={y.sigRule} />
          <Text style={y.sigHeading}>SIGNATURES</Text>
          <View style={y.sigRow}>
            <View style={y.sigCol}>
              <Text style={y.sigPartyLabel}>FIRST PARTY (HOST)</Text>
              <View style={y.sigBox}>
                <Text style={y.sigCaption}>Signature & Date</Text>
              </View>
            </View>
            <View style={y.sigCol}>
              <Text style={y.sigPartyLabel}>SECOND PARTY (GUEST)</Text>
              <View style={y.sigBox}>
                <Text style={y.sigCaption}>Signature & Date</Text>
              </View>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
}

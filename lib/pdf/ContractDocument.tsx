import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { amountInWordsAED } from "@/lib/amount-in-words";
import { type Company, formatTrn } from "@/lib/company";
import { BRAND, DocFooter, Letterhead, PAGE_PADDING, Watermark, formatAed, formatMoney, longDate, shortDate } from "@/lib/pdf/brand";

/*
 * Annual tenancy contract on the company letterhead: parties, premises, term and rent,
 * the payment schedule (the lease's actual bills), numbered terms and conditions, and
 * signature blocks for landlord, tenant and witness.
 */

export interface ContractData {
  contractRef: string;
  generatedDate: string;
  tenant: {
    name: string;
    companyName: string | null;
    contactName: string;
    nationality: string | null;
    idNumber: string | null;
    phone: string | null;
    email: string | null;
    trn: string | null;
  };
  unit: {
    unitNumber: string;
    floor: number | null;
    type: string;
    sizeSqm: number | null;
    usage: "Residential" | "Commercial";
    property: { name: string; street: string; city: string; emirate: string; country: string };
  };
  lease: {
    startDate: string;
    endDate: string | null;
    monthlyRent: number;
    installmentsPerYear: number;
    depositAmount: number | null;
    vatRate: number;
  };
  schedule: { dueDate: string; net: number; vat: number; total: number; status: string }[];
}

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
  figures: { flexDirection: "row", gap: 8 },
  figure: { flex: 1, borderRadius: 6, paddingVertical: 9, paddingHorizontal: 10, backgroundColor: BRAND.panel, borderWidth: 1, borderColor: BRAND.border },
  figureAccent: { flex: 1.3, borderRadius: 6, paddingVertical: 9, paddingHorizontal: 10, backgroundColor: BRAND.ink, borderLeftWidth: 4, borderLeftColor: BRAND.orange },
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

function ordinal(day: number) {
  const suffix = day % 10 === 1 && day !== 11 ? "st" : day % 10 === 2 && day !== 12 ? "nd" : day % 10 === 3 && day !== 13 ? "rd" : "th";
  return `${day}${suffix}`;
}

/** Whole months from start to the day after end (a 1 Jan – 31 Dec lease is 12 months). */
function termMonths(start: string, end: string | null) {
  if (!end) {
    return null;
  }
  const a = new Date(start);
  const b = new Date(new Date(end).getTime() + 24 * 3600 * 1000);
  return Math.max(1, Math.round((b.getUTCFullYear() - a.getUTCFullYear()) * 12 + (b.getUTCMonth() - a.getUTCMonth()) + (b.getUTCDate() - a.getUTCDate()) / 30));
}

const FREQUENCY: Record<number, string> = { 12: "Monthly", 6: "Every 2 months", 4: "Quarterly", 2: "Every 6 months", 1: "Annually" };

function SectionHead({ no, title }: { no: number; title: string }) {
  return (
    <View style={s.sectionHead} minPresenceAhead={60}>
      <Text style={s.sectionNo}>{no}</Text>
      <Text style={s.sectionTitle}>{title.toUpperCase()}</Text>
      <View style={s.sectionRule} />
    </View>
  );
}

function KeyValues({ rows }: { rows: [string, string | null | undefined][] }) {
  const shown = rows.filter(([, value]) => value);
  return (
    <>
      {shown.map(([label, value], index) => (
        <View key={label} style={index === 0 ? s.kvFirst : s.kv}>
          <Text style={s.k}>{label}</Text>
          <Text style={s.v}>{value}</Text>
        </View>
      ))}
    </>
  );
}

export function ContractDocument({ data, company }: { data: ContractData; company: Company }) {
  const { lease, tenant, unit } = data;
  const property = unit.property;
  const months = termMonths(lease.startDate, lease.endDate);
  const perInstallment = Math.round(lease.monthlyRent * (12 / lease.installmentsPerYear) * 100) / 100;
  const annualRent = Math.round(lease.monthlyRent * 12 * 100) / 100;
  const contractRent = months ? Math.round(lease.monthlyRent * months * 100) / 100 : annualRent;
  const vatPct = Math.round(lease.vatRate * 1000) / 10;
  const dueDay = new Date(lease.startDate).getUTCDate() || 1;
  const frequency = FREQUENCY[lease.installmentsPerYear] ?? `${lease.installmentsPerYear} per year`;
  const scheduleTotals = data.schedule.reduce(
    (sum, row) => ({ net: sum.net + row.net, vat: sum.vat + row.vat, total: sum.total + row.total }),
    { net: 0, vat: 0, total: 0 },
  );
  const address = [property.street, property.city, property.emirate]
    .filter((part, index, parts) => part && parts.findIndex((other) => other?.toLowerCase() === part.toLowerCase()) === index)
    .join(", ");
  const clauses: [string, string][] = [
    [
      "Rent and Payment",
      `The Tenant shall pay rent of ${formatAed(contractRent)} for the term of this contract${vatPct > 0 ? `, plus VAT at ${vatPct}%` : ""}, in ${frequency.toLowerCase()} instalments of ${formatAed(perInstallment)} each, due on or before the dates in the payment schedule (the ${ordinal(dueDay)} of the relevant month). Rent paid late may attract a late fee as agreed between the parties and permitted by law.`,
    ],
    [
      "Use of Premises",
      `The premises shall be used for ${unit.usage.toLowerCase()} purposes only. The Tenant shall not sublet, assign or share the premises, or any of its rights under this contract, without the Landlord's prior written consent.`,
    ],
    [
      "Maintenance",
      "The Tenant shall keep the premises in good and clean condition, report any damage or required repair promptly, and shall not make structural alterations without the Landlord's written approval. Major structural repairs remain the Landlord's responsibility unless caused by the Tenant.",
    ],
    [
      "Utilities and Services",
      "Unless agreed otherwise in writing, the Tenant is responsible for electricity, water, gas, cooling, internet and similar service charges for the term of this contract, and shall settle all such accounts before vacating.",
    ],
    [
      "Security Deposit",
      `A security deposit of ${lease.depositAmount ? formatAed(lease.depositAmount) : "the agreed amount"} is held against damage beyond normal wear and tear and any amounts unpaid by the Tenant. It shall be returned within 30 days of the Tenant vacating and handing over the premises, after inspection and settlement of all dues.`,
    ],
    [
      "Term, Renewal and Termination",
      lease.endDate
        ? `This contract runs from ${longDate(lease.startDate)} to ${longDate(lease.endDate)}. Either party wishing not to renew, or to change its terms, shall give the other at least 90 days' written notice before the expiry date. Early termination requires the written agreement of both parties.`
        : "This contract continues until terminated by either party with at least 90 days' written notice. The Landlord may terminate it for breach of any of its terms in accordance with applicable law.",
    ],
    [
      "Registration",
      "The Landlord shall register this contract with the competent authority of the Emirate (Ejari / Tawtheeq / Tasdeeq as applicable). Both parties shall provide the documents needed for registration.",
    ],
    [
      "Governing Law",
      "This contract is governed by the laws of the United Arab Emirates and the rental laws and regulations of the Emirate in which the premises are located. Any dispute shall be referred to the competent rental dispute authority of that Emirate.",
    ],
  ];

  return (
    <Document title={`Tenancy Contract ${data.contractRef} — ${tenant.name}`} author={company.legalName} creator={company.legalName}>
      <Page size="A4" style={s.page}>
        <Watermark />
        <Letterhead company={company} />

        <View style={s.titleRow}>
          <View>
            <Text style={s.title}>TENANCY CONTRACT</Text>
            <Text style={s.subtitle}>
              {unit.usage} lease agreement{months ? ` · ${months} months` : ""}
            </Text>
          </View>
          <View style={s.ref}>
            <Text style={s.refLabel}>CONTRACT NO.</Text>
            <Text style={s.refValue}>{data.contractRef}</Text>
            <Text style={s.refLabel}>DATE</Text>
            <Text style={[s.refValue, { marginBottom: 0 }]}>{longDate(data.generatedDate)}</Text>
          </View>
        </View>
        <Text style={s.intro}>
          This Tenancy Contract is made on {longDate(data.generatedDate)} between the Landlord and the Tenant named below, who
          agree to the following terms for the lease of the premises described in this contract.
        </Text>

        <SectionHead no={1} title="Parties" />
        <View style={s.parties} wrap={false}>
          <View style={s.party}>
            <View style={s.partyHead}>
              <Text style={s.partyHeadText}>LANDLORD / LESSOR</Text>
            </View>
            <KeyValues
              rows={[
                ["Name", company.legalName],
                ["Address", company.address],
                ["Phone", company.phone],
                ["Email", company.email],
                ["TRN", company.vatRegistered && company.trn ? formatTrn(company.trn) : null],
              ]}
            />
          </View>
          <View style={s.party}>
            <View style={s.partyHead}>
              <Text style={s.partyHeadText}>TENANT / LESSEE</Text>
            </View>
            <KeyValues
              rows={[
                ["Name", tenant.name],
                ["Represented by", tenant.companyName ? tenant.contactName : null],
                ["Nationality", tenant.nationality],
                ["Emirates ID / Passport", tenant.idNumber],
                ["Phone", tenant.phone],
                ["Email", tenant.email],
                ["TRN", tenant.trn ? formatTrn(tenant.trn) : null],
              ]}
            />
          </View>
        </View>

        <View style={s.section} wrap={false}>
          <SectionHead no={2} title="Premises" />
          <View style={s.grid}>
            {(
              [
                ["Property", property.name],
                ["Unit No.", unit.unitNumber],
                ["Floor", unit.floor != null ? String(unit.floor) : "—"],
                ["Unit Type", unit.type.replace(/_/g, " ").replace(/\b(\w)(\w*)/g, (_, a: string, b: string) => a + b.toLowerCase())],
                ["Usage", unit.usage],
                ["Size", unit.sizeSqm ? `${unit.sizeSqm} sq m` : "—"],
              ] as [string, string][]
            ).map(([label, value]) => (
              <View key={label} style={s.cell}>
                <Text style={s.cellLabel}>{label.toUpperCase()}</Text>
                <Text style={s.cellValue}>{value}</Text>
              </View>
            ))}
            <View style={[s.cell, { width: "100%", borderBottomWidth: 0 }]}>
              <Text style={s.cellLabel}>ADDRESS</Text>
              <Text style={s.cellValue}>{address}, {property.country || "United Arab Emirates"}</Text>
            </View>
          </View>
        </View>

        <View style={s.section} wrap={false}>
          <SectionHead no={3} title="Term and Rent" />
          <View style={s.figures}>
            <View style={s.figure}>
              <Text style={s.figureLabel}>START DATE</Text>
              <Text style={s.figureValue}>{shortDate(lease.startDate)}</Text>
            </View>
            <View style={s.figure}>
              <Text style={s.figureLabel}>END DATE</Text>
              <Text style={s.figureValue}>{lease.endDate ? shortDate(lease.endDate) : "Open-ended"}</Text>
            </View>
            <View style={s.figure}>
              <Text style={s.figureLabel}>PAYMENTS</Text>
              <Text style={s.figureValue}>{frequency}</Text>
            </View>
            <View style={s.figureAccent}>
              <Text style={[s.figureLabel, { color: "#C9CDD3" }]}>{months ? `RENT FOR ${months} MONTHS` : "ANNUAL RENT"}</Text>
              <Text style={[s.figureValue, { color: "#ffffff", fontSize: 12.5 }]}>{formatAed(contractRent)}</Text>
            </View>
          </View>
          <Text style={s.words}>
            ({amountInWordsAED(contractRent)}){vatPct > 0 ? `, excluding VAT at ${vatPct}%` : ""}. Monthly rent{" "}
            {formatAed(lease.monthlyRent)} · Instalment {formatAed(perInstallment)} · Security deposit{" "}
            {lease.depositAmount ? formatAed(lease.depositAmount) : "—"}
          </Text>
        </View>

        {data.schedule.length > 0 && (
          <View style={s.section}>
            <SectionHead no={4} title="Payment Schedule" />
            <View style={s.table}>
              <View style={s.thead} fixed={true}>
                <Text style={[s.th, s.cNo]}>#</Text>
                <Text style={[s.th, s.cDate]}>DUE DATE</Text>
                <Text style={[s.th, s.cNum]}>RENT (AED)</Text>
                <Text style={[s.th, s.cNum]}>VAT (AED)</Text>
                <Text style={[s.th, s.cNum]}>TOTAL (AED)</Text>
              </View>
              {data.schedule.map((row, index) => (
                <View key={index} style={index % 2 ? s.trAlt : s.tr} wrap={false}>
                  <Text style={[s.td, s.cNo, { color: BRAND.muted }]}>{index + 1}</Text>
                  <Text style={[s.td, s.cDate]}>{longDate(row.dueDate)}</Text>
                  <Text style={[s.td, s.cNum]}>{formatMoney(row.net)}</Text>
                  <Text style={[s.td, s.cNum]}>{formatMoney(row.vat)}</Text>
                  <Text style={[s.td, s.cNum, { fontFamily: "Helvetica-Bold" }]}>{formatMoney(row.total)}</Text>
                </View>
              ))}
              <View style={s.tfoot} wrap={false}>
                <Text style={[s.td, s.cNo]} />
                <Text style={[s.td, s.cDate, { fontFamily: "Helvetica-Bold" }]}>Total</Text>
                <Text style={[s.td, s.cNum, { fontFamily: "Helvetica-Bold" }]}>{formatMoney(scheduleTotals.net)}</Text>
                <Text style={[s.td, s.cNum, { fontFamily: "Helvetica-Bold" }]}>{formatMoney(scheduleTotals.vat)}</Text>
                <Text style={[s.td, s.cNum, { fontFamily: "Helvetica-Bold" }]}>{formatMoney(scheduleTotals.total)}</Text>
              </View>
            </View>
          </View>
        )}

        <View style={s.section}>
          <SectionHead no={data.schedule.length > 0 ? 5 : 4} title="Terms and Conditions" />
          {clauses.map(([title, text], index) => (
            <View key={title} style={s.clause} wrap={false}>
              <Text style={s.clauseNo}>{index + 1}.</Text>
              <View style={s.clauseBody}>
                <Text style={s.clauseTitle}>{title}</Text>
                <Text style={s.clauseText}>{text}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={s.section} wrap={false}>
          <SectionHead no={data.schedule.length > 0 ? 6 : 5} title="Signatures" />
          <Text style={[s.clauseText, { marginBottom: 4 }]}>
            The parties have read and understood this contract and agree to be bound by its terms.
          </Text>
          <View style={s.sigs}>
            {(
              [
                ["LANDLORD", company.legalName],
                ["TENANT", tenant.name],
                ["WITNESS", ""],
              ] as [string, string][]
            ).map(([role, name]) => (
              <View key={role} style={s.sig}>
                <Text style={s.sigRole}>{role}</Text>
                <Text style={s.sigName}>{name || "Name:"}</Text>
                <View style={s.sigLine} />
                <Text style={s.sigCaption}>Signature{role === "LANDLORD" ? " & stamp" : ""}</Text>
                <View style={[s.sigLine, { height: 18 }]} />
                <Text style={[s.sigCaption, { marginBottom: 0 }]}>Date</Text>
              </View>
            ))}
          </View>
        </View>

        <DocFooter company={company} reference={data.contractRef} />
      </Page>
    </Document>
  );
}

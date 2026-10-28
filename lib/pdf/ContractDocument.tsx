// Reconstructed from the production build (module 466896).
import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import path from "path";
const c = path.join(process.cwd(), "public", "logo.png");
const u = "#d97706";
const h = "#92400e";
const p = "#111827";
const y = "#374151";
const m = "#6b7280";
const f = "#e5e7eb";
const x = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 9.5,
    color: p,
    backgroundColor: "#ffffff",
    paddingBottom: 60,
  },
  topBar: { backgroundColor: u, height: 5 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 44,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: f,
  },
  logo: { width: 160, height: 48, objectFit: "contain" },
  headerRight: { alignItems: "flex-end" },
  docTitle: { fontSize: 17, fontFamily: "Helvetica-Bold", color: u, letterSpacing: 0.5 },
  docSubTitle: { fontSize: 8.5, color: m, marginTop: 3, letterSpacing: 0.3 },
  contractRef: { fontSize: 8, color: y, marginTop: 8, fontFamily: "Helvetica-Bold" },
  body: { paddingHorizontal: 44, paddingTop: 20 },
  sectionTitle: {
    fontSize: 9.5,
    fontFamily: "Helvetica-Bold",
    color: h,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    borderBottomWidth: 1,
    borderBottomColor: u,
    paddingBottom: 3,
    marginBottom: 8,
    marginTop: 16,
  },
  row2: { flexDirection: "row", gap: 0 },
  col2: { flex: 1 },
  field: { marginBottom: 7 },
  fieldLabel: {
    fontSize: 7.5,
    color: m,
    marginBottom: 1.5,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  fieldValue: { fontSize: 9.5, color: p, fontFamily: "Helvetica-Bold" },
  highlightBox: {
    backgroundColor: "#fffbeb",
    borderWidth: 1,
    borderColor: u,
    borderRadius: 4,
    padding: 10,
    marginTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  highlightLabel: { fontSize: 9, color: h, fontFamily: "Helvetica-Bold" },
  highlightValue: { fontSize: 16, fontFamily: "Helvetica-Bold", color: u },
  clause: { marginBottom: 7 },
  clauseTitle: { fontSize: 9, fontFamily: "Helvetica-Bold", color: y, marginBottom: 2 },
  clauseText: { fontSize: 8.5, color: y, lineHeight: 1.5 },
  sigRow: { flexDirection: "row", gap: 20, marginTop: 8 },
  sigBox: { flex: 1, borderTopWidth: 1, borderTopColor: f, paddingTop: 6 },
  sigLabel: { fontSize: 8, color: m, marginBottom: 4 },
  sigName: { fontSize: 9, fontFamily: "Helvetica-Bold", color: p },
  sigDateLine: {
    fontSize: 8,
    color: m,
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: f,
    paddingTop: 4,
  },
  footer: {
    position: "absolute",
    bottom: 20,
    left: 44,
    right: 44,
    borderTopWidth: 1,
    borderTopColor: f,
    paddingTop: 6,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  footerText: { fontSize: 7, color: m },
});
function s(e) {
  return new Date(e).toLocaleDateString("en-AE", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}
function o(e) {
  return new Intl.NumberFormat("en-AE", {
    style: "currency",
    currency: "AED",
    maximumFractionDigits: 2,
  }).format(e);
}
function d(e) {
  const t = ["th", "st", "nd", "rd"];
  const n = e % 100;
  return e + (t[(n - 20) % 10] || t[n] || t[0]);
}
export function ContractDocument({ data }) {
  const t = data.contractType === "yearly";
  const n = data.lease.rentAmount * data.lease.vatRate;
  const r = data.lease.rentAmount + n;
  const l = 12 * r;
  return (
    <Document
      title={`${t ? "Annual" : "Monthly"} Tenancy Agreement — ${data.tenant.firstName} ${data.tenant.lastName}`}
      author="Swiss Property Management"
    >
      <Page size="A4" style={x.page}>
        <View style={x.topBar} />
        <View style={x.header}>
          <Image src={c} style={x.logo} />
          <View style={x.headerRight}>
            <Text style={x.docTitle}>TENANCY AGREEMENT</Text>
            <Text style={x.docSubTitle}>
              {t ? "Annual Rental Contract" : "Monthly Rental Contract"}
            </Text>
            <Text style={x.contractRef}>
              {"Ref: "}
              {data.contractRef}
            </Text>
            <Text style={[x.contractRef, { marginTop: 2, fontFamily: "Helvetica" }]}>
              {"Generated: "}
              {s(data.generatedDate)}
            </Text>
          </View>
        </View>
        <View style={x.body}>
          <Text style={x.sectionTitle}>1. Parties</Text>
          <View style={x.row2}>
            <View style={x.col2}>
              <View style={x.field}>
                <Text style={x.fieldLabel}>Landlord / Lessor</Text>
                <Text style={x.fieldValue}>{data.landlord.name}</Text>
              </View>
              <View style={x.field}>
                <Text style={x.fieldLabel}>Address</Text>
                <Text style={x.fieldValue}>{data.landlord.address}</Text>
              </View>
            </View>
            <View style={x.col2}>
              <View style={x.field}>
                <Text style={x.fieldLabel}>Tenant / Lessee</Text>
                <Text style={x.fieldValue}>
                  {data.tenant.firstName} {data.tenant.lastName}
                </Text>
              </View>
              {data.tenant.emiratesId && (
                <View style={x.field}>
                  <Text style={x.fieldLabel}>Emirates ID / Passport</Text>
                  <Text style={x.fieldValue}>{data.tenant.emiratesId}</Text>
                </View>
              )}
              {data.tenant.phone && (
                <View style={x.field}>
                  <Text style={x.fieldLabel}>Contact</Text>
                  <Text style={x.fieldValue}>{data.tenant.phone}</Text>
                </View>
              )}
            </View>
          </View>
          <Text style={x.sectionTitle}>2. Leased Premises</Text>
          <View style={x.row2}>
            <View style={x.col2}>
              <View style={x.field}>
                <Text style={x.fieldLabel}>Property</Text>
                <Text style={x.fieldValue}>{data.unit.property.name}</Text>
              </View>
              <View style={x.field}>
                <Text style={x.fieldLabel}>Address</Text>
                <Text style={x.fieldValue}>
                  {data.unit.property.street}
                  {", "}
                  {data.unit.property.city}
                </Text>
                <Text style={[x.fieldValue, { fontSize: 8.5 }]}>
                  {data.unit.property.emirate}
                  {", "}
                  {data.unit.property.country}
                </Text>
              </View>
            </View>
            <View style={x.col2}>
              <View style={x.field}>
                <Text style={x.fieldLabel}>Unit Number</Text>
                <Text style={x.fieldValue}>
                  {data.unit.unitNumber}
                  {data.unit.floor !== null ? ` (Floor ${data.unit.floor})` : ""}
                </Text>
              </View>
              <View style={x.field}>
                <Text style={x.fieldLabel}>Unit Type</Text>
                <Text style={x.fieldValue}>{data.unit.type.replace(/_/g, " ")}</Text>
              </View>
              {data.unit.sizeSqm && (
                <View style={x.field}>
                  <Text style={x.fieldLabel}>Size</Text>
                  <Text style={x.fieldValue}>
                    {data.unit.sizeSqm}
                    {" sqm"}
                  </Text>
                </View>
              )}
            </View>
          </View>
          <Text style={x.sectionTitle}>3. Lease Terms</Text>
          <View style={x.row2}>
            <View style={x.col2}>
              <View style={x.field}>
                <Text style={x.fieldLabel}>Commencement Date</Text>
                <Text style={x.fieldValue}>{s(data.lease.startDate)}</Text>
              </View>
              <View style={x.field}>
                <Text style={x.fieldLabel}>Lease Type</Text>
                <Text style={x.fieldValue}>{t ? "Fixed Term — Annual" : "Month-to-Month"}</Text>
              </View>
            </View>
            <View style={x.col2}>
              {data.lease.endDate ? (
                <View style={x.field}>
                  <Text style={x.fieldLabel}>Expiry Date</Text>
                  <Text style={x.fieldValue}>{s(data.lease.endDate)}</Text>
                </View>
              ) : (
                <View style={x.field}>
                  <Text style={x.fieldLabel}>Notice Period</Text>
                  <Text style={x.fieldValue}>30 days written notice</Text>
                </View>
              )}
              <View style={x.field}>
                <Text style={x.fieldLabel}>Payment Due</Text>
                <Text style={x.fieldValue}>
                  {t
                    ? "12 monthly installments, each due on the " +
                      d(data.lease.paymentDueDay) +
                      " of the month"
                    : d(data.lease.paymentDueDay) + " of each month"}
                </Text>
              </View>
            </View>
          </View>
          <View style={x.highlightBox}>
            <View>
              <Text style={x.highlightLabel}>{t ? "Annual Rent" : "Monthly Rent"}</Text>
              {t ? (
                <Text style={[x.fieldLabel, { marginTop: 3 }]}>
                  {o(r)}
                  {" / month × 12 months"}
                  {data.lease.vatRate > 0 ? ` (incl. ${100 * data.lease.vatRate}% VAT)` : ""}
                </Text>
              ) : data.lease.vatRate > 0 ? (
                <Text style={[x.fieldLabel, { marginTop: 3 }]}>
                  {"Base: "}
                  {o(data.lease.rentAmount)}
                  {" + "}
                  {100 * data.lease.vatRate}
                  {"% VAT: "}
                  {o(n)}
                </Text>
              ) : null}
            </View>
            <Text style={x.highlightValue}>{t ? o(l) : o(r)}</Text>
          </View>
          {data.lease.depositAmount && (
            <View style={[x.field, { marginTop: 8 }]}>
              <Text style={x.fieldLabel}>Security Deposit</Text>
              <Text style={x.fieldValue}>{o(data.lease.depositAmount)}</Text>
            </View>
          )}
          <Text style={x.sectionTitle}>4. Terms & Conditions</Text>
          {[
            [
              "4.1 Rent Payment",
              t
                ? `The Tenant shall pay the annual rent of ${o(l)} in 12 equal monthly installments of ${o(r)} each, due on or before the ${d(data.lease.paymentDueDay)} day of each calendar month. Late payments may attract a late fee as outlined in UAE Law No. 26 of 2007 (as amended).`
                : `The Tenant shall pay the monthly rent of ${o(r)} on or before the ${d(data.lease.paymentDueDay)} day of each calendar month. Late payments may attract a late fee as outlined in UAE Law No. 26 of 2007 (as amended).`,
            ],
            [
              "4.2 Use of Premises",
              "The Tenant shall use the premises solely for residential/commercial purposes as agreed and shall not sublease, assign, or transfer any rights without prior written consent from the Landlord.",
            ],
            [
              "4.3 Maintenance",
              "The Tenant shall maintain the premises in good condition, promptly report any damage or maintenance requirements, and shall not make any structural alterations without written approval.",
            ],
            [
              "4.4 Utilities",
              "The Tenant is responsible for all utility charges including electricity (DEWA/ADDC), water, gas, internet, and cooling fees unless otherwise agreed in writing.",
            ],
            [
              "4.5 Security Deposit",
              `A security deposit of ${data.lease.depositAmount ? o(data.lease.depositAmount) : "as agreed"} is held against damages beyond normal wear and tear. The deposit shall be returned within 30 days of vacating the premises following satisfactory inspection.`,
            ],
            [
              "4.6 Termination",
              t
                ? `This lease is fixed for one year and shall expire on ${data.lease.endDate ? s(data.lease.endDate) : "the agreed end date"}. Early termination requires mutual written consent. Either party must provide 90 days written notice of non-renewal prior to the expiry date.`
                : "Either party may terminate this month-to-month agreement by providing 30 days written notice. The Landlord reserves the right to terminate upon violation of any terms herein.",
            ],
            [
              "4.7 Governing Law",
              "This agreement is governed by UAE Federal Law No. 5 of 1985 (Civil Transactions Law), UAE Federal Law No. 26 of 2007 on Regulating Relationship between Landlords and Tenants, and the applicable Emirate rental laws and resolutions.",
            ],
          ].map(([e, t]) => (
            <View key={e} style={x.clause}>
              <Text style={x.clauseTitle}>{e}</Text>
              <Text style={x.clauseText}>{t}</Text>
            </View>
          ))}
          <Text style={x.sectionTitle}>5. Signatures</Text>
          <Text style={[x.clauseText, { marginBottom: 12 }]}>
            Both parties confirm they have read and agree to all terms of this tenancy agreement.
          </Text>
          <View style={x.sigRow}>
            <View style={x.sigBox}>
              <Text style={x.sigLabel}>Landlord / Authorised Representative</Text>
              <Text style={x.sigName}>{data.landlord.name}</Text>
              <Text style={x.sigDateLine}>Signature & Date: _______________________</Text>
            </View>
            <View style={x.sigBox}>
              <Text style={x.sigLabel}>Tenant</Text>
              <Text style={x.sigName}>
                {data.tenant.firstName} {data.tenant.lastName}
              </Text>
              <Text style={x.sigDateLine}>Signature & Date: _______________________</Text>
            </View>
          </View>
        </View>
        <View style={x.footer} fixed={true}>
          <Text style={x.footerText}>
            {data.unit.property.name}
            {" · Unit "}
            {data.unit.unitNumber}
            {" · Ref: "}
            {data.contractRef}
          </Text>
          <Text
            style={x.footerText}
            render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`}
          />
        </View>
      </Page>
    </Document>
  );
}

import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import path from "path";
const LOGO_PATH = path.join(process.cwd(), "public", "logo.png");
const AMBER = "#d97706";
const AMBER_DARK = "#92400e";
const TEXT_DARK = "#111827";
const TEXT = "#374151";
const TEXT_MUTED = "#6b7280";
const BORDER = "#e5e7eb";
const styles = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 9.5,
    color: TEXT_DARK,
    backgroundColor: "#ffffff",
    paddingBottom: 60,
  },
  topBar: { backgroundColor: AMBER, height: 5 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 44,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  logo: { width: 160, height: 48, objectFit: "contain" },
  headerRight: { alignItems: "flex-end" },
  docTitle: { fontSize: 17, fontFamily: "Helvetica-Bold", color: AMBER, letterSpacing: 0.5 },
  docSubTitle: { fontSize: 8.5, color: TEXT_MUTED, marginTop: 3, letterSpacing: 0.3 },
  contractRef: { fontSize: 8, color: TEXT, marginTop: 8, fontFamily: "Helvetica-Bold" },
  body: { paddingHorizontal: 44, paddingTop: 20 },
  sectionTitle: {
    fontSize: 9.5,
    fontFamily: "Helvetica-Bold",
    color: AMBER_DARK,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    borderBottomWidth: 1,
    borderBottomColor: AMBER,
    paddingBottom: 3,
    marginBottom: 8,
    marginTop: 16,
  },
  row2: { flexDirection: "row", gap: 0 },
  col2: { flex: 1 },
  field: { marginBottom: 7 },
  fieldLabel: {
    fontSize: 7.5,
    color: TEXT_MUTED,
    marginBottom: 1.5,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  fieldValue: { fontSize: 9.5, color: TEXT_DARK, fontFamily: "Helvetica-Bold" },
  highlightBox: {
    backgroundColor: "#fffbeb",
    borderWidth: 1,
    borderColor: AMBER,
    borderRadius: 4,
    padding: 10,
    marginTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  highlightLabel: { fontSize: 9, color: AMBER_DARK, fontFamily: "Helvetica-Bold" },
  highlightValue: { fontSize: 16, fontFamily: "Helvetica-Bold", color: AMBER },
  clause: { marginBottom: 7 },
  clauseTitle: { fontSize: 9, fontFamily: "Helvetica-Bold", color: TEXT, marginBottom: 2 },
  clauseText: { fontSize: 8.5, color: TEXT, lineHeight: 1.5 },
  sigRow: { flexDirection: "row", gap: 20, marginTop: 8 },
  sigBox: { flex: 1, borderTopWidth: 1, borderTopColor: BORDER, paddingTop: 6 },
  sigLabel: { fontSize: 8, color: TEXT_MUTED, marginBottom: 4 },
  sigName: { fontSize: 9, fontFamily: "Helvetica-Bold", color: TEXT_DARK },
  sigDateLine: {
    fontSize: 8,
    color: TEXT_MUTED,
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: BORDER,
    paddingTop: 4,
  },
  footer: {
    position: "absolute",
    bottom: 20,
    left: 44,
    right: 44,
    borderTopWidth: 1,
    borderTopColor: BORDER,
    paddingTop: 6,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  footerText: { fontSize: 7, color: TEXT_MUTED },
});
function formatLongDate(date) {
  return new Date(date).toLocaleDateString("en-AE", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}
function formatAed(amount) {
  return new Intl.NumberFormat("en-AE", {
    style: "currency",
    currency: "AED",
    maximumFractionDigits: 2,
  }).format(amount);
}
function ordinal(day) {
  const suffixes = ["th", "st", "nd", "rd"];
  const lastTwoDigits = day % 100;
  return day + (suffixes[(lastTwoDigits - 20) % 10] || suffixes[lastTwoDigits] || suffixes[0]);
}
export function ContractDocument({ data }) {
  const isYearly = data.contractType === "yearly";
  const monthlyVat = data.lease.rentAmount * data.lease.vatRate;
  const monthlyTotal = data.lease.rentAmount + monthlyVat;
  const yearlyTotal = 12 * monthlyTotal;
  return (
    <Document
      title={`${isYearly ? "Annual" : "Monthly"} Tenancy Agreement — ${data.tenant.firstName} ${data.tenant.lastName}`}
      author="Swiss Property Management"
    >
      <Page size="A4" style={styles.page}>
        <View style={styles.topBar} />
        <View style={styles.header}>
          <Image src={LOGO_PATH} style={styles.logo} />
          <View style={styles.headerRight}>
            <Text style={styles.docTitle}>TENANCY AGREEMENT</Text>
            <Text style={styles.docSubTitle}>
              {isYearly ? "Annual Rental Contract" : "Monthly Rental Contract"}
            </Text>
            <Text style={styles.contractRef}>
              {"Ref: "}
              {data.contractRef}
            </Text>
            <Text style={[styles.contractRef, { marginTop: 2, fontFamily: "Helvetica" }]}>
              {"Generated: "}
              {formatLongDate(data.generatedDate)}
            </Text>
          </View>
        </View>
        <View style={styles.body}>
          <Text style={styles.sectionTitle}>1. Parties</Text>
          <View style={styles.row2}>
            <View style={styles.col2}>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Landlord / Lessor</Text>
                <Text style={styles.fieldValue}>{data.landlord.name}</Text>
              </View>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Address</Text>
                <Text style={styles.fieldValue}>{data.landlord.address}</Text>
              </View>
            </View>
            <View style={styles.col2}>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Tenant / Lessee</Text>
                <Text style={styles.fieldValue}>
                  {data.tenant.firstName} {data.tenant.lastName}
                </Text>
              </View>
              {data.tenant.emiratesId && (
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>Emirates ID / Passport</Text>
                  <Text style={styles.fieldValue}>{data.tenant.emiratesId}</Text>
                </View>
              )}
              {data.tenant.phone && (
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>Contact</Text>
                  <Text style={styles.fieldValue}>{data.tenant.phone}</Text>
                </View>
              )}
            </View>
          </View>
          <Text style={styles.sectionTitle}>2. Leased Premises</Text>
          <View style={styles.row2}>
            <View style={styles.col2}>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Property</Text>
                <Text style={styles.fieldValue}>{data.unit.property.name}</Text>
              </View>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Address</Text>
                <Text style={styles.fieldValue}>
                  {data.unit.property.street}
                  {", "}
                  {data.unit.property.city}
                </Text>
                <Text style={[styles.fieldValue, { fontSize: 8.5 }]}>
                  {data.unit.property.emirate}
                  {", "}
                  {data.unit.property.country}
                </Text>
              </View>
            </View>
            <View style={styles.col2}>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Unit Number</Text>
                <Text style={styles.fieldValue}>
                  {data.unit.unitNumber}
                  {data.unit.floor !== null ? ` (Floor ${data.unit.floor})` : ""}
                </Text>
              </View>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Unit Type</Text>
                <Text style={styles.fieldValue}>{data.unit.type.replace(/_/g, " ")}</Text>
              </View>
              {data.unit.sizeSqm && (
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>Size</Text>
                  <Text style={styles.fieldValue}>
                    {data.unit.sizeSqm}
                    {" sqm"}
                  </Text>
                </View>
              )}
            </View>
          </View>
          <Text style={styles.sectionTitle}>3. Lease Terms</Text>
          <View style={styles.row2}>
            <View style={styles.col2}>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Commencement Date</Text>
                <Text style={styles.fieldValue}>{formatLongDate(data.lease.startDate)}</Text>
              </View>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Lease Type</Text>
                <Text style={styles.fieldValue}>{isYearly ? "Fixed Term — Annual" : "Month-to-Month"}</Text>
              </View>
            </View>
            <View style={styles.col2}>
              {data.lease.endDate ? (
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>Expiry Date</Text>
                  <Text style={styles.fieldValue}>{formatLongDate(data.lease.endDate)}</Text>
                </View>
              ) : (
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>Notice Period</Text>
                  <Text style={styles.fieldValue}>30 days written notice</Text>
                </View>
              )}
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Payment Due</Text>
                <Text style={styles.fieldValue}>
                  {isYearly
                    ? "12 monthly installments, each due on the " +
                      ordinal(data.lease.paymentDueDay) +
                      " of the month"
                    : ordinal(data.lease.paymentDueDay) + " of each month"}
                </Text>
              </View>
            </View>
          </View>
          <View style={styles.highlightBox}>
            <View>
              <Text style={styles.highlightLabel}>{isYearly ? "Annual Rent" : "Monthly Rent"}</Text>
              {isYearly ? (
                <Text style={[styles.fieldLabel, { marginTop: 3 }]}>
                  {formatAed(monthlyTotal)}
                  {" / month × 12 months"}
                  {data.lease.vatRate > 0 ? ` (incl. ${100 * data.lease.vatRate}% VAT)` : ""}
                </Text>
              ) : data.lease.vatRate > 0 ? (
                <Text style={[styles.fieldLabel, { marginTop: 3 }]}>
                  {"Base: "}
                  {formatAed(data.lease.rentAmount)}
                  {" + "}
                  {100 * data.lease.vatRate}
                  {"% VAT: "}
                  {formatAed(monthlyVat)}
                </Text>
              ) : null}
            </View>
            <Text style={styles.highlightValue}>{isYearly ? formatAed(yearlyTotal) : formatAed(monthlyTotal)}</Text>
          </View>
          {data.lease.depositAmount && (
            <View style={[styles.field, { marginTop: 8 }]}>
              <Text style={styles.fieldLabel}>Security Deposit</Text>
              <Text style={styles.fieldValue}>{formatAed(data.lease.depositAmount)}</Text>
            </View>
          )}
          <Text style={styles.sectionTitle}>4. Terms & Conditions</Text>
          {[
            [
              "4.1 Rent Payment",
              isYearly
                ? `The Tenant shall pay the annual rent of ${formatAed(yearlyTotal)} in 12 equal monthly installments of ${formatAed(monthlyTotal)} each, due on or before the ${ordinal(data.lease.paymentDueDay)} day of each calendar month. Late payments may attract a late fee as outlined in UAE Law No. 26 of 2007 (as amended).`
                : `The Tenant shall pay the monthly rent of ${formatAed(monthlyTotal)} on or before the ${ordinal(data.lease.paymentDueDay)} day of each calendar month. Late payments may attract a late fee as outlined in UAE Law No. 26 of 2007 (as amended).`,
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
              `A security deposit of ${data.lease.depositAmount ? formatAed(data.lease.depositAmount) : "as agreed"} is held against damages beyond normal wear and tear. The deposit shall be returned within 30 days of vacating the premises following satisfactory inspection.`,
            ],
            [
              "4.6 Termination",
              isYearly
                ? `This lease is fixed for one year and shall expire on ${data.lease.endDate ? formatLongDate(data.lease.endDate) : "the agreed end date"}. Early termination requires mutual written consent. Either party must provide 90 days written notice of non-renewal prior to the expiry date.`
                : "Either party may terminate this month-to-month agreement by providing 30 days written notice. The Landlord reserves the right to terminate upon violation of any terms herein.",
            ],
            [
              "4.7 Governing Law",
              "This agreement is governed by UAE Federal Law No. 5 of 1985 (Civil Transactions Law), UAE Federal Law No. 26 of 2007 on Regulating Relationship between Landlords and Tenants, and the applicable Emirate rental laws and resolutions.",
            ],
          ].map(([label, value]) => (
            <View key={label} style={styles.clause}>
              <Text style={styles.clauseTitle}>{label}</Text>
              <Text style={styles.clauseText}>{value}</Text>
            </View>
          ))}
          <Text style={styles.sectionTitle}>5. Signatures</Text>
          <Text style={[styles.clauseText, { marginBottom: 12 }]}>
            Both parties confirm they have read and agree to all terms of this tenancy agreement.
          </Text>
          <View style={styles.sigRow}>
            <View style={styles.sigBox}>
              <Text style={styles.sigLabel}>Landlord / Authorised Representative</Text>
              <Text style={styles.sigName}>{data.landlord.name}</Text>
              <Text style={styles.sigDateLine}>Signature & Date: _______________________</Text>
            </View>
            <View style={styles.sigBox}>
              <Text style={styles.sigLabel}>Tenant</Text>
              <Text style={styles.sigName}>
                {data.tenant.firstName} {data.tenant.lastName}
              </Text>
              <Text style={styles.sigDateLine}>Signature & Date: _______________________</Text>
            </View>
          </View>
        </View>
        <View style={styles.footer} fixed={true}>
          <Text style={styles.footerText}>
            {data.unit.property.name}
            {" · Unit "}
            {data.unit.unitNumber}
            {" · Ref: "}
            {data.contractRef}
          </Text>
          <Text
            style={styles.footerText}
            render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`}
          />
        </View>
      </Page>
    </Document>
  );
}

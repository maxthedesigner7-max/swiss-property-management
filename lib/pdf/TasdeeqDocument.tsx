import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import path from "path";
const LOGO_PATH = path.join(process.cwd(), "public", "logo_cropped.png");
const GREEN = "#059669";
const GREEN_DARK = "#065f46";
const GREEN_LIGHT = "#ecfdf5";
const AMBER = "#d97706";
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
  topBar: { backgroundColor: GREEN, height: 5 },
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
  docTitle: { fontSize: 17, fontFamily: "Helvetica-Bold", color: GREEN, letterSpacing: 0.5 },
  docSubTitle: { fontSize: 8.5, color: TEXT_MUTED, marginTop: 3, letterSpacing: 0.3 },
  contractRef: { fontSize: 8, color: TEXT, marginTop: 8, fontFamily: "Helvetica-Bold" },
  certBox: {
    backgroundColor: GREEN_LIGHT,
    borderWidth: 1.5,
    borderColor: GREEN,
    borderRadius: 5,
    padding: 14,
    marginHorizontal: 44,
    marginTop: 16,
    alignItems: "center",
  },
  certLabel: {
    fontSize: 8,
    color: GREEN_DARK,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 5,
  },
  certNumber: { fontSize: 22, fontFamily: "Helvetica-Bold", color: GREEN, letterSpacing: 1.5 },
  certSub: { fontSize: 8, color: TEXT_MUTED, marginTop: 5 },
  body: { paddingHorizontal: 44, paddingTop: 14 },
  sectionTitle: {
    fontSize: 9.5,
    fontFamily: "Helvetica-Bold",
    color: GREEN_DARK,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    borderBottomWidth: 1,
    borderBottomColor: GREEN,
    paddingBottom: 3,
    marginBottom: 8,
    marginTop: 14,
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
  statusRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 4 },
  statusDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: GREEN },
  statusText: { fontSize: 9, fontFamily: "Helvetica-Bold", color: GREEN },
  validityBar: {
    backgroundColor: GREEN_LIGHT,
    borderWidth: 1,
    borderColor: GREEN,
    borderRadius: 4,
    padding: 10,
    marginTop: 12,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  validityLabel: {
    fontSize: 8,
    color: GREEN_DARK,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 3,
  },
  validityDate: { fontSize: 11, fontFamily: "Helvetica-Bold", color: GREEN },
  validityDivider: { width: 1, backgroundColor: GREEN, opacity: 0.3 },
  noteBox: {
    borderLeftWidth: 3,
    borderLeftColor: AMBER,
    paddingLeft: 10,
    paddingVertical: 6,
    backgroundColor: "#fffbeb",
    marginTop: 12,
  },
  noteTitle: { fontSize: 8.5, fontFamily: "Helvetica-Bold", color: AMBER, marginBottom: 3 },
  noteText: { fontSize: 8, color: TEXT, lineHeight: 1.5 },
  sigRow: { flexDirection: "row", gap: 20, marginTop: 12 },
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
  stampArea: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 2,
    borderColor: GREEN,
    opacity: 0.4,
    alignItems: "center",
    justifyContent: "center",
    margin: "auto",
    marginTop: 16,
  },
  stampText: { fontSize: 7, color: GREEN, textAlign: "center", fontFamily: "Helvetica-Bold" },
});
function formatLongDate(date) {
  return date
    ? new Date(date).toLocaleDateString("en-AE", { day: "2-digit", month: "long", year: "numeric" })
    : "—";
}
function formatAed(amount) {
  return new Intl.NumberFormat("en-AE", {
    style: "currency",
    currency: "AED",
    maximumFractionDigits: 2,
  }).format(amount);
}
export function TasdeeqDocument({ data }) {
  const registrationNumber = data.ejariNumber ?? data.tawtheeqNumber ?? "PENDING";
  const monthlyTotal = data.lease.rentAmount * (1 + data.lease.vatRate);
  return (
    <Document
      title={`Tasdeeq Certificate — ${data.tenant.firstName} ${data.tenant.lastName}`}
      author="Swiss Property Management"
    >
      <Page size="A4" style={styles.page}>
        <View style={styles.topBar} />
        <View style={styles.header}>
          <Image src={LOGO_PATH} style={styles.logo} />
          <View style={styles.headerRight}>
            <Text style={styles.docTitle}>TASDEEQ CERTIFICATE</Text>
            <Text style={styles.docSubTitle}>Annual Tenancy Registration</Text>
            <Text style={styles.contractRef}>
              {"Generated: "}
              {formatLongDate(data.generatedDate)}
            </Text>
          </View>
        </View>
        <View style={styles.certBox}>
          <Text style={styles.certLabel}>
            {data.ejariNumber
              ? "Ejari Registration Number"
              : data.tawtheeqNumber
                ? "Tawtheeq Number"
                : "Registration Reference"}
          </Text>
          <Text style={styles.certNumber}>{registrationNumber}</Text>
          {data.ejariNumber && data.tawtheeqNumber && (
            <Text style={styles.certSub}>
              {"Tawtheeq: "}
              {data.tawtheeqNumber}
            </Text>
          )}
          <View style={styles.statusRow}>
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor:
                    data.status === "ACTIVE" || data.status === "REGISTERED" ? GREEN : "#f59e0b",
                },
              ]}
            />
            <Text
              style={[
                styles.statusText,
                { color: data.status === "ACTIVE" || data.status === "REGISTERED" ? GREEN : "#d97706" },
              ]}
            >
              {data.status}
            </Text>
          </View>
        </View>
        <View style={styles.body}>
          <Text style={styles.sectionTitle}>Parties</Text>
          <View style={styles.row2}>
            <View style={styles.col2}>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Landlord</Text>
                <Text style={styles.fieldValue}>{data.landlord.name}</Text>
                <Text style={[styles.fieldValue, { fontSize: 8, fontFamily: "Helvetica" }]}>
                  {data.landlord.address}
                </Text>
              </View>
            </View>
            <View style={styles.col2}>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Tenant</Text>
                <Text style={styles.fieldValue}>
                  {data.tenant.firstName} {data.tenant.lastName}
                </Text>
                {data.tenant.emiratesId && (
                  <Text style={[styles.fieldValue, { fontSize: 8, fontFamily: "Helvetica" }]}>
                    {"Emirates ID: "}
                    {data.tenant.emiratesId}
                  </Text>
                )}
              </View>
            </View>
          </View>
          <Text style={styles.sectionTitle}>Registered Property</Text>
          <View style={styles.row2}>
            <View style={styles.col2}>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Property</Text>
                <Text style={styles.fieldValue}>{data.unit.property.name}</Text>
              </View>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Address</Text>
                <Text style={styles.fieldValue}>{data.unit.property.street}</Text>
                <Text style={[styles.fieldValue, { fontSize: 8.5 }]}>
                  {data.unit.property.city}
                  {", "}
                  {data.unit.property.emirate}
                </Text>
              </View>
            </View>
            <View style={styles.col2}>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Unit</Text>
                <Text style={styles.fieldValue}>
                  {data.unit.unitNumber}
                  {data.unit.floor !== null ? ` — Floor ${data.unit.floor}` : ""}
                </Text>
              </View>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Type</Text>
                <Text style={styles.fieldValue}>{data.type}</Text>
              </View>
            </View>
          </View>
          <Text style={styles.sectionTitle}>Registration Validity</Text>
          <View style={styles.validityBar}>
            <View>
              <Text style={styles.validityLabel}>Registered Date</Text>
              <Text style={styles.validityDate}>{formatLongDate(data.registeredDate)}</Text>
            </View>
            <View style={styles.validityDivider} />
            <View>
              <Text style={styles.validityLabel}>Lease Start</Text>
              <Text style={styles.validityDate}>{formatLongDate(data.lease.startDate)}</Text>
            </View>
            <View style={styles.validityDivider} />
            <View>
              <Text style={styles.validityLabel}>Expiry Date</Text>
              <Text style={[styles.validityDate, { color: AMBER }]}>
                {formatLongDate(data.expiryDate ?? data.lease.endDate)}
              </Text>
            </View>
          </View>
          <Text style={styles.sectionTitle}>Rental Details</Text>
          <View style={styles.row2}>
            <View style={styles.col2}>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Monthly Rent</Text>
                <Text style={styles.fieldValue}>{formatAed(monthlyTotal)}</Text>
              </View>
            </View>
            <View style={styles.col2}>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Annual Rent</Text>
                <Text style={styles.fieldValue}>{formatAed(12 * monthlyTotal)}</Text>
              </View>
            </View>
          </View>
          <View style={styles.noteBox}>
            <Text style={styles.noteTitle}>Important Notice</Text>
            <Text style={styles.noteText}>
              This certificate confirms the registration of the tenancy contract as required under
              UAE law. Ejari registration is mandatory in the Emirate of Dubai under Law No. 26 of
              2007. Tawtheeq registration applies to Abu Dhabi tenancies under Law No. 20 of 2006.
              This document serves as proof of official registration and should be retained by both
              parties. For renewal enquiries, please contact the property management office at least
              60 days before expiry.
            </Text>
          </View>
          <View style={styles.stampArea}>
            <Text style={styles.stampText}>REGISTERED{"\n"}TENANCY</Text>
          </View>
          <Text style={[styles.sectionTitle, { marginTop: 14 }]}>Acknowledgement</Text>
          <View style={styles.sigRow}>
            <View style={styles.sigBox}>
              <Text style={styles.sigLabel}>Property Management</Text>
              <Text style={styles.sigName}>{data.landlord.name}</Text>
              <Text style={styles.sigDateLine}>Authorised Signature & Stamp: ___________</Text>
            </View>
            <View style={styles.sigBox}>
              <Text style={styles.sigLabel}>Tenant</Text>
              <Text style={styles.sigName}>
                {data.tenant.firstName} {data.tenant.lastName}
              </Text>
              <Text style={styles.sigDateLine}>Signature: ___________________________</Text>
            </View>
          </View>
        </View>
        <View style={styles.footer} fixed={true}>
          <Text style={styles.footerText}>
            {data.unit.property.name}
            {" · Unit "}
            {data.unit.unitNumber}
            {" · "}
            {data.ejariNumber ?? data.tawtheeqNumber ?? "—"}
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

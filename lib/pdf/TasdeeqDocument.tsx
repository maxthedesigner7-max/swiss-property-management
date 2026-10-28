// Reconstructed from the production build (module 359144).
import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import path from "path";
const d = path.join(process.cwd(), "public", "logo.png");
const c = "#059669";
const u = "#065f46";
const p = "#ecfdf5";
const h = "#d97706";
const x = "#111827";
const y = "#374151";
const f = "#6b7280";
const m = "#e5e7eb";
const g = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 9.5,
    color: x,
    backgroundColor: "#ffffff",
    paddingBottom: 60,
  },
  topBar: { backgroundColor: c, height: 5 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 44,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: m,
  },
  logo: { width: 160, height: 48, objectFit: "contain" },
  headerRight: { alignItems: "flex-end" },
  docTitle: { fontSize: 17, fontFamily: "Helvetica-Bold", color: c, letterSpacing: 0.5 },
  docSubTitle: { fontSize: 8.5, color: f, marginTop: 3, letterSpacing: 0.3 },
  contractRef: { fontSize: 8, color: y, marginTop: 8, fontFamily: "Helvetica-Bold" },
  certBox: {
    backgroundColor: p,
    borderWidth: 1.5,
    borderColor: c,
    borderRadius: 5,
    padding: 14,
    marginHorizontal: 44,
    marginTop: 16,
    alignItems: "center",
  },
  certLabel: {
    fontSize: 8,
    color: u,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 5,
  },
  certNumber: { fontSize: 22, fontFamily: "Helvetica-Bold", color: c, letterSpacing: 1.5 },
  certSub: { fontSize: 8, color: f, marginTop: 5 },
  body: { paddingHorizontal: 44, paddingTop: 14 },
  sectionTitle: {
    fontSize: 9.5,
    fontFamily: "Helvetica-Bold",
    color: u,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    borderBottomWidth: 1,
    borderBottomColor: c,
    paddingBottom: 3,
    marginBottom: 8,
    marginTop: 14,
  },
  row2: { flexDirection: "row", gap: 0 },
  col2: { flex: 1 },
  field: { marginBottom: 7 },
  fieldLabel: {
    fontSize: 7.5,
    color: f,
    marginBottom: 1.5,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  fieldValue: { fontSize: 9.5, color: x, fontFamily: "Helvetica-Bold" },
  statusRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 4 },
  statusDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: c },
  statusText: { fontSize: 9, fontFamily: "Helvetica-Bold", color: c },
  validityBar: {
    backgroundColor: p,
    borderWidth: 1,
    borderColor: c,
    borderRadius: 4,
    padding: 10,
    marginTop: 12,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  validityLabel: {
    fontSize: 8,
    color: u,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 3,
  },
  validityDate: { fontSize: 11, fontFamily: "Helvetica-Bold", color: c },
  validityDivider: { width: 1, backgroundColor: c, opacity: 0.3 },
  noteBox: {
    borderLeftWidth: 3,
    borderLeftColor: h,
    paddingLeft: 10,
    paddingVertical: 6,
    backgroundColor: "#fffbeb",
    marginTop: 12,
  },
  noteTitle: { fontSize: 8.5, fontFamily: "Helvetica-Bold", color: h, marginBottom: 3 },
  noteText: { fontSize: 8, color: y, lineHeight: 1.5 },
  sigRow: { flexDirection: "row", gap: 20, marginTop: 12 },
  sigBox: { flex: 1, borderTopWidth: 1, borderTopColor: m, paddingTop: 6 },
  sigLabel: { fontSize: 8, color: f, marginBottom: 4 },
  sigName: { fontSize: 9, fontFamily: "Helvetica-Bold", color: x },
  sigDateLine: {
    fontSize: 8,
    color: f,
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: m,
    paddingTop: 4,
  },
  footer: {
    position: "absolute",
    bottom: 20,
    left: 44,
    right: 44,
    borderTopWidth: 1,
    borderTopColor: m,
    paddingTop: 6,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  footerText: { fontSize: 7, color: f },
  stampArea: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 2,
    borderColor: c,
    opacity: 0.4,
    alignItems: "center",
    justifyContent: "center",
    margin: "auto",
    marginTop: 16,
  },
  stampText: { fontSize: 7, color: c, textAlign: "center", fontFamily: "Helvetica-Bold" },
});
function l(e) {
  return e
    ? new Date(e).toLocaleDateString("en-AE", { day: "2-digit", month: "long", year: "numeric" })
    : "—";
}
function s(e) {
  return new Intl.NumberFormat("en-AE", {
    style: "currency",
    currency: "AED",
    maximumFractionDigits: 2,
  }).format(e);
}
export function TasdeeqDocument({ data }) {
  const t = data.ejariNumber ?? data.tawtheeqNumber ?? "PENDING";
  const r = data.lease.rentAmount * (1 + data.lease.vatRate);
  return (
    <Document
      title={`Tasdeeq Certificate — ${data.tenant.firstName} ${data.tenant.lastName}`}
      author="Swiss Property Management"
    >
      <Page size="A4" style={g.page}>
        <View style={g.topBar} />
        <View style={g.header}>
          <Image src={d} style={g.logo} />
          <View style={g.headerRight}>
            <Text style={g.docTitle}>TASDEEQ CERTIFICATE</Text>
            <Text style={g.docSubTitle}>Annual Tenancy Registration</Text>
            <Text style={g.contractRef}>
              {"Generated: "}
              {l(data.generatedDate)}
            </Text>
          </View>
        </View>
        <View style={g.certBox}>
          <Text style={g.certLabel}>
            {data.ejariNumber
              ? "Ejari Registration Number"
              : data.tawtheeqNumber
                ? "Tawtheeq Number"
                : "Registration Reference"}
          </Text>
          <Text style={g.certNumber}>{t}</Text>
          {data.ejariNumber && data.tawtheeqNumber && (
            <Text style={g.certSub}>
              {"Tawtheeq: "}
              {data.tawtheeqNumber}
            </Text>
          )}
          <View style={g.statusRow}>
            <View
              style={[
                g.statusDot,
                {
                  backgroundColor:
                    data.status === "ACTIVE" || data.status === "REGISTERED" ? c : "#f59e0b",
                },
              ]}
            />
            <Text
              style={[
                g.statusText,
                { color: data.status === "ACTIVE" || data.status === "REGISTERED" ? c : "#d97706" },
              ]}
            >
              {data.status}
            </Text>
          </View>
        </View>
        <View style={g.body}>
          <Text style={g.sectionTitle}>Parties</Text>
          <View style={g.row2}>
            <View style={g.col2}>
              <View style={g.field}>
                <Text style={g.fieldLabel}>Landlord</Text>
                <Text style={g.fieldValue}>{data.landlord.name}</Text>
                <Text style={[g.fieldValue, { fontSize: 8, fontFamily: "Helvetica" }]}>
                  {data.landlord.address}
                </Text>
              </View>
            </View>
            <View style={g.col2}>
              <View style={g.field}>
                <Text style={g.fieldLabel}>Tenant</Text>
                <Text style={g.fieldValue}>
                  {data.tenant.firstName} {data.tenant.lastName}
                </Text>
                {data.tenant.emiratesId && (
                  <Text style={[g.fieldValue, { fontSize: 8, fontFamily: "Helvetica" }]}>
                    {"Emirates ID: "}
                    {data.tenant.emiratesId}
                  </Text>
                )}
              </View>
            </View>
          </View>
          <Text style={g.sectionTitle}>Registered Property</Text>
          <View style={g.row2}>
            <View style={g.col2}>
              <View style={g.field}>
                <Text style={g.fieldLabel}>Property</Text>
                <Text style={g.fieldValue}>{data.unit.property.name}</Text>
              </View>
              <View style={g.field}>
                <Text style={g.fieldLabel}>Address</Text>
                <Text style={g.fieldValue}>{data.unit.property.street}</Text>
                <Text style={[g.fieldValue, { fontSize: 8.5 }]}>
                  {data.unit.property.city}
                  {", "}
                  {data.unit.property.emirate}
                </Text>
              </View>
            </View>
            <View style={g.col2}>
              <View style={g.field}>
                <Text style={g.fieldLabel}>Unit</Text>
                <Text style={g.fieldValue}>
                  {data.unit.unitNumber}
                  {data.unit.floor !== null ? ` — Floor ${data.unit.floor}` : ""}
                </Text>
              </View>
              <View style={g.field}>
                <Text style={g.fieldLabel}>Type</Text>
                <Text style={g.fieldValue}>{data.type}</Text>
              </View>
            </View>
          </View>
          <Text style={g.sectionTitle}>Registration Validity</Text>
          <View style={g.validityBar}>
            <View>
              <Text style={g.validityLabel}>Registered Date</Text>
              <Text style={g.validityDate}>{l(data.registeredDate)}</Text>
            </View>
            <View style={g.validityDivider} />
            <View>
              <Text style={g.validityLabel}>Lease Start</Text>
              <Text style={g.validityDate}>{l(data.lease.startDate)}</Text>
            </View>
            <View style={g.validityDivider} />
            <View>
              <Text style={g.validityLabel}>Expiry Date</Text>
              <Text style={[g.validityDate, { color: h }]}>
                {l(data.expiryDate ?? data.lease.endDate)}
              </Text>
            </View>
          </View>
          <Text style={g.sectionTitle}>Rental Details</Text>
          <View style={g.row2}>
            <View style={g.col2}>
              <View style={g.field}>
                <Text style={g.fieldLabel}>Monthly Rent</Text>
                <Text style={g.fieldValue}>{s(r)}</Text>
              </View>
            </View>
            <View style={g.col2}>
              <View style={g.field}>
                <Text style={g.fieldLabel}>Annual Rent</Text>
                <Text style={g.fieldValue}>{s(12 * r)}</Text>
              </View>
            </View>
          </View>
          <View style={g.noteBox}>
            <Text style={g.noteTitle}>Important Notice</Text>
            <Text style={g.noteText}>
              This certificate confirms the registration of the tenancy contract as required under
              UAE law. Ejari registration is mandatory in the Emirate of Dubai under Law No. 26 of
              2007. Tawtheeq registration applies to Abu Dhabi tenancies under Law No. 20 of 2006.
              This document serves as proof of official registration and should be retained by both
              parties. For renewal enquiries, please contact the property management office at least
              60 days before expiry.
            </Text>
          </View>
          <View style={g.stampArea}>
            <Text style={g.stampText}>REGISTERED{"\n"}TENANCY</Text>
          </View>
          <Text style={[g.sectionTitle, { marginTop: 14 }]}>Acknowledgement</Text>
          <View style={g.sigRow}>
            <View style={g.sigBox}>
              <Text style={g.sigLabel}>Property Management</Text>
              <Text style={g.sigName}>{data.landlord.name}</Text>
              <Text style={g.sigDateLine}>Authorised Signature & Stamp: ___________</Text>
            </View>
            <View style={g.sigBox}>
              <Text style={g.sigLabel}>Tenant</Text>
              <Text style={g.sigName}>
                {data.tenant.firstName} {data.tenant.lastName}
              </Text>
              <Text style={g.sigDateLine}>Signature: ___________________________</Text>
            </View>
          </View>
        </View>
        <View style={g.footer} fixed={true}>
          <Text style={g.footerText}>
            {data.unit.property.name}
            {" · Unit "}
            {data.unit.unitNumber}
            {" · "}
            {data.ejariNumber ?? data.tawtheeqNumber ?? "—"}
          </Text>
          <Text
            style={g.footerText}
            render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`}
          />
        </View>
      </Page>
    </Document>
  );
}

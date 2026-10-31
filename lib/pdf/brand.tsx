import { Image, StyleSheet, Text, View } from "@react-pdf/renderer";
import path from "path";
import { type Company, formatTrn } from "@/lib/company";

/*
 * Swiss Properties letterhead for every generated PDF (receipts, tax invoices, contracts):
 * the wide logo, the Arabic company name and tagline, an orange rule, and a footer with the
 * contact details from Account > Company & VAT. Brand colours come from the logo.
 * The Arabic name is a high-resolution image (public/brand/arabic-name.png, rendered with
 * Noto Naskh Arabic) because the built-in PDF fonts have no Arabic glyphs.
 */

const PUBLIC = path.join(process.cwd(), "public");
export const BRAND_LOGO = path.join(PUBLIC, "logo_cropped.png");
export const BRAND_ARABIC_NAME = path.join(PUBLIC, "brand", "arabic-name.png");
export const BRAND_MARK = path.join(PUBLIC, "brand", "mark.png");

export const BRAND = {
  orange: "#E37016",
  orangeDark: "#B4560E",
  orangeSoft: "#FDF3EA",
  orangeLine: "#F2C8A2",
  ink: "#16181D",
  text: "#374151",
  muted: "#6B7280",
  border: "#E3E5E8",
  panel: "#F7F7F6",
  green: "#15803D",
  greenSoft: "#ECFDF3",
  red: "#B91C1C",
};

export const TAGLINE = "The Peak of Luxury Living.";

/** Page padding that leaves room for the fixed letterhead and footer. */
export const PAGE_PADDING = { paddingTop: 30, paddingBottom: 78, paddingHorizontal: 40 };

const styles = StyleSheet.create({
  letterhead: { marginBottom: 14 },
  letterheadRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  logo: { width: 158, height: 39 },
  rightBlock: { alignItems: "flex-end" },
  arabic: { width: 122, height: 17.5 },
  legalName: { fontFamily: "Helvetica-Bold", fontSize: 7.5, letterSpacing: 1.4, color: BRAND.ink, marginTop: 5 },
  tagline: { fontFamily: "Times-BoldItalic", fontSize: 9, color: BRAND.orange, marginTop: 2 },
  rule: { height: 2, backgroundColor: BRAND.orange, marginTop: 10 },
  ruleThin: { height: 0.6, backgroundColor: BRAND.ink, marginTop: 1.5, opacity: 0.85 },
  footer: { position: "absolute", left: 40, right: 40, bottom: 22 },
  footerRule: { height: 1, backgroundColor: BRAND.orange, marginBottom: 6 },
  footerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", gap: 12 },
  footerLine: { fontSize: 7.5, color: BRAND.muted, marginBottom: 1.5 },
  footerStrong: { fontSize: 7.5, color: BRAND.ink, fontFamily: "Helvetica-Bold", marginBottom: 1.5 },
  footerRight: { alignItems: "flex-end" },
  watermark: { position: "absolute", top: 300, left: 172, width: 250, height: 193, opacity: 0.035 },
});

/** The letterhead at the top of every page (fixed: repeats on each page). */
export function Letterhead({ company }: { company: Company }) {
  return (
    <View style={styles.letterhead} fixed={true}>
      <View style={styles.letterheadRow}>
        <Image src={BRAND_LOGO} style={styles.logo} />
        <View style={styles.rightBlock}>
          <Image src={BRAND_ARABIC_NAME} style={styles.arabic} />
          <Text style={styles.legalName}>{company.legalName.toUpperCase()}</Text>
          <Text style={styles.tagline}>{TAGLINE}</Text>
        </View>
      </View>
      <View style={styles.rule} />
      <View style={styles.ruleThin} />
    </View>
  );
}

/** Faint brand mark behind the page content (contracts). */
export function Watermark() {
  return <Image src={BRAND_MARK} style={styles.watermark} fixed={true} />;
}

/** Footer on every page: contact details, TRN when VAT registered, reference and page numbers. */
export function DocFooter({ company, reference }: { company: Company; reference?: string | null }) {
  const contact = [company.phone && `Tel ${company.phone}`, company.email, company.website].filter(Boolean).join("   ·   ");
  return (
    <View style={styles.footer} fixed={true}>
      <View style={styles.footerRule} />
      <View style={styles.footerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.footerStrong}>{company.legalName}</Text>
          <Text style={styles.footerLine}>{company.address}</Text>
          <Text style={styles.footerLine}>
            {contact}
            {company.vatRegistered && company.trn ? `   ·   TRN ${formatTrn(company.trn)}` : ""}
          </Text>
        </View>
        <View style={styles.footerRight}>
          {reference ? <Text style={styles.footerStrong}>{reference}</Text> : null}
          <Text style={styles.footerLine} render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
        </View>
      </View>
    </View>
  );
}

export function formatAed(amount: number) {
  return `AED ${amount.toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatMoney(amount: number) {
  return amount.toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** "01 November 2026" in UAE time. */
export function longDate(value: Date | string | null | undefined) {
  return value
    ? new Date(value).toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric", timeZone: "Asia/Dubai" })
    : "—";
}

/** "01 Nov 2026" in UAE time. */
export function shortDate(value: Date | string | null | undefined) {
  return value
    ? new Date(value).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Dubai" })
    : "—";
}

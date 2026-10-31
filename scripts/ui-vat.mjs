// Browser checks for the VAT screens: Account > Company & VAT, Accounting > VAT, the lease and
// tenant forms, a VAT bill's payment page (with VAT switched on for a moment), phone widths,
// screen-reader names and text contrast in light and dark mode. Local only; leaves no data behind.
// Usage: set -a; . ./.env.local; set +a; node scripts/ui-vat.mjs [http://localhost:3100]
import { createRequire } from "node:module";
import { chromium } from "playwright";

const require = createRequire(import.meta.url);
const BASE = process.argv[2] ?? "http://localhost:3100";
if (!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(BASE) || !/localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL ?? "")) {
  console.error("Refusing to run: both the app URL and DATABASE_URL must point at localhost.");
  process.exit(2);
}
const EMAIL = process.env.SMOKE_EMAIL ?? "admin@swissproperties.net";
const PASSWORD = process.env.SMOKE_PASSWORD ?? "LocalTest123!";
const { Client: PgClient } = require("pg");
const db = new PgClient({ connectionString: process.env.DATABASE_URL.replace(/\?schema=public$/, "") });
await db.connect();
const sql = async (text, params) => (await db.query(text, params)).rows;

const results = [];
const record = (name, ok, info = "") => {
  results.push({ name, ok });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${info ? "  — " + info : ""}`);
};
const randomIp = () => `127.${1 + Math.floor(Math.random() * 250)}.${1 + Math.floor(Math.random() * 250)}.${1 + Math.floor(Math.random() * 250)}`;
const axeSource = require("node:fs").readFileSync(new URL("../node_modules/axe-core/axe.min.js", import.meta.url), "utf8");

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, extraHTTPHeaders: { "x-real-ip": randomIp() } });
const page = await context.newPage();
const pageErrors = [];
page.on("pageerror", (e) => pageErrors.push(`${new URL(page.url()).pathname}: ${e.message.split("\n")[0].slice(0, 120)}`));
const settle = (p = page) => p.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
await page.goto(BASE + "/login");
await page.fill("#email", EMAIL);
await page.fill("#password", PASSWORD);
await page.click('button[type="submit"]');
await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 15000 }).catch(() => {});
await context.addCookies([{ name: "active-brand", value: "SWISS_PROPERTIES", url: BASE }]);
const api = async (method, path, body) => {
  const response = await page.request.fetch(BASE + path, { method, data: body, headers: { "x-real-ip": randomIp() } });
  return { status: response.status(), json: await response.json().catch(() => null) };
};
const audit = async (rules) => {
  await page.addScriptTag({ content: axeSource });
  return page.evaluate(async (r) => (await window.axe.run(document, { runOnly: r })).violations.reduce((n, v) => n + v.nodes.length, 0), rules);
};

// --- VAT off (the state until the TRN is issued)
await page.goto(BASE + "/account?tab=company");
await settle();
const accountText = await page.locator("main").innerText();
record("Account opens on Company & VAT from ?tab=company", accountText.includes("VAT registration"));
record("VAT-off banner is shown", /VAT is off/.test(accountText));
record("company phone is the real number", (await page.inputValue("#company-phone")) === "+971 55 187 2442");
record("Company & VAT controls have names", (await audit(["button-name", "link-name", "label", "select-name"])) === 0);

await page.goto(BASE + "/accounting?tab=vat");
await settle();
const vatText = await page.locator("main").innerText();
record("Accounting opens on the VAT tab from ?tab=vat", /VAT return \(VAT 201 layout\)/.test(vatText));
record("VAT tab explains VAT is not switched on", /VAT is not switched on yet/.test(vatText));
record("working sheet download link", (await page.locator('a[href*="/api/vat/return"][href*="format=csv"]').count()) === 1);

await page.goto(BASE + "/leases/new");
await settle();
record("lease form asks for the VAT treatment", (await page.getByRole("combobox", { name: "VAT treatment" }).count()) === 1);
await page.goto(BASE + "/tenants/new");
await settle();
record("tenant form has company billing details", (await page.locator("#tenant-form-trn").count()) === 1 && (await page.locator("#tenant-form-companyName").count()) === 1);

// --- VAT on: a temporary office lease with a tax invoice (removed afterwards)
const [original] = await sql(`select count(*)::int as n from "CompanySettings"`);
const invoicesBefore = (await sql(`select count(*)::int as n from "TaxInvoice"`))[0].n;
const snapshot = await sql(`select id, amount, "netAmount", "vatAmount", "vatRate", "vatTreatment" from "Payment"`);
const stamp = Date.now().toString().slice(-6);
const firstOfLastMonth = (() => {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1)).toISOString().slice(0, 10);
})();
const company = (await api("GET", "/api/settings/company")).json;
const base = { legalName: company.legalName, address: company.address, phone: company.phone, email: company.email, website: company.website, vatReturnPeriod: "QUARTERLY", vatPeriodStartMonth: 1 };
let propertyId;
let tenantId;
try {
  if (original.n > 0 || invoicesBefore > 0) {
    record("local DB has no VAT settings or tax invoices yet (needed for the VAT-on checks)", false);
  } else {
    await api("PUT", "/api/settings/company", { ...base, vatRegistered: true, trn: "100123456700003", vatEffectiveDate: firstOfLastMonth });
    const property = (await api("POST", "/api/properties", { name: `UI-VAT Offices ${stamp}`, street: "1 Test St", city: "Ajman", emirate: "Ajman", zip: "00000", type: "OFFICE", brand: "SWISS_PROPERTIES" })).json;
    propertyId = property.id;
    const unit = (await api("POST", "/api/units", { propertyId, unitNumber: `V-${stamp}`, type: "OFFICE", rentAmount: 8000 })).json;
    const tenant = (await api("POST", "/api/tenants", { firstName: "Ui", lastName: `Vat${stamp}`, companyName: `UI-VAT Trading ${stamp}` })).json;
    tenantId = tenant.id;
    const lease = (await api("POST", "/api/leases", { tenantId, unitId: unit.id, startDate: firstOfLastMonth, rentAmount: 8000, vatTreatment: "STANDARD" })).json;
    const [bill] = await sql(`select id from "Payment" where "leaseId" = $1 order by "dueDate" limit 1`, [lease.id]);
    await api("GET", `/api/payments/${bill.id}/tax-invoice`);

    await page.goto(`${BASE}/payments/${bill.id}`);
    await settle();
    await page.waitForTimeout(800);
    const billText = await page.locator("main").innerText();
    record("payment page shows the VAT split", /Amount excl\. VAT[\s\S]*8,000\.00[\s\S]*VAT 5%[\s\S]*400\.00/.test(billText), billText.slice(0, 200).replace(/\s+/g, " "));
    record("payment page shows the tax invoice", /Tax invoice\s+INV-\d{4}-\d{5}/.test(billText));
    record("an invoiced bill has no Delete button", (await page.getByRole("button", { name: /Delete/ }).count()) === 0);
    await page.getByRole("button", { name: /Issue credit note/ }).click();
    record("credit note dialog opens with the net amount", (await page.inputValue("#credit-amount")) === "8000");
    await page.keyboard.press("Escape");

    for (const theme of ["light", "dark"]) {
      await page.evaluate((t) => localStorage.setItem("theme", t), theme);
      let failing = 0;
      const where = [];
      for (const p of ["/account?tab=company", "/accounting?tab=vat", `/payments/${bill.id}`]) {
        await page.goto(BASE + p);
        await settle();
        await page.waitForTimeout(900);
        const n = await audit(["color-contrast"]);
        failing += n;
        if (n) where.push(`${p}: ${n}`);
      }
      record(`VAT screens are readable (contrast) in ${theme} mode`, failing === 0, where.join(", "));
    }
    await page.evaluate(() => localStorage.setItem("theme", "light"));

    const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, extraHTTPHeaders: { "x-real-ip": randomIp() } });
    await phone.context().addCookies(await context.cookies());
    for (const p of ["/account?tab=company", "/accounting?tab=vat", `/payments/${bill.id}`, "/leases/new", "/tenants/new"]) {
      await phone.goto(BASE + p);
      await settle(phone);
      const overflow = await phone.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      record(`phone: ${p.replace(bill.id, ":id")} fits the screen`, overflow <= 1, `${overflow}px wider`);
    }
    await phone.close();
  }
} finally {
  await sql(`delete from "TaxCreditNote" where "invoiceId" in (select id from "TaxInvoice" where "recipientName" like 'UI-VAT%')`);
  await sql(`delete from "TaxInvoice" where "recipientName" like 'UI-VAT%'`);
  if (invoicesBefore === 0) await sql(`delete from "DocumentCounter"`);
  if (original.n === 0) {
    await api("PUT", "/api/settings/company", { ...base, vatRegistered: false, trn: null, vatEffectiveDate: null });
    await sql(`delete from "CompanySettings"`);
  }
  for (const b of snapshot) {
    await sql(`update "Payment" set amount = $2, "netAmount" = $3, "vatAmount" = $4, "vatRate" = $5, "vatTreatment" = $6 where id = $1`, [b.id, b.amount, b.netAmount, b.vatAmount, b.vatRate, b.vatTreatment]);
  }
  if (propertyId) await sql(`delete from "Property" where id = $1`, [propertyId]);
  if (tenantId) await sql(`delete from "Tenant" where id = $1`, [tenantId]);
}

record("no page errors", pageErrors.length === 0, pageErrors.slice(0, 3).join(" | "));
await browser.close();
await db.end();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} VAT UI checks passed`);
process.exit(failed.length ? 1 : 0);

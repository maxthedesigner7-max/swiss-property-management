// Browser check of the payment screens against a LOCAL instance (default http://localhost:3100):
// part payment dialog, confirmation before un-paying, "Mark Paid" with a chosen date, and the
// bulk "Mark Pending" confirmation. Creates its own "UI-TEST" records and removes them.
//   set -a; . ./.env.local; set +a; node scripts/ui-payments.mjs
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
const bill = async (id) =>
  (
    await db.query(
      `select status, "amountPaid"::float as "amountPaid", to_char("paidDate", 'YYYY-MM-DD') as paid, method from "Payment" where id = $1`,
      [id],
    )
  ).rows[0];

const results = [];
const record = (name, ok, info = "") => {
  results.push({ name, ok });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${info ? "  — " + info : ""}`);
};
// The date the browser shows as "today" (its own time zone; the dialogs default to it).
const localToday = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};
const day = (offset = 0) => {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + offset)).toISOString().slice(0, 10);
};
const monthStart = (offset = 0) => {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offset, 1)).toISOString().slice(0, 10);
};

const browser = await chromium.launch();
const clientIp = `127.${1 + Math.floor(Math.random() * 250)}.${1 + Math.floor(Math.random() * 250)}.${1 + Math.floor(Math.random() * 250)}`;
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, extraHTTPHeaders: { "x-real-ip": clientIp } });
const page = await context.newPage();
const pageErrors = [];
page.on("pageerror", (e) => pageErrors.push(e.message.split("\n")[0].slice(0, 160)));
const settle = () => page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});

await page.goto(BASE + "/login");
await page.fill("#email", EMAIL);
await page.fill("#password", PASSWORD);
await page.click('button[type="submit"]');
await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 15000 }).catch(() => {});
await context.addCookies([{ name: "active-brand", value: "SWISS_PROPERTIES", url: BASE }]);

// Test data: two yearly leases, so each tenant has exactly one bill (due at the start of this month).
const stamp = Date.now().toString().slice(-6);
const api = async (method, path, data) => (await page.request.fetch(BASE + path, { method, data })).json();
const property = await api("POST", "/api/properties", {
  name: `UI-TEST Pay ${stamp}`,
  street: "3 Test Street",
  city: "Ajman",
  emirate: "Ajman",
  zip: "00000",
  type: "APARTMENT",
  brand: "SWISS_PROPERTIES",
});
const makeBill = async (name) => {
  const unit = await api("POST", "/api/units", { propertyId: property.id, unitNumber: `U${name}-${stamp}`, type: "STUDIO", rentAmount: 1000 });
  const tenant = await api("POST", "/api/tenants", { firstName: "UI", lastName: `${name}${stamp}` });
  const lease = await api("POST", "/api/leases", {
    tenantId: tenant.id,
    unitId: unit.id,
    startDate: monthStart(0),
    endDate: new Date(Date.parse(monthStart(12)) - 864e5).toISOString().slice(0, 10),
    rentAmount: 1000,
    installmentsPerYear: 1,
  });
  const payments = (await api("GET", `/api/payments?leaseId=${lease.id}`)).data;
  return { tenant, id: payments[0].id };
};
const detailBill = await makeBill("Detail");
const listBill = await makeBill("List");
record("test bills created", !!detailBill.id && !!listBill.id);

// Payment page: "Partial" opens the part payment dialog
await page.goto(`${BASE}/payments/${detailBill.id}`);
await settle();
await page.getByRole("combobox").first().click();
await page.getByRole("option", { name: "Partial" }).click();
const partialDialog = page.getByRole("dialog");
record("choosing Partial opens the part payment dialog", await partialDialog.getByText("Record Part Payment").isVisible());
await partialDialog.locator('input[type="number"]').fill("400");
await partialDialog.getByRole("combobox").click();
await page.getByRole("option", { name: "Cash" }).click();
await partialDialog.getByRole("button", { name: "Save" }).click();
await page.getByText("Received:").waitFor({ timeout: 10000 }).catch(() => {});
let stored = await bill(detailBill.id);
record("part payment saved with amount, date and method", stored.status === "PARTIAL" && stored.amountPaid === 400 && stored.paid === localToday() && stored.method === "CASH", JSON.stringify(stored));
record("payment page shows received and balance", await page.getByText("Balance:").isVisible());

// Setting it back to Pending asks first, then clears the money
await page.getByRole("combobox").first().click();
await page.getByRole("option", { name: "Pending" }).click();
const confirm = page.getByRole("dialog");
const confirmText = (await confirm.textContent().catch(() => "")) ?? "";
record("un-paying asks for confirmation naming the amount", confirmText.includes("This removes the") && confirmText.includes("400"), confirmText.slice(0, 160));
await confirm.getByRole("button", { name: "Mark Pending" }).click();
await page.getByText("Received:").waitFor({ state: "detached", timeout: 10000 }).catch(() => {});
stored = await bill(detailBill.id);
record("after confirming, the bill is pending with nothing received", stored.status === "PENDING" && stored.amountPaid === 0 && stored.paid === null, JSON.stringify(stored));

// Payments list: Mark Paid with a chosen date
await page.goto(`${BASE}/payments`);
await settle();
await page.getByPlaceholder("Search tenant, unit, or property…").fill(`List${stamp}`);
await page.getByRole("button", { name: "Mark Paid" }).first().click();
const markPaid = page.getByRole("dialog");
await markPaid.getByRole("combobox").click();
await page.getByRole("option", { name: "Bank Transfer" }).click();
await markPaid.locator('input[type="date"]').fill(day(-2));
await markPaid.getByRole("button", { name: "Mark Paid" }).click();
await markPaid.waitFor({ state: "detached", timeout: 10000 }).catch(() => {});
await settle();
stored = await bill(listBill.id);
record("list Mark Paid stores the chosen date and full amount", stored.status === "PAID" && stored.amountPaid === 12000 && stored.paid === day(-2), JSON.stringify(stored));

// Bulk Mark Pending on a paid bill asks first
const row = page.locator("div.flex.items-center").filter({ hasText: `UI List${stamp}` }).last();
await row.locator("button").first().click();
await page.getByRole("button", { name: "Mark Pending" }).first().click();
const bulkConfirm = page.getByRole("dialog");
const bulkText = (await bulkConfirm.textContent().catch(() => "")) ?? "";
record("bulk un-paying asks for confirmation", bulkText.includes("money recorded as received"), bulkText.slice(0, 160));
await bulkConfirm.getByRole("button", { name: "Mark Pending" }).click();
await bulkConfirm.waitFor({ state: "detached", timeout: 10000 }).catch(() => {});
await settle();
stored = await bill(listBill.id);
record("after confirming, the bulk change clears the money", stored.status === "PENDING" && stored.amountPaid === 0 && stored.paid === null, JSON.stringify(stored));

record("no page errors", pageErrors.length === 0, pageErrors.join(" | "));

await db.query(`delete from "Property" where id = $1`, [property.id]);
await db.query(`delete from "Tenant" where id = any($1)`, [[detailBill.tenant.id, listBill.tenant.id]]);
await db.end();
await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} UI payment checks passed`);
process.exit(failed.length ? 1 : 0);

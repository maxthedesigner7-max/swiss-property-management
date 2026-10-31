// Browser check of Accounting → Expenses against a LOCAL instance (default http://localhost:3100):
// add an expense through the dialog, see it listed with totals, edit it, delete it, the tab on a
// phone-width screen, and that the dashboard no longer shows "Recent Activity".
// Creates its own "UI-TEST" property and removes it.
//   set -a; . ./.env.local; set +a; node scripts/ui-expenses.mjs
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

const results = [];
const record = (name, ok, info = "") => {
  results.push({ name, ok });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${info ? "  — " + info : ""}`);
};

const browser = await chromium.launch();
const clientIp = `127.${1 + Math.floor(Math.random() * 250)}.${1 + Math.floor(Math.random() * 250)}.${1 + Math.floor(Math.random() * 250)}`;
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, extraHTTPHeaders: { "x-real-ip": clientIp } });
const page = await context.newPage();
const pageErrors = [];
page.on("pageerror", (e) => pageErrors.push(`${new URL(page.url()).pathname}: ${e.message.split("\n")[0].slice(0, 120)}`));
const settle = () => page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});

await page.goto(BASE + "/login");
await page.fill("#email", EMAIL);
await page.fill("#password", PASSWORD);
await page.click('button[type="submit"]');
await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 15000 }).catch(() => {});
await context.addCookies([{ name: "active-brand", value: "SWISS_PROPERTIES", url: BASE }]);

const stamp = Date.now().toString().slice(-6);
const propertyName = `UI-TEST Exp ${stamp}`;
const property = await (
  await page.request.fetch(BASE + "/api/properties", {
    method: "POST",
    data: { name: propertyName, street: "4 Test Street", city: "Ajman", emirate: "Ajman", zip: "00000", type: "APARTMENT", brand: "SWISS_PROPERTIES" },
  })
).json();

// Dashboard
await page.goto(BASE + "/");
await settle();
record("dashboard has no Recent Activity card", (await page.getByText("Recent Activity", { exact: true }).count()) === 0);

// Add
await page.goto(BASE + "/accounting");
await settle();
await page.getByRole("button", { name: "Expenses", exact: true }).click();
await settle();
await page.getByRole("button", { name: /Add (First )?Expense/ }).first().click();
const dialog = page.getByRole("dialog");
await dialog.waitFor();
await dialog.getByRole("combobox").nth(0).click();
await page.getByRole("option", { name: propertyName }).click();
await dialog.getByRole("combobox").nth(1).click();
await page.getByRole("option", { name: "Repairs" }).click();
await dialog.getByPlaceholder(/AC compressor/).fill(`UI-TEST pump repair ${stamp}`);
await dialog.locator('input[type="number"]').nth(0).fill("420");
await dialog.locator('input[type="number"]').nth(1).fill("20");
await dialog.getByPlaceholder(/Cooling Services/).fill("UI Plumbing LLC");
await dialog.getByRole("button", { name: "Add Expense" }).click();
await dialog.waitFor({ state: "detached", timeout: 10000 }).catch(() => {});
await settle();
const [stored] = (
  await db.query(`select id, amount::float as amount, "vatAmount"::float as vat, category, vendor, to_char(date, 'YYYY-MM-DD') as day from "Expense" where "propertyId" = $1`, [property.id])
).rows;
record("dialog saves the expense", stored?.amount === 420 && stored?.vat === 20 && stored?.category === "REPAIRS" && stored?.vendor === "UI Plumbing LLC", JSON.stringify(stored));
const row = page.locator("tr", { hasText: `UI-TEST pump repair ${stamp}` });
const now = new Date();
const localToday = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
record("new expense defaults to today's local date", stored?.day === localToday, `${stored?.day} vs ${localToday}`);
record("expense shows in the list", (await row.count()) === 1);
record("list shows the owner status", (await row.getByText("Awaiting owner").count()) === 1);

// Filter to the test property: the totals cover just this expense.
await page.getByRole("combobox").nth(2).click();
await page.getByRole("option", { name: propertyName }).click();
await settle();
const totalCard = page.locator(".dash-card", { has: page.getByText("Total Expenses", { exact: true }) }).first();
await page.waitForTimeout(1000); // the figure counts up
record("total card shows the filtered total", /420/.test((await totalCard.textContent()) ?? ""), await totalCard.textContent());

// Edit
await row.getByRole("button", { name: "Edit expense" }).click();
await dialog.waitFor();
await dialog.locator('input[type="number"]').nth(0).fill("450");
await dialog.getByRole("button", { name: "Save Changes" }).click();
await dialog.waitFor({ state: "detached", timeout: 10000 }).catch(() => {});
await settle();
const [edited] = (await db.query(`select amount::float as amount from "Expense" where id = $1`, [stored?.id])).rows;
record("edit saves the new amount", edited?.amount === 450, JSON.stringify(edited));

// Phone width: the tabs and the page fit without sideways scrolling.
await page.setViewportSize({ width: 375, height: 800 });
await settle();
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
record("accounting page fits a phone screen", overflow <= 1, `${overflow}px wider than the screen`);
await page.setViewportSize({ width: 1440, height: 900 });

// Delete
await row.getByRole("button", { name: "Delete expense" }).click();
await page.getByRole("button", { name: "Delete", exact: true }).click();
await settle();
// The row leaves the list once the DELETE response arrives; wait for that rather than racing it.
await row.waitFor({ state: "detached", timeout: 5000 }).catch(() => {});
const left = (await db.query(`select count(*)::int as n from "Expense" where "propertyId" = $1`, [property.id])).rows[0].n;
record("delete removes the expense", left === 0 && (await row.count()) === 0, `${left} left`);

record("no page errors", pageErrors.length === 0, pageErrors.join(" | "));

await db.query(`delete from "Property" where id = $1`, [property.id]);
await db.end();
await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} UI expense checks passed`);
process.exit(failed.length ? 1 : 0);

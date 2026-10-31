// Browser checks for the UI bugs found in the 2026-10-31 audits, against a LOCAL instance
// (default http://localhost:3100): Account → Company tab, property photos, portal icons and tab
// links, receipt period, breadcrumbs, tab titles, screen-reader names (axe), phone layouts and
// the owner portal in dark mode. Restores what it changes.
//   set -a; . ./.env.local; set +a; node scripts/ui-audit.mjs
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
const randomIp = () => `127.${1 + Math.floor(Math.random() * 250)}.${1 + Math.floor(Math.random() * 250)}.${1 + Math.floor(Math.random() * 250)}`;

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, extraHTTPHeaders: { "x-real-ip": randomIp() } });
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

// Account → Company crashed on `process.default.env`.
await page.goto(BASE + "/account");
await settle();
await page.getByRole("button", { name: /company/i }).first().click();
await page.waitForTimeout(800);
const crashed = await page.locator("text=/something went wrong|application error/i").count();
const companyShown = await page.locator("text=/Swiss Propert/i").count();
record("Account → Company tab renders", crashed === 0 && companyShown > 0, `error screens: ${crashed}`);

// An uploaded property photo displays on the property page (the file used to 404).
const [prop] = (await db.query(`select id, coalesce(images, '{}') as images from "Property" where brand = 'SWISS_PROPERTIES' order by "createdAt" limit 1`)).rows;
const png = Buffer.from(
  "89504E470D0A1A0A0000000D49484452000000010000000108060000001F15C4890000000D49444154789C6360000002000154A24F5D0000000049454E44AE426082",
  "hex",
);
const uploaded = await (await page.request.post(BASE + "/api/upload", { multipart: { file: { name: "ui-audit.png", mimeType: "image/png", buffer: png } } })).json();
await page.request.patch(`${BASE}/api/properties/${prop.id}`, { data: { images: [uploaded.url, ...prop.images] } });
try {
  await page.goto(`${BASE}/properties/${prop.id}`);
  await settle();
  const loaded = await page
    .locator(`img[src="${uploaded.url}"]`)
    .first()
    .evaluate((img) => img.complete && img.naturalWidth > 0)
    .catch(() => false);
  record("an uploaded property photo displays", loaded);
} finally {
  await page.request.patch(`${BASE}/api/properties/${prop.id}`, { data: { images: prop.images } });
}

// Tenant portal quick actions rendered empty <s> tags instead of icons.
const [tenant] = (
  await db.query(
    `select t.id, t.email, t."portalPassword" from "Tenant" t join "Lease" l on l."tenantId" = t.id
     where l.status = 'ACTIVE' and t.email is not null order by t."createdAt" limit 1`,
  )
).rows;
await page.request.patch(`${BASE}/api/tenants/${tenant.id}`, { data: { portalPassword: "UiAuditPass123" } });
try {
  const portalContext = await browser.newContext({ viewport: { width: 1440, height: 900 }, extraHTTPHeaders: { "x-real-ip": randomIp() } });
  const portal = await portalContext.newPage();
  portal.on("pageerror", (e) => pageErrors.push(`portal: ${e.message.split("\n")[0].slice(0, 120)}`));
  await portal.request.post(BASE + "/api/portal/login", { data: { email: tenant.email, password: "UiAuditPass123" } });
  await portal.goto(BASE + "/portal");
  await portal.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
  record("/portal opens the tenant dashboard", new URL(portal.url()).pathname === "/portal/dashboard", portal.url());
  const tile = portal.locator("button", { hasText: "My Profile" }).first();
  const icons = await tile.locator("svg").count();
  const strike = await tile.locator("s").count();
  record("portal quick-action tiles show icons", icons > 0 && strike === 0, `svg: ${icons}, <s>: ${strike}`);
  // Card payments return to ?tab=payments&paid=1; notifications link to tabs too.
  await portal.goto(BASE + "/portal/dashboard?tab=payments&paid=1");
  await portal.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
  const onPayments = await portal.getByText("Payment History").first().isVisible().catch(() => false);
  const notice = await portal.getByRole("status").filter({ hasText: /card payment went through/i }).count();
  record("a portal link opens the named tab and confirms a card payment", onPayments && notice === 1, `payments tab: ${onPayments}, notice: ${notice}`);
  record("the one-off paid flag is dropped from the address", !portal.url().includes("paid=1"), portal.url());
  await portalContext.close();
} finally {
  await db.query(`update "Tenant" set "portalPassword" = $1 where id = $2`, [tenant.portalPassword, tenant.id]);
}

// Receipt page: the period starts on the bill's due date (it once showed the lease's start month).
const [receiptBill] = (await db.query(`select id, "dueDate" from "Payment" where status = 'PAID' order by "dueDate" desc limit 1`)).rows;
await page.goto(`${BASE}/billing/receipts/${receiptBill.id}`);
await settle();
const period = await page.locator("article table tbody tr td").nth(2).innerText().catch(() => "");
const billDay = new Date(receiptBill.dueDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Dubai" });
record("receipt period starts on the bill's due date", period.trim().startsWith(billDay), `${period} vs ${billDay}`);
const deadCrumbs = await page.locator('nav[aria-label="Breadcrumb"] a[href="/billing"], nav[aria-label="Breadcrumb"] a[href="/billing/receipts"]').count();
record("breadcrumbs don't link to pages that don't exist", deadCrumbs === 0, `dead links: ${deadCrumbs}`);

// Accounting: no "−AED 0.00" when there are no adjustments.
await page.goto(BASE + "/accounting");
await settle();
record("no negative zero on Accounting", (await page.locator("text=/−AED 0\\.00/").count()) === 0);

// Every page has its own tab title.
const titles = new Set();
for (const p of ["/", "/payments", "/tenants", "/leases", "/accounting"]) {
  await page.goto(BASE + p);
  titles.add(await page.title());
}
record("pages have distinct tab titles", titles.size === 5, [...titles].join(" / "));

// Screen-reader names for buttons, links, fields and dropdowns on the busiest pages.
const axeSource = require("node:fs").readFileSync(new URL("../node_modules/axe-core/axe.min.js", import.meta.url), "utf8");
for (const p of ["/payments", "/leases", "/tenants", "/properties/new", "/users"]) {
  await page.goto(BASE + p);
  await settle();
  await page.addScriptTag({ content: axeSource });
  const unnamed = await page.evaluate(async () =>
    (await window.axe.run(document, { runOnly: ["button-name", "link-name", "label", "select-name"] })).violations.reduce((n, v) => n + v.nodes.length, 0),
  );
  record(`${p}: every control has a name`, unnamed === 0, `${unnamed} unnamed`);
}

// Text contrast (WCAG AA) in light and dark mode on the pages with the most small grey text.
for (const theme of ["light", "dark"]) {
  await page.evaluate((t) => { localStorage.setItem("theme", t); }, theme);
  let failing = 0;
  const where = [];
  for (const p of ["/audit", "/tenants", "/leases", "/payments", "/contracts"]) {
    await page.goto(BASE + p);
    await settle();
    await page.waitForTimeout(800); // entrance fades
    await page.addScriptTag({ content: axeSource });
    const n = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ["color-contrast"] })).violations.reduce((k, v) => k + v.nodes.length, 0));
    failing += n;
    if (n) where.push(`${p}: ${n}`);
  }
  record(`text is readable (contrast) in ${theme} mode`, failing === 0, where.join(", "));
}
await page.evaluate(() => localStorage.setItem("theme", "light"));

// Phone layouts that were squeezed or cut off.
const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, extraHTTPHeaders: { "x-real-ip": randomIp() } });
await phone.context().addCookies(await context.cookies());
await phone.goto(BASE + "/account");
await phone.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
const nameBox = await phone.locator("input").first().boundingBox();
record("phone: Account Settings form uses the screen width", (nameBox?.width ?? 0) > 250, `input width ${nameBox?.width}`);
const [phoneLease] = (await db.query(`select id from "Lease" where status = 'ACTIVE' order by "createdAt" limit 1`)).rows;
await phone.goto(`${BASE}/leases/${phoneLease.id}`);
await phone.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
const cutOff = await phone.evaluate(() =>
  [...document.querySelectorAll("main button")].filter((b) => { const r = b.getBoundingClientRect(); return r.width > 0 && r.right > window.innerWidth + 1; }).length,
);
record("phone: no Lease Details buttons cut off", cutOff === 0, `${cutOff} cut off`);
await phone.close();

// Owner portal in dark mode: page and text follow the theme (text used to vanish).
const ownerId = "uiauditowner";
const ownerHash = await require("bcryptjs").hash("UiAuditPass123", 10);
await db.query(`delete from "OwnerProperty" where "ownerId" = $1`, [ownerId]);
await db.query(`delete from "PropertyOwner" where id = $1`, [ownerId]);
await db.query(`insert into "PropertyOwner" (id, "firstName", "lastName", email, "portalPassword", "updatedAt") values ($1, 'Ui', 'Audit', 'ui-audit-owner@example.test', $2, now())`, [ownerId, ownerHash]);
await db.query(`insert into "OwnerProperty" (id, "ownerId", "propertyId", "sharePercent") values ('uiauditop', $1, $2, 100)`, [ownerId, prop.id]);
try {
  const darkContext = await browser.newContext({ colorScheme: "dark", extraHTTPHeaders: { "x-real-ip": randomIp() } });
  await darkContext.addInitScript(() => { try { localStorage.setItem("theme", "dark"); } catch {} });
  const owner = await darkContext.newPage();
  await owner.request.post(BASE + "/api/owner/login", { data: { email: "ui-audit-owner@example.test", password: "UiAuditPass123" } });
  await owner.goto(BASE + "/owner/dashboard");
  await owner.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
  const lum = await owner.evaluate(() => {
    const L = (c) => { const [r, g, b] = c.match(/[\d.]+/g).map(Number); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };
    let el = document.querySelector("h1, h2"); const text = L(getComputedStyle(el).color);
    let bg = el; while (bg && /rgba\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(bg).backgroundColor)) bg = bg.parentElement;
    return { text, bg: L(getComputedStyle(bg ?? document.body).backgroundColor) };
  });
  record("owner portal is readable in dark mode", lum.bg < 0.3 && lum.text > 0.6, JSON.stringify(lum));
  await darkContext.close();
} finally {
  await db.query(`delete from "OwnerProperty" where "ownerId" = $1`, [ownerId]);
  await db.query(`delete from "PropertyOwner" where id = $1`, [ownerId]);
}

record("no page errors", pageErrors.length === 0, pageErrors.join(" | "));
await browser.close();
await db.end();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} audit UI checks passed`);
process.exit(failed.length ? 1 : 0);

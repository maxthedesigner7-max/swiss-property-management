// Browser checks for the UI bugs found in the 2026-10-31 audit, against a LOCAL instance
// (default http://localhost:3100): Account → Company tab renders, an uploaded property photo
// displays, and the tenant portal's quick-action tiles show icons. Restores what it changes.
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
  await portalContext.close();
} finally {
  await db.query(`update "Tenant" set "portalPassword" = $1 where id = $2`, [tenant.portalPassword, tenant.id]);
}

record("no page errors", pageErrors.length === 0, pageErrors.join(" | "));
await browser.close();
await db.end();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} audit UI checks passed`);
process.exit(failed.length ? 1 : 0);

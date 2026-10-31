// Regression smoke test for a running instance (default http://localhost:3100).
// Usage: node scripts/smoke.mjs [baseUrl]
// Needs the seeded admin user (SEED_ADMIN_PASSWORD, default LocalTest123!).
import { chromium } from "playwright";
import { readFileSync } from "node:fs";

const BASE = process.argv[2] ?? "http://localhost:3100";
const EMAIL = process.env.SMOKE_EMAIL ?? "admin@swissproperties.net";
const PASSWORD = process.env.SMOKE_PASSWORD ?? "LocalTest123!";
const SKIP_API = /^\/api\/(cron|webhooks)\/|^\/api\/notifications\/sse|^\/api\/auth\/signout/;

const manifest = JSON.parse(readFileSync(new URL("../.next/app-path-routes-manifest.json", import.meta.url)));
const routes = [...new Set(Object.values(manifest))].filter((r) => !r.includes("[") && !r.startsWith("/_")).sort();
const pages = routes.filter((r) => !r.startsWith("/api") && !/^\/(portal|owner)\//.test(r) && !/^\/(login|forgot-password|reset-password|workspace|favicon\.ico)$/.test(r));
const apis = routes.filter((r) => r.startsWith("/api") && !SKIP_API.test(r));

const results = [];
const record = (name, ok, info = "") => {
  results.push({ name, ok });
  if (!ok || process.env.VERBOSE) console.log(`${ok ? "PASS" : "FAIL"}  ${name}${info ? "  — " + info : ""}`);
};

const browser = await chromium.launch();
// A per-run client address keeps repeated runs from sharing the app's per-IP API limits.
const clientIp = `127.${1 + Math.floor(Math.random() * 250)}.${1 + Math.floor(Math.random() * 250)}.${1 + Math.floor(Math.random() * 250)}`;
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, extraHTTPHeaders: { "x-real-ip": clientIp } });
const page = await context.newPage();
let errors = [];
page.on("pageerror", (e) => errors.push("pageerror: " + e.message.split("\n")[0].slice(0, 160)));
page.on("response", (r) => { if (r.status() >= 500) errors.push(`HTTP ${r.status()} ${r.url().replace(BASE, "")}`); });
page.on("dialog", (d) => d.accept());
const settle = () => page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});

// Login through the real form, then pick a workspace
await page.goto(BASE + "/login");
await page.fill("#email", EMAIL);
await page.fill("#password", PASSWORD);
await page.click('button[type="submit"]');
await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 15000 }).catch(() => {});
record("login", !page.url().includes("/login"), page.url());

for (const brand of ["SWISS_PROPERTIES", "SWISS_HOMES"]) {
  await context.addCookies([{ name: "active-brand", value: brand, url: BASE }]);
  for (const r of pages) {
    errors = [];
    const resp = await page.goto(BASE + r).catch(() => null);
    await settle();
    const status = resp?.status() ?? 0;
    const dead = await page.evaluate(() => [...document.querySelectorAll("body *")]
      .filter((e) => e instanceof HTMLUnknownElement).map((e) => e.tagName.toLowerCase())).catch(() => []);
    record(`[${brand}] page ${r}`, status < 400 && !errors.length && !dead.length,
      [status >= 400 ? "status " + status : "", dead.length ? "unknown elements: " + [...new Set(dead)].join(",") : "", ...errors].filter(Boolean).join(" | "));
  }
}

// API GETs must never 5xx
await context.addCookies([{ name: "active-brand", value: "SWISS_PROPERTIES", url: BASE }]);
for (const r of apis) {
  const res = await page.request.get(BASE + r);
  record(`api GET ${r}`, res.status() < 500, "status " + res.status());
}

// Tenant CRUD
const stamp = Date.now().toString().slice(-6);
errors = [];
await page.goto(BASE + "/tenants/new");
await settle();
await page.waitForSelector('input[name="firstName"]', { timeout: 15000 }).catch(async () => {
  await page.screenshot({ path: "/tmp/smoke-tenant-new.png" });
  console.log("tenant form not found at", page.url());
});
await page.fill('input[name="firstName"]', "Smoke");
await page.fill('input[name="lastName"]', "Test" + stamp);
await page.fill('input[name="email"]', `smoke${stamp}@example.com`);
await page.fill('input[name="phone"]', "+971 50 000 0000");
await page.click('button[type="submit"]');
await page.waitForURL((u) => /\/tenants\/[a-z0-9]{20,}$/.test(u.pathname), { timeout: 15000 }).catch(() => {});
const tenantUrl = page.url();
record("tenant create", /\/tenants\/[a-z0-9]{20,}$/.test(tenantUrl), errors.join(" | "));
await page.goto(tenantUrl + "/edit");
await page.fill('input[name="phone"]', "+971 50 111 2222");
await page.click('button[type="submit"]');
await page.waitForURL((u) => !u.pathname.endsWith("/edit"), { timeout: 15000 }).catch(() => {});
await page.goto(tenantUrl);
await settle();
record("tenant edit", (await page.content()).includes("111 2222"));
await page.getByRole("button", { name: /^\s*Delete\s*$/ }).first().click().catch(() => {});
await page.getByRole("dialog").getByRole("button", { name: /delete|confirm|yes/i }).first().click({ timeout: 10000 }).catch(() => {});
await page.waitForTimeout(1500);
record("tenant delete", (await page.request.get(tenantUrl.replace("/tenants/", "/api/tenants/"))).status() === 404);

// Property create + edit
await page.goto(BASE + "/properties/new");
await settle();
await page.fill("#name", "Smoke Tower " + stamp);
for (const ph of ["Select type", "Select workspace", "Select emirate"]) {
  const trigger = page.locator("button[role=combobox]").filter({ hasText: ph }).first();
  if (await trigger.count()) { await trigger.click(); await page.getByRole("option").first().click(); }
}
await page.fill("#street", "1 Test Street");
await page.fill("#zip", "00000");
await page.fill("#city", "Ajman");
await page.click('button[type="submit"]');
await page.waitForURL((u) => /\/properties\/[a-z0-9]{20,}$/.test(u.pathname), { timeout: 15000 }).catch(() => {});
await settle();
const propertyUrl = page.url();
const propertyShown = await page.getByText("Smoke Tower " + stamp).first().waitFor({ timeout: 10000 }).then(() => true, () => false);
if (!propertyShown) await page.screenshot({ path: "/tmp/smoke-property-create.png" });
record("property create", propertyShown, propertyUrl);
if (/\/properties\/[a-z0-9]{20,}$/.test(propertyUrl)) {
  await page.goto(propertyUrl + "/edit");
  await settle();
  await page.fill("#city", "Sharjah");
  await page.click('button[type="submit"]');
  await page.waitForTimeout(2500);
  await page.goto(propertyUrl);
  await settle();
  record("property edit", (await page.content()).includes("Sharjah"));
  // Remove the test property again so repeated runs don't pile up "Smoke Tower" records.
  const removed = await page.request.delete(propertyUrl.replace("/properties/", "/api/properties/"));
  record("property delete (cleanup)", removed.ok(), `status ${removed.status()}`);
}

await browser.close();
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exit(failed ? 1 : 0);

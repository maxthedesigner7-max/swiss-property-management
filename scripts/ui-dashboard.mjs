// Browser check of the dashboard on a LOCAL instance (default http://localhost:3100): the hero
// figure counts up to the server's number, the four key-figure tiles, both charts draw and switch
// to a table, "Record Payment" opens its dialog, the page fits a phone, reduced-motion shows the
// final numbers at once, and nothing logs a page error (including hydration errors).
//   node scripts/ui-dashboard.mjs [base-url]
import { chromium } from "playwright";

const BASE = process.argv[2] ?? "http://localhost:3100";
const EMAIL = process.env.SMOKE_EMAIL ?? "admin@swissproperties.net";
const PASSWORD = process.env.SMOKE_PASSWORD ?? "LocalTest123!";
const results = [];
const record = (name, ok, info = "") => {
  results.push({ name, ok });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${info ? "  — " + info : ""}`);
};

const browser = await chromium.launch();
const ip = `127.${1 + Math.floor(Math.random() * 250)}.${1 + Math.floor(Math.random() * 250)}.${1 + Math.floor(Math.random() * 250)}`;
const login = await browser.newContext({ extraHTTPHeaders: { "x-real-ip": ip } });
const loginPage = await login.newPage();
await loginPage.goto(BASE + "/login");
await loginPage.waitForLoadState("networkidle").catch(() => {});
await loginPage.fill("#email", EMAIL);
await loginPage.fill("#password", PASSWORD);
await loginPage.click('button[type="submit"]');
await loginPage.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 30000 }).catch(() => {});
await login.addCookies([{ name: "active-brand", value: "SWISS_PROPERTIES", url: BASE }]);
const state = await login.storageState();
const api = await (await loginPage.request.get(BASE + "/api/dashboard?fresh=1")).json();
await login.close();
const stats = api.stats;
record("dashboard API returns stats", !!stats, JSON.stringify(api).slice(0, 120));

async function open(viewport, options = {}) {
  const context = await browser.newContext({ viewport, storageState: state, extraHTTPHeaders: { "x-real-ip": ip }, ...options });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message.split("\n")[0].slice(0, 160)));
  await page.goto(BASE + "/");
  await page.waitForLoadState("networkidle").catch(() => {});
  return { context, page, errors };
}

// Desktop
{
  const { context, page, errors } = await open({ width: 1440, height: 1000 });
  const hero = page.locator("section.dash-welcome");
  await page.waitForTimeout(1600); // count-up and entrance animations
  const heroText = (await hero.innerText()).replace(/\s+/g, " ");
  const expectedHero = Math.round(stats.collectedThisMonth).toLocaleString("en-US");
  record("hero shows this month's collected rent", heroText.includes(`AED ${expectedHero}`), heroText.slice(0, 160));
  for (const action of ["New Tenant", "New Lease", "Record Payment", "Quick Bill"]) {
    record(`hero quick action "${action}"`, (await hero.getByText(action, { exact: true }).count()) === 1);
  }
  for (const label of ["Occupancy", "Overdue rent", "Portfolio", "Expiring leases"]) {
    record(`tile "${label}"`, (await page.getByRole("heading", { name: label, exact: true }).count()) === 1);
  }
  const occupancyTile = page.locator(".dash-card", { has: page.getByRole("heading", { name: "Occupancy", exact: true }) });
  record("occupancy tile counts up to the server value", (await occupancyTile.innerText()).includes(`${stats.occupancyRate}%`));

  await page.locator(".recharts-bar-rectangle").first().waitFor({ timeout: 15000 }).catch(() => {});
  record("rent collection chart draws bars", (await page.locator(".recharts-bar-rectangle").count()) > 0);
  record("occupancy chart draws its line", (await page.locator(".recharts-area-curve").count()) === 1);
  const months = await page.locator(".recharts-xAxis .recharts-cartesian-axis-tick-value").first().allInnerTexts();
  record("month labels are short month names", months.every((text) => /^[A-Z][a-z]{2}$/.test(text.trim())), months.join(","));

  const revenueCard = page.locator(".dash-card", { has: page.getByRole("heading", { name: "Rent collection" }) });
  await revenueCard.getByRole("button", { name: "Table" }).click();
  const rows = await revenueCard.locator("tbody tr").count();
  record("rent collection switches to a table with 6 months", rows === 6, `${rows} rows`);
  await revenueCard.getByRole("button", { name: "Chart" }).click();
  // The chart measures its container a frame after it reappears.
  await revenueCard.locator(".recharts-bar-rectangle").first().waitFor({ timeout: 5000 }).catch(() => {});
  record("and back to the chart", (await revenueCard.locator(".recharts-bar-rectangle").count()) > 0);

  await hero.getByRole("button", { name: /Record Payment/ }).click();
  const dialogOpen = await page.getByText("Manually log a rent payment").isVisible().catch(() => false);
  record("Record Payment opens its dialog", dialogOpen);
  await page.keyboard.press("Escape");

  record("no page errors on desktop", errors.length === 0, errors.join(" | "));
  await context.close();
}

// Phone
{
  const { context, page, errors } = await open({ width: 390, height: 844 });
  await page.waitForTimeout(800);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  record("dashboard fits a phone screen", overflow <= 0, `${overflow}px wider`);
  record("no page errors on phone", errors.length === 0, errors.join(" | "));
  await context.close();
}

// Reduced motion: numbers appear at their final value straight away.
{
  const { context, page, errors } = await open({ width: 1280, height: 900 }, { reducedMotion: "reduce" });
  await page.waitForTimeout(150);
  const heroText = (await page.locator("section.dash-welcome").innerText()).replace(/\s+/g, " ");
  record("reduced motion shows the final figure at once", heroText.includes(Math.round(stats.collectedThisMonth).toLocaleString("en-US")), heroText.slice(0, 120));
  record("no page errors with reduced motion", errors.length === 0, errors.join(" | "));
  await context.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} dashboard checks passed`);
process.exit(failed.length ? 1 : 0);

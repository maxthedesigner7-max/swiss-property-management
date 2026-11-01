// Browser check of the dashboard on a LOCAL instance (default http://localhost:3100): the title bar,
// the four key-figure cards count up to the server's numbers, the property cards (filters and
// search), the rent chart draws and switches to a table, "Record payment" opens its dialog, the
// top bar (export, new lease, account menu with sign-out) and sidebar badges, the page fits a
// phone, reduced-motion shows the final numbers at once, and nothing logs a page error.
//   node scripts/ui-dashboard.mjs [base-url]
import { chromium } from "playwright";

const BASE = process.argv[2] ?? "http://localhost:3100";
const EMAIL = process.env.SMOKE_EMAIL ?? "admin@swissproperties.net";
const PASSWORD = process.env.SMOKE_PASSWORD ?? "LocalTest123!";
const RESIDENTIAL = new Set(["APARTMENT", "VILLA", "TOWNHOUSE", "STUDIO", "PENTHOUSE", "DUPLEX", "LOFT"]);
const results = [];
const record = (name, ok, info = "") => {
  results.push({ name, ok });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${info ? "  — " + info : ""}`);
};
const amount = (value) => Math.round(value).toLocaleString("en-US");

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
const nav = await (await loginPage.request.get(BASE + "/api/nav-summary")).json();
await login.close();
const stats = api.stats;
record("dashboard API returns stats with property rows", !!stats && Array.isArray(stats.properties), JSON.stringify(api).slice(0, 120));
record(
  "nav summary API returns counts and this month's rent",
  typeof nav?.counts?.properties === "number" && typeof nav?.rent?.billed === "number" && /^\d{4}-\d{2}$/.test(nav?.rent?.month ?? ""),
  JSON.stringify(nav).slice(0, 160),
);
const thisMonth = stats.monthlyRevenue.at(-1);
record("nav summary's rent matches the chart's current month", nav.rent.month === thisMonth.month && Math.round(nav.rent.billed) === Math.round(thisMonth.expected), `${JSON.stringify(nav.rent)} vs ${JSON.stringify(thisMonth)}`);

async function open(viewport, options = {}) {
  const context = await browser.newContext({ viewport, storageState: state, extraHTTPHeaders: { "x-real-ip": ip }, ...options });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message.split("\n")[0].slice(0, 160)));
  await page.goto(BASE + "/");
  await page.waitForLoadState("networkidle").catch(() => {});
  return { context, page, errors };
}
const card = (page, heading) => page.locator(".dash-card", { has: page.getByRole("heading", { name: heading, exact: true }) });
// The figure as drawn (AnimatedNumber's visible part; screen readers get the final value separately).
const shownFigure = async (page, heading) => (await card(page, heading).locator('p span[aria-hidden="true"]').first().innerText()).trim();

// Desktop
{
  const { context, page, errors } = await open({ width: 1440, height: 1000 });
  await page.waitForTimeout(1600); // count-up and entrance animations
  record("title bar: Dashboard heading", (await page.getByRole("heading", { level: 1, name: "Dashboard" }).count()) === 1);
  record("title bar: breadcrumb starts with the workspace", (await page.locator('nav[aria-label="Breadcrumb"]').innerText()).includes("Swiss Properties"));
  for (const label of ["Rent collected", "Occupancy", "Overdue rent", "Expiring leases"]) {
    record(`card "${label}"`, (await page.getByRole("heading", { name: label, exact: true }).count()) === 1);
  }
  const rentShown = await shownFigure(page, "Rent collected");
  record("rent card counts up to this month's collected rent", rentShown === amount(thisMonth.collected), `${rentShown} vs ${amount(thisMonth.collected)}`);
  record("occupancy card counts up to the server value", (await card(page, "Occupancy").innerText()).includes(`${stats.occupancyRate}%`));
  const overdueShown = await shownFigure(page, "Overdue rent");
  record("overdue card counts up to the overdue amount", overdueShown === amount(stats.overdueAmount), `${overdueShown} vs ${amount(stats.overdueAmount)}`);

  // Property cards, filters and search
  const section = page.locator("section", { has: page.getByRole("heading", { name: "Properties", exact: true }) });
  const cards = section.locator("article");
  record("one card per property (up to 6)", (await cards.count()) === Math.min(6, stats.properties.length), `${await cards.count()} cards`);
  record("each card links to its property", (await section.getByRole("link", { name: /View property/ }).count()) === (await cards.count()));
  const firstName = await cards.first().getByRole("heading").innerText();
  const attention = [...stats.properties].sort((a, b) => b.overdueAmount - a.overdueAmount || Math.max(0, b.billed - b.collected) - Math.max(0, a.billed - a.collected) || a.name.localeCompare(b.name));
  record("cards with overdue rent come first", firstName === attention[0]?.name, `${firstName} vs ${attention[0]?.name}`);
  await section.getByRole("button", { name: "Residential", exact: true }).click();
  const residential = stats.properties.filter((property) => RESIDENTIAL.has(property.type)).length;
  record("Residential filter keeps only residential properties", (await cards.count()) === Math.min(6, residential), `${await cards.count()} vs ${residential}`);
  await section.getByRole("button", { name: "All", exact: true }).click();
  const target = stats.properties[stats.properties.length - 1];
  await section.getByRole("searchbox", { name: "Search properties" }).fill(target.name);
  const searched = await cards.allInnerTexts();
  record("search finds a property by name", searched.length >= 1 && searched.every((text) => text.includes(target.name)), `${searched.length} cards`);
  await section.getByRole("searchbox", { name: "Search properties" }).fill("");

  // Chart
  await page.locator(".recharts-bar-rectangle").first().waitFor({ timeout: 15000 }).catch(() => {});
  record("rent collection chart draws bars", (await page.locator(".recharts-bar-rectangle").count()) > 0);
  // Recharts draws the tick labels in their own layer (".recharts-xAxis-tick-labels"), apart from the axis line.
  const months = await page.locator(".recharts-xAxis-tick-labels text").allTextContents();
  record("month labels are short month names", months.length === 6 && months.every((text) => /^[A-Z][a-z]{2}$/.test(text.trim())), months.join(","));
  const revenueCard = card(page, "Rent collection");
  await revenueCard.getByRole("button", { name: "Table" }).click();
  const rows = await revenueCard.locator("tbody tr").count();
  record("rent collection switches to a table with 6 months", rows === 6, `${rows} rows`);
  await revenueCard.getByRole("button", { name: "Chart" }).click();
  await revenueCard.locator(".recharts-bar-rectangle").first().waitFor({ timeout: 5000 }).catch(() => {});
  record("and back to the chart", (await revenueCard.locator(".recharts-bar-rectangle").count()) > 0);
  record("collections panel shows the most overdue tenants", stats.arrearsSummary.topTenants.length === 0 || (await card(page, "Collections").getByRole("link", { name: new RegExp(stats.arrearsSummary.topTenants[0].tenantName) }).count()) === 1);

  // Actions
  record("Quick bill button", (await page.getByRole("button", { name: "Quick bill" }).count()) === 1);
  await page.getByRole("button", { name: "Record payment" }).click();
  const dialogOpen = await page.getByText("Manually log a rent payment").isVisible().catch(() => false);
  record("Record payment opens its dialog", dialogOpen);
  await page.getByRole("button", { name: "Cancel" }).click();
  await page.waitForTimeout(300);

  // Shell: top bar and sidebar
  record("top bar: Export button", await page.getByRole("button", { name: "Export" }).isVisible());
  record("top bar: New lease goes to the lease form", (await page.getByRole("link", { name: "New lease" }).getAttribute("href")) === "/leases/new");
  await page.getByRole("button", { name: /Account menu/ }).click();
  record("account menu has Sign out", await page.getByRole("menuitem", { name: "Sign out" }).isVisible());
  await page.keyboard.press("Escape");
  const paymentsLink = (await page.locator("aside a[href='/payments']").first().innerText()).replace(/\s+/g, " ");
  record("sidebar shows the overdue count on Payments", nav.counts.overduePayments === 0 ? !paymentsLink.includes("overdue") : paymentsLink.includes(`${nav.counts.overduePayments} overdue`), paymentsLink);
  record("sidebar shows the property count", (await page.locator("aside a[href='/properties']").first().innerText()).includes(String(nav.counts.properties)));

  record("no page errors on desktop", errors.length === 0, errors.join(" | "));
  await context.close();
}

// Phone
{
  const { context, page, errors } = await open({ width: 390, height: 844 });
  await page.waitForTimeout(800);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  record("dashboard fits a phone screen", overflow <= 0, `${overflow}px wider`);
  const wide = await page.evaluate(() => [...document.querySelectorAll("main *")].filter((el) => el.getBoundingClientRect().right > window.innerWidth + 1).length);
  record("nothing sticks out on the right on a phone", wide === 0, `${wide} elements`);
  record("no page errors on phone", errors.length === 0, errors.join(" | "));
  await context.close();
}

// Reduced motion: numbers appear at their final value straight away.
{
  const { context, page, errors } = await open({ width: 1280, height: 900 }, { reducedMotion: "reduce" });
  await page.waitForTimeout(150);
  const overdueShown = await shownFigure(page, "Overdue rent");
  record("reduced motion shows the final figure at once", overdueShown === amount(stats.overdueAmount), `${overdueShown} vs ${amount(stats.overdueAmount)}`);
  record("no page errors with reduced motion", errors.length === 0, errors.join(" | "));
  await context.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} dashboard checks passed`);
process.exit(failed.length ? 1 : 0);

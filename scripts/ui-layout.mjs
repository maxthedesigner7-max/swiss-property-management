// Browser check of the app shell on a LOCAL instance (default http://localhost:3100): on a
// phone the sidebar is a slide-in menu (opens, closes on Escape and on navigation), pages
// don't scroll sideways and the notifications panel fits; on desktop the sidebar shows and
// Ctrl+K opens the (lazily loaded) command palette on the first press.
//   node scripts/ui-layout.mjs [base-url] [screenshot-dir]
import { chromium } from "playwright";
const BASE = process.argv[2] ?? "http://localhost:3100";
const OUT = process.argv[3] ?? null;
const EMAIL = process.env.SMOKE_EMAIL ?? "admin@swissproperties.net";
const PASSWORD = process.env.SMOKE_PASSWORD ?? "LocalTest123!";
const shot = (page, name) => (OUT ? page.screenshot({ path: `${OUT}/${name}.png` }) : Promise.resolve());
const browser = await chromium.launch();
const login = await browser.newContext({ extraHTTPHeaders: { "x-real-ip": "127.5.5.5" } });
const lp = await login.newPage();
await lp.goto(BASE + "/login");
await lp.fill("#email", EMAIL);
await lp.fill("#password", PASSWORD);
await lp.click('button[type="submit"]');
await lp.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 15000 }).catch(() => {});
await login.addCookies([{ name: "active-brand", value: "SWISS_PROPERTIES", url: BASE }]);
const state = await login.storageState();
// The footer is pinned to the bottom of the screen (like the top bar), even on long pages.
const footerOnScreen = (page) => page.evaluate(() => {
  const box = document.querySelector("footer").getBoundingClientRect();
  return { top: Math.round(box.top), bottom: Math.round(box.bottom), screen: window.innerHeight };
});
const footerVisible = (f) => f.top < f.screen && f.bottom <= f.screen + 1 && f.bottom - f.top >= 40;
const results = [];
const check = (name, ok, info = "") => { results.push(ok); console.log(`${ok ? "PASS" : "FAIL"}  ${name}${info ? "  — " + info : ""}`); };

const phone = await browser.newContext({ storageState: state, viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, extraHTTPHeaders: { "x-real-ip": "127.5.5.6" } });
const p = await phone.newPage();
const errors = [];
// React hydration warnings #418/#419 are a known, separate issue reported by scripts/smoke.mjs.
p.on("pageerror", (e) => {
  if (!/Minified React error #41[89]/.test(e.message)) errors.push(e.message.slice(0, 120));
});
await p.goto(BASE + "/", { waitUntil: "networkidle" });
await shot(p, "m-dashboard");
const overflow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
check("phone: no sideways scrolling on the dashboard", overflow <= 0, `overflow ${overflow}px`);
const sidebarVisible = await p.locator("aside").first().isVisible();
check("phone: desktop sidebar hidden", !sidebarVisible);
await p.getByRole("button", { name: "Open menu" }).click();
await p.waitForTimeout(400);
await shot(p, "m-menu-open");
check("phone: menu opens", await p.getByRole("dialog", { name: "Menu" }).isVisible());
await p.keyboard.press("Escape");
await p.waitForTimeout(400);
const closedBox = await p.locator("#mobile-nav").boundingBox();
check("phone: Escape closes the menu", !closedBox || closedBox.x + closedBox.width <= 1, JSON.stringify(closedBox));
await p.getByRole("button", { name: "Open menu" }).click();
await p.waitForTimeout(300);
await p.locator("#mobile-nav").getByRole("link", { name: "Payments" }).click();
await p.waitForURL((u) => u.pathname === "/payments", { timeout: 15000 }).catch(() => {});
await p.waitForLoadState("networkidle");
await p.waitForTimeout(400);
const afterNavBox = await p.locator("#mobile-nav").boundingBox();
check("phone: choosing a page navigates and closes the menu", p.url().endsWith("/payments") && (!afterNavBox || afterNavBox.x + afterNavBox.width <= 1), p.url());
await shot(p, "m-payments");
const payOverflow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
check("phone: no sideways scrolling on payments", payOverflow <= 0, `overflow ${payOverflow}px`);
const phoneFooter = await footerOnScreen(p);
check("phone: footer visible without scrolling", footerVisible(phoneFooter), JSON.stringify(phoneFooter));
await p.getByRole("button", { name: "Notifications" }).click();
await p.waitForTimeout(300);
const panel = await p.locator("text=Notifications").last().boundingBox();
await shot(p, "m-notifications");
check("phone: notifications panel fits on screen", !!panel && panel.x >= 0, JSON.stringify(panel));
check("phone: no page errors", errors.length === 0, errors.join(" | "));

const desk = await browser.newContext({ storageState: state, viewport: { width: 1440, height: 900 }, extraHTTPHeaders: { "x-real-ip": "127.5.5.7" } });
const d = await desk.newPage();
await d.goto(BASE + "/", { waitUntil: "networkidle" });
await d.waitForTimeout(800);
await shot(d, "d-dashboard");
check("desktop: sidebar shown", await d.locator("aside").first().isVisible());
check("desktop: menu button hidden", !(await d.getByRole("button", { name: "Open menu" }).isVisible()));
await d.keyboard.press("Control+k");
await d.waitForTimeout(800);
const paletteInput = d.locator("[cmdk-input], input[placeholder]").last();
check("desktop: Ctrl+K opens the command palette on first press", await paletteInput.isVisible());
await shot(d, "d-palette");
await d.keyboard.press("Escape");

// Sidebar: readable sizes, and the whole menu fits without scrolling on common laptop screens.
const menuSize = await d.evaluate(() => {
  const link = document.querySelector("aside a[href='/payments']");
  return { font: parseFloat(getComputedStyle(link).fontSize), icon: link.querySelector("svg").getBoundingClientRect().width };
});
check("desktop: sidebar text and icons are full size", menuSize.font >= 15 && menuSize.icon >= 20, JSON.stringify(menuSize));
for (const [width, height] of [[1440, 900], [1366, 768], [1280, 720]]) {
  await d.setViewportSize({ width, height });
  await d.waitForTimeout(300);
  const nav = await d.evaluate(() => { const n = document.querySelector("aside nav"); return { content: n.scrollHeight, visible: n.clientHeight }; });
  check(`desktop ${width}×${height}: whole sidebar menu fits`, nav.content <= nav.visible + 1, JSON.stringify(nav));
}
await d.setViewportSize({ width: 1440, height: 900 });
await d.goto(BASE + "/payments", { waitUntil: "networkidle" });
await d.waitForTimeout(500);
const deskFooter = await footerOnScreen(d);
check("desktop: footer visible without scrolling on a long page", footerVisible(deskFooter), JSON.stringify(deskFooter));
await browser.close();
const passed = results.filter(Boolean).length;
console.log(`\n${passed}/${results.length} layout checks passed`);
process.exit(passed === results.length ? 0 : 1);

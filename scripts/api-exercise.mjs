// End-to-end API exercise against a LOCAL instance (default http://localhost:3100).
// Runs realistic flows through the data-changing endpoints (admin, manager, tenant
// portal, owner portal, scheduled jobs) and reports server errors, unexpected
// rejections and wrong results. Records it creates are prefixed "API-TEST".
//
// Needs the local database too (reads password-reset tokens, inserts a test owner):
//   set -a; . ./.env.local; set +a; node scripts/api-exercise.mjs
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const BASE = process.argv[2] ?? "http://localhost:3100";
if (!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(BASE) || !/localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL ?? "")) {
  console.error("Refusing to run: both the app URL and DATABASE_URL must point at localhost.");
  process.exit(2);
}
const ADMIN_EMAIL = process.env.SMOKE_EMAIL ?? "admin@swissproperties.net";
const ADMIN_PASSWORD = process.env.SMOKE_PASSWORD ?? "LocalTest123!";
const VERBOSE = !!process.env.VERBOSE;
const { Client: PgClient } = require("pg");
const bcrypt = require("bcryptjs");
const { authenticator } = require("otplib");

const db = new PgClient({ connectionString: process.env.DATABASE_URL.replace(/\?schema=public$/, "") });
await db.connect();
const sql = async (text, params) => (await db.query(text, params)).rows;

const results = [];
function record(name, ok, info = "") {
  results.push({ name, ok, info });
  if (!ok || VERBOSE) console.log(`${ok ? "PASS" : "FAIL"}  ${name}${info ? "  — " + info : ""}`);
  return ok;
}

/** One signed-in browser-like session with its own cookies. */
class Session {
  constructor(label) {
    this.label = label;
    this.cookies = new Map();
    // Each session gets its own client address so the app's per-IP API limits treat
    // test sessions like separate visitors (proxy.php sets X-Real-IP in production).
    this.ip = `127.${1 + Math.floor(Math.random() * 250)}.${1 + Math.floor(Math.random() * 250)}.${1 + Math.floor(Math.random() * 250)}`;
  }
  store(response) {
    for (const c of response.headers.getSetCookie?.() ?? []) {
      const [pair] = c.split(";");
      const i = pair.indexOf("=");
      const value = pair.slice(i + 1);
      if (value === "" || /max-age=0|expires=thu, 01 jan 1970/i.test(c)) this.cookies.delete(pair.slice(0, i));
      else this.cookies.set(pair.slice(0, i), value);
    }
  }
  header() {
    return [...this.cookies].map(([k, v]) => `${k}=${v}`).join("; ");
  }
  /** Calls the API; the step fails on 5xx or on a status outside `expect` (default 2xx). */
  async call(method, path, body, { expect, name, raw, headers: extra } = {}) {
    const headers = { cookie: this.header(), "x-real-ip": this.ip, ...extra };
    let payload;
    if (body instanceof FormData || typeof body === "string") payload = body;
    else if (body !== undefined) {
      headers["content-type"] = "application/json";
      payload = JSON.stringify(body);
    }
    const response = await fetch(BASE + path, { method, headers, body: payload, redirect: "manual" });
    this.store(response);
    const buffer = Buffer.from(await response.arrayBuffer());
    const text = raw ? "" : buffer.toString("utf8");
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {}
    const ok = expect ? [].concat(expect).includes(response.status) : response.status >= 200 && response.status < 300;
    const label = name ?? `[${this.label}] ${method} ${path.replace(/[a-z0-9]{24,}/g, ":id").replace(/\?.*/, "?…")}`;
    // A 5xx only passes when the step explicitly expects it (e.g. 503 "service not configured").
    record(label, ok, ok ? `${response.status}` : `status ${response.status}: ${text.slice(0, 300)}`);
    return { status: response.status, json, buffer, type: response.headers.get("content-type") ?? "" };
  }
  async login(email, password, extra = {}, ip = undefined) {
    const csrfRes = await fetch(BASE + "/api/auth/csrf", { headers: { cookie: this.header(), "x-real-ip": this.ip } });
    this.store(csrfRes);
    const { csrfToken } = await csrfRes.json();
    const r = await fetch(BASE + "/api/auth/callback/credentials", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", cookie: this.header(), "x-real-ip": this.ip, ...(ip ? { "x-forwarded-for": ip } : {}) },
      body: new URLSearchParams({ csrfToken, email, password, ...extra }),
      redirect: "manual",
    });
    this.store(r);
    const session = await (await fetch(BASE + "/api/auth/session", { headers: { cookie: this.header(), "x-real-ip": this.ip } })).json();
    return { session, location: r.headers.get("location") ?? "" };
  }
}

const isPdf = (r) => r.type.includes("application/pdf") && r.buffer.subarray(0, 5).toString() === "%PDF-";
const day = (offsetDays = 0, from = new Date()) =>
  new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate() + offsetDays)).toISOString().slice(0, 10);
const monthStart = (offsetMonths = 0) => {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offsetMonths, 1)).toISOString().slice(0, 10);
};
const yearsFrom = (years) => {
  const now = new Date();
  return day(-1, new Date(Date.UTC(now.getUTCFullYear() + years, now.getUTCMonth(), 1)));
};
const stamp = Date.now().toString().slice(-6);
const section = (title) => VERBOSE && console.log(`\n=== ${title}`);

// ------------------------------------------------------------------ admin login
const admin = new Session("admin");
{
  const { session } = await admin.login(ADMIN_EMAIL, ADMIN_PASSWORD);
  if (!record("admin login", !!session?.user?.id, session?.user?.email ?? "no session")) process.exit(1);
  admin.cookies.set("active-brand", "SWISS_PROPERTIES");
}

// ------------------------------------------------------------------ A. core rental lifecycle
section("A. core rental lifecycle");
const property = (
  await admin.call("POST", "/api/properties", {
    name: `API-TEST Tower ${stamp}`,
    street: "1 Test Street",
    city: "Ajman",
    emirate: "Ajman",
    zip: "00000",
    type: "APARTMENT",
    brand: "SWISS_PROPERTIES",
  })
).json;
const unit = (
  await admin.call("POST", "/api/units", { propertyId: property.id, unitNumber: `T-${stamp}`, type: "ONE_BR", rentAmount: 5000 })
).json;
const tenantEmail = `api${stamp}@example.com`;
const tenant = (
  await admin.call("POST", "/api/tenants", { firstName: "Api", lastName: `Tester${stamp}`, email: tenantEmail, phone: "+971500000000" })
).json;

const lease = (
  await admin.call("POST", "/api/leases", {
    tenantId: tenant.id,
    unitId: unit.id,
    startDate: monthStart(0),
    endDate: yearsFrom(1),
    rentAmount: 5000,
    depositAmount: 5000,
    vatRate: 0.05,
    installmentsPerYear: 4,
  })
).json;
const leaseId = lease?.id;
record("lease created with an id", !!leaseId, JSON.stringify(lease).slice(0, 200));

const leaseDetail = (await admin.call("GET", `/api/leases/${leaseId}`)).json;
const schedule = (leaseDetail?.payments ?? []).slice().sort((a, b) => a.dueDate.localeCompare(b.dueDate));
record(
  "quarterly lease → 4 installments of 15,000",
  schedule.length === 4 && schedule.every((p) => Number(p.amount) === 15000),
  `got ${schedule.length}: ${schedule.map((p) => `${p.dueDate.slice(0, 10)}=${p.amount}`).join(", ")}`,
);
record("unit marked OCCUPIED after lease", (await admin.call("GET", `/api/units/${unit.id}`)).json?.status === "OCCUPIED");

const [p1, p2] = schedule;
if (p1) {
  await admin.call("PATCH", `/api/payments/${p1.id}`, { status: "PAID", paidDate: day(0), method: "BANK_TRANSFER" });
  const paid = (await admin.call("GET", `/api/payments/${p1.id}`)).json;
  record("paid payment stores PAID + paidDate", paid?.status === "PAID" && !!paid?.paidDate, `${paid?.status} ${paid?.paidDate}`);
  record("receipt PDF for paid payment", isPdf(await admin.call("GET", `/api/receipts/${p1.id}/pdf`, undefined, { raw: true })));
  const afterPdf = (await admin.call("GET", `/api/payments/${p1.id}`)).json;
  record("receipt number assigned", /^REC-\d{4}-\d{4,}$/.test(afterPdf?.receiptNumber ?? ""), afterPdf?.receiptNumber);
}
if (p2) {
  await admin.call("PATCH", `/api/payments/${p2.id}`, { status: "PARTIAL", amountPaid: 1000, paidDate: day(0), method: "CASH" });
  const partial = (await admin.call("GET", `/api/payments/${p2.id}`)).json;
  record("partial payment keeps amountPaid", Number(partial?.amountPaid) === 1000 && partial?.status === "PARTIAL");
  await admin.call("PATCH", `/api/payments/${p2.id}`, { status: "PARTIAL", amountPaid: 999999 }, { expect: 400, name: "overpayment rejected with 400" });
}
const manual = (await admin.call("POST", "/api/payments", { leaseId, amount: 250, dueDate: day(10), notes: "API-TEST parking" })).json;
if (manual?.id) {
  await admin.call("POST", "/api/payments/bulk-update", { ids: [manual.id], status: "PAID", paidDate: day(0), method: "CARD" });
  record("bulk-update marks PAID", (await admin.call("GET", `/api/payments/${manual.id}`)).json?.status === "PAID");
}
if (p2) {
  const fee = (await admin.call("POST", "/api/late-fees", { paymentId: p2.id, percentage: 5 })).json;
  const feeId = fee?.id ?? fee?.lateFee?.id;
  record("late fee created", !!feeId, JSON.stringify(fee).slice(0, 160));
  // p2 is part-paid (1000 received): the fee is 5% of what is still owed.
  const expectedFee = Math.round((Number(p2.amount) - 1000) * 5) / 100;
  record("late fee is charged on the remaining balance", Number(fee?.amount) === expectedFee, `${fee?.amount} vs ${expectedFee}`);
  if (feeId) {
    await admin.call("PATCH", `/api/late-fees/${feeId}`, { waivedBy: "API test", notes: "waived in test" });
    await admin.call("DELETE", `/api/late-fees/${feeId}`);
  }
}
const plan = (await admin.call("POST", "/api/payment-plans", { leaseId, totalAmount: 3000, installments: 3, startDate: day(5) })).json;
record("payment plan created for 3 installments", plan?.installments === 3 && plan?.status === "ACTIVE", JSON.stringify(plan).slice(0, 160));
await admin.call("POST", `/api/leases/${leaseId}/generate-next-payment`, undefined, { expect: [200, 201, 400, 409] });
await admin.call("POST", `/api/leases/${leaseId}/commission`, { commissionAmount: 2500 }, { expect: 400, name: "commission refused without an agent" });
await admin.call("PATCH", `/api/leases/${leaseId}`, { rentAmount: 5100, agentName: "API Agent", commissionRate: 5 });
await admin.call("POST", `/api/leases/${leaseId}/commission`, { commissionAmount: 2500, notes: "API test commission" });
record("lease rent updated", Number((await admin.call("GET", `/api/leases/${leaseId}`)).json?.rentAmount) === 5100);
const renewal = await admin.call("POST", `/api/leases/${leaseId}/renew`, { newEndDate: yearsFrom(2), newRentAmount: 5250 });
record("renewal returns a lease", !!(renewal.json?.id ?? renewal.json?.lease?.id ?? renewal.json?.newLease?.id), JSON.stringify(renewal.json).slice(0, 160));
await admin.call("POST", `/api/leases/${leaseId}/deposit-refund`, { status: "PARTIAL", refundAmount: 4000, notes: "cleaning" }, { expect: [200, 201, 400, 409] });
await admin.call("POST", "/api/leases/bulk-renew", { leaseIds: [leaseId], extensionMonths: 12 }, { expect: [200, 201, 400, 409] });
for (const kind of ["yearly", "monthly", "tasdeeq"]) {
  record(`${kind} contract PDF`, isPdf(await admin.call("GET", `/api/contracts/${leaseId}/${kind}`, undefined, { raw: true })));
}

// ------------------------------------------------------------------ B. maintenance
section("B. maintenance");
const triage = (await admin.call("POST", "/api/maintenance/triage", { title: "Water leaking everywhere from ceiling", category: "PLUMBING" })).json;
record("triage flags an emergency", triage?.suggestedPriority === "URGENT", JSON.stringify(triage).slice(0, 160));
const request = (await admin.call("POST", "/api/maintenance", { unitId: unit.id, title: "API-TEST sink leak", category: "PLUMBING", priority: "HIGH" })).json;
if (request?.id) {
  await admin.call("PATCH", `/api/maintenance/${request.id}`, { status: "IN_PROGRESS", assignedTo: "Test Plumber" });
  await admin.call("PATCH", `/api/maintenance/${request.id}`, { status: "RESOLVED", resolvedDate: day(0), notes: "fixed" });
  const resolved = (await admin.call("GET", `/api/maintenance/${request.id}`)).json;
  record("maintenance resolved with date", resolved?.status === "RESOLVED" && !!resolved?.resolvedDate);
}

// ------------------------------------------------------------------ C. documents, uploads, messages
section("C. documents, uploads, messages");
{
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
  const form = new FormData();
  form.append("file", new Blob([png], { type: "image/png" }), "api-test.png");
  const upload = (await admin.call("POST", "/api/upload", form)).json;
  const url = upload?.url ?? upload?.path;
  record("upload returns a URL", !!url, JSON.stringify(upload).slice(0, 160));
  if (url) {
    const doc = (await admin.call("POST", "/api/documents", { name: "API-TEST photo", url, type: "PHOTO", tenantId: tenant.id, size: png.length })).json;
    const listed = (await admin.call("GET", `/api/documents?tenantId=${tenant.id}`)).json;
    record("document listed for tenant", JSON.stringify(listed ?? "").includes("API-TEST photo"));
    const fetched = await fetch(BASE + url, { headers: { cookie: admin.header() } });
    record("uploaded file can be opened by staff", fetched.status === 200, `status ${fetched.status} for ${url}`);
    globalThis.uploadedTenantFile = { url, docId: doc?.id };
  }
}
const thread = (await admin.call("POST", "/api/messages", { tenantId: tenant.id, subject: "API-TEST hello", body: "Message from the API test" })).json;
const threadId = thread?.threadId ?? thread?.id;
record("message thread created", !!threadId, JSON.stringify(thread).slice(0, 160));
if (threadId) await admin.call("POST", `/api/messages/${threadId}/reply`, { body: "Follow-up from the API test" });

// ------------------------------------------------------------------ D. accounting (journal, invoice PDF, reports)
section("D. accounting");
{
  const entry = (
    await admin.call("POST", "/api/accounting/journal", {
      date: day(0),
      type: "INCOME",
      category: "Rent Income",
      description: `API-TEST rent invoice ${stamp}`,
      amount: 1000,
      vatAmount: 50,
      billedToName: "Api Tester",
      propertyId: property.id,
      generateInvoice: true,
    })
  ).json;
  const entryId = entry?.id ?? entry?.entry?.id;
  record("journal entry created", !!entryId, JSON.stringify(entry).slice(0, 160));
  const duplicate = await admin.call(
    "POST",
    "/api/accounting/journal",
    { date: day(0), type: "INCOME", category: "Rent Income", description: `API-TEST rent invoice ${stamp}`, amount: 1000, propertyId: property.id },
    { expect: [200, 201, 409], name: "near-duplicate journal entry flagged or accepted" },
  );
  if (duplicate.status !== 409 && (duplicate.json?.id ?? duplicate.json?.entry?.id)) {
    record("duplicate journal entry is flagged", false, "accepted without confirmDuplicate");
  }
  if (entryId) {
    const pdf = await admin.call("GET", `/api/accounting/journal/${entryId}/pdf`, undefined, { raw: true });
    record("invoice PDF", isPdf(pdf));
    await admin.call("PATCH", `/api/accounting/journal/${entryId}`, { notes: "edited by API test", amount: 1100 });
    await admin.call("DELETE", `/api/accounting/journal/${entryId}`);
  }
  // Expenses: create, validate, list, totals in P&L and VAT, edit, delete.
  {
    const year = new Date().getFullYear();
    const plBefore = (await admin.call("GET", `/api/accounting/pl?year=${year}&propertyId=${property.id}`)).json;
    const created = await admin.call(
      "POST",
      "/api/expenses",
      { propertyId: property.id, date: day(0), category: "REPAIRS", description: `API-TEST AC repair ${stamp}`, amount: 525, vatAmount: 25, vendor: "Api Cooling LLC" },
      { expect: 201, name: "[admin] expense created" },
    );
    const expenseId = created.json?.id;
    record("new expense waits for owner approval", created.json?.approvalStatus === "PENDING", created.json?.approvalStatus);
    await admin.call("POST", "/api/expenses", { propertyId: property.id, date: day(0), category: "REPAIRS", description: "x", amount: 10, vatAmount: 20 }, { expect: 400, name: "expense VAT above the amount is rejected" });
    await admin.call("POST", "/api/expenses", { propertyId: property.id, date: day(0), category: "FOOD", description: "x", amount: 10 }, { expect: 400, name: "unknown expense category is rejected" });
    await admin.call("POST", "/api/expenses", { propertyId: "nope", date: day(0), category: "OTHER", description: "x", amount: 10 }, { expect: 404, name: "expense on unknown property is rejected" });
    const blank = await admin.call("POST", "/api/expenses", { propertyId: property.id, date: day(0), category: "OTHER", description: "   ", amount: 10 }, { expect: 400, name: "expense with a blank description is rejected" });
    record("expense validation errors are readable text", typeof blank.json?.error === "string" && blank.json.error.startsWith("description"), JSON.stringify(blank.json));
    for (const [query, label] of [
      ["year=2026&category=FOOD", "unknown category filter"],
      ["from=2026-10-01", "a start date without an end date"],
      ["year=26", "a two-digit year"],
      ["year=2026&month=13", "month 13"],
    ]) {
      await admin.call("GET", `/api/expenses?${query}`, undefined, { expect: 400, name: `expense list rejects ${label}` });
    }
    const noWorkspace = new Session("no-workspace");
    await noWorkspace.login(ADMIN_EMAIL, ADMIN_PASSWORD);
    await noWorkspace.call("POST", "/api/expenses", { propertyId: property.id, date: day(0), category: "OTHER", description: "API-TEST no workspace", amount: 10 }, { expect: 400, name: "expense can't be created without a workspace" });
    const listed = (await admin.call("GET", `/api/expenses?year=${year}&propertyId=${property.id}`)).json;
    record("expense appears in the list", Array.isArray(listed) && listed.some((e) => e.id === expenseId && e.property?.name), JSON.stringify(listed).slice(0, 160));
    const byOther = (await admin.call("GET", `/api/expenses?year=${year}&propertyId=${property.id}&category=UTILITIES`)).json;
    record("expense category filter", Array.isArray(byOther) && !byOther.some((e) => e.id === expenseId));
    const plAfter = (await admin.call("GET", `/api/accounting/pl?year=${year}&propertyId=${property.id}`)).json;
    record("expense counted in the P&L", Math.round((plAfter?.totals?.expenses - plBefore?.totals?.expenses) * 100) === 52500, `${plBefore?.totals?.expenses} -> ${plAfter?.totals?.expenses}`);
    if (expenseId) {
      const edited = (await admin.call("PATCH", `/api/expenses/${expenseId}`, { amount: 600, notes: "edited by API test" })).json;
      record("expense edit saved", Number(edited?.amount) === 600 && edited?.notes === "edited by API test", JSON.stringify(edited).slice(0, 160));
      await admin.call("PATCH", `/api/expenses/${expenseId}`, { vatAmount: 900 }, { expect: 400, name: "expense edit with VAT above the amount is rejected" });
      await noWorkspace.call("PATCH", `/api/expenses/${expenseId}`, { notes: "x" }, { expect: 400, name: "expense can't be edited without a workspace" });
      await noWorkspace.call("DELETE", `/api/expenses/${expenseId}`, undefined, { expect: 400, name: "expense can't be deleted without a workspace" });
      await admin.call("DELETE", `/api/expenses/${expenseId}`);
      await admin.call("DELETE", `/api/expenses/${expenseId}`, undefined, { expect: 404, name: "deleted expense is gone" });
    }
  }
  const year = new Date().getFullYear();
  const month = new Date().getMonth() + 1;
  for (const path of [
    `/api/accounting/pl?year=${year}`,
    `/api/accounting/ledger?year=${year}`,
    `/api/accounting/forecast`,
    `/api/accounting/export?format=csv&year=${year}`,
    `/api/accounting/export?format=pl&year=${year}`,
    `/api/accounting/export?format=quickbooks&year=${year}`,
    `/api/reports/summary?month=${month}&year=${year}`,
    `/api/reports/arrears`,
    `/api/reports/risk`,
    `/api/reports/vat?year=${year}&quarter=${Math.ceil(month / 3)}`,
    `/api/search?q=API-TEST`,
    `/api/calendar?month=${month}&year=${year}`,
  ]) {
    await admin.call("GET", path);
  }
  record("statement PDF", isPdf(await admin.call("GET", `/api/accounting/statement?propertyId=${property.id}&month=${month}&year=${year}`, undefined, { raw: true })));
  record("monthly report PDF", isPdf(await admin.call("GET", `/api/accounting/monthly-report/pdf?year=${year}&month=${month}`, undefined, { raw: true })));
  record("portfolio report PDF", isPdf(await admin.call("GET", `/api/reports/pdf?month=${month}&year=${year}`, undefined, { raw: true })));
  for (const [entity, groupBy] of [["payments", "month"], ["payments", "status"], ["payments", "property"], ["maintenance", "status"], ["leases", "status"], ["payments", "none"]]) {
    await admin.call("POST", "/api/reports/builder", { entity, groupBy, filters: {}, limit: 50 }, { name: `[admin] report builder ${entity}/${groupBy}` });
  }
}

// ------------------------------------------------------------------ D2. dashboard figures
section("D2. dashboard");
{
  // "YYYY-MM" of today in the UAE, where the business's calendar months are counted.
  const thisMonth = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dubai", year: "numeric", month: "2-digit" }).format(new Date());
  const before = (await admin.call("GET", "/api/dashboard?fresh=1", undefined, { name: "[admin] dashboard figures (fresh)" })).json?.stats;
  const months = before?.monthlyRevenue?.map((month) => month.month) ?? [];
  record("dashboard revenue covers the last 6 months, ending this month", months.length === 6 && months.at(-1) === thisMonth && months.every((month) => /^\d{4}-\d{2}$/.test(month)), months.join(","));
  const trend = before?.occupancyTrend?.map((month) => month.month) ?? [];
  record("dashboard occupancy trend covers the same 6 months", trend.join() === months.join(), trend.join(","));
  record("dashboard counts leases ending within 30 days", typeof before?.leasesEndingSoon === "number", String(before?.leasesEndingSoon));
  // A bill due at midnight on the 1st in the UAE is stored as 20:00 UTC the day before; it must count in this month.
  const uaeMidnightFirst = new Date(`${thisMonth}-01T00:00:00+04:00`).toISOString().replace("T", " ").replace("Z", "");
  await sql(`insert into "Payment" (id, "leaseId", amount, "dueDate", "updatedAt") values ($1, $2, 777, $3::timestamp, now())`, [`apidash${stamp}`, leaseId, uaeMidnightFirst]);
  const after = (await admin.call("GET", "/api/dashboard?fresh=1", undefined, { name: "[admin] dashboard figures after a new bill" })).json?.stats;
  const billed = (stats) => stats?.monthlyRevenue?.find((month) => month.month === thisMonth)?.expected ?? NaN;
  record("a bill due on the 1st (UAE midnight) counts in that month", Math.round(billed(after) - billed(before)) === 777, `${billed(before)} -> ${billed(after)}`);
  await sql(`delete from "Payment" where id = $1`, [`apidash${stamp}`]);
}

// ------------------------------------------------------------------ E. inventory, utilities, short-term rentals
section("E. inventory, utilities, short-term rentals");
{
  const item = (await admin.call("POST", "/api/inventory", { name: "API-TEST towels", category: "LINEN", quantity: 10, minQuantity: 4, propertyId: property.id })).json;
  if (item?.id) {
    await admin.call("PATCH", `/api/inventory/${item.id}`, { quantity: 2 });
    await admin.call("GET", `/api/inventory/${item.id}`);
    await admin.call("DELETE", `/api/inventory/${item.id}`);
  }
  const utility = (await admin.call("POST", "/api/utilities", { unitId: unit.id, type: "FEWA", accountNumber: "API-1" })).json;
  if (utility?.id) {
    await admin.call("PATCH", `/api/utilities/${utility.id}`, { providerName: "FEWA Ajman" });
    const bill = (await admin.call("POST", `/api/utilities/${utility.id}/bills`, { billDate: day(-5), amount: 420.5, dueDate: day(10) })).json;
    if (bill?.id) {
      await admin.call("PATCH", `/api/utilities/${utility.id}/bills/${bill.id}`, { status: "PAID", paidDate: day(0) });
      await admin.call("DELETE", `/api/utilities/${utility.id}/bills/${bill.id}`);
    }
    await admin.call("DELETE", `/api/utilities/${utility.id}`);
  }
  const account = (await admin.call("POST", "/api/str/accounts", { name: "API-TEST Booking", channel: "BOOKING_COM", unitId: unit.id, nightlyRate: 300 })).json;
  if (account?.id) {
    const reservation = (
      await admin.call("POST", "/api/str/reservations", {
        bookingAccountId: account.id,
        bookingRef: `API-${stamp}`,
        guestName: "Api Guest",
        checkIn: day(20),
        checkOut: day(23),
        totalAmount: 900,
        commission: 135,
        netPayout: 765,
      })
    ).json;
    const reservationId = reservation?.id ?? reservation?.data?.id;
    if (reservationId) {
      await admin.call("PATCH", `/api/str/reservations/${reservationId}`, { status: "CHECKED_IN", checkIn: day(21) });
      await admin.call("GET", `/api/str/reservations/${reservationId}`);
      await admin.call("DELETE", `/api/str/reservations/${reservationId}`);
    }
    await admin.call("PATCH", `/api/str/accounts/${account.id}`, { nightlyRate: 320 });
    await admin.call("DELETE", `/api/str/accounts/${account.id}`);
  }
}

// ------------------------------------------------------------------ F. bank reconciliation, payment import
section("F. reconciliation, import");
{
  const pending = schedule[2];
  if (pending) {
    const csv = `Date,Description,Amount,Reference\n${day(0)},API-TEST transfer,${Number(pending.amount).toFixed(2)},APIREF${stamp}\n${day(0)},API-TEST unknown,12.34,X`;
    await admin.call("POST", "/api/reconciliation/import", { bankName: "API Bank", csv });
    await admin.call("POST", "/api/reconciliation?dryRun=1");
    await admin.call("GET", "/api/reconciliation?status=UNMATCHED");
  }
  const imported = await admin.call("POST", "/api/payments/import", [
    { leaseId, amount: 123.45, dueDate: day(40), status: "PENDING", notes: "API-TEST import" },
    { leaseId: "does-not-exist", amount: 5, dueDate: day(40) },
  ], { expect: [200, 201, 207, 400] });
  record("payment import reports the bad row", JSON.stringify(imported.json ?? "").includes("not found"), JSON.stringify(imported.json).slice(0, 200));
}

// ------------------------------------------------------------------ G. notifications, tenant messaging, workspace
section("G. notifications, messaging, workspace");
{
  await admin.call("POST", "/api/notifications/generate");
  const notes = (await admin.call("GET", "/api/notifications")).json;
  const list = Array.isArray(notes) ? notes : (notes?.notifications ?? notes?.data ?? []);
  if (list[0]?.id) await admin.call("PATCH", `/api/notifications/${list[0].id}`, { read: true });
  await admin.call("POST", "/api/notifications/mark-all-read");
  const brokenLinks = [];
  for (const n of list) {
    if (!n.link) continue;
    const r = await fetch(BASE + n.link, { headers: { cookie: admin.header() }, redirect: "manual" });
    if (r.status === 404) brokenLinks.push(n.link.replace(/[a-z0-9]{24,}/, ":id"));
  }
  record("notification links open real pages", brokenLinks.length === 0, [...new Set(brokenLinks)].join(", "));
  await admin.call("POST", "/api/tenants/remind", { tenantIds: [tenant.id], channel: "email" });
  const emailOk = [200, 201, ...(process.env.RESEND_API_KEY ? [] : [503])];
  await admin.call("POST", "/api/tenants/mass-email", { tenantIds: [tenant.id], subject: "API-TEST", body: "Hello from the API test" }, { expect: emailOk });
  await admin.call("POST", "/api/tenants/email-campaign", { group: "overdue", subject: "API-TEST campaign", body: "Hello" }, { expect: emailOk });
  await admin.call("GET", "/api/tenants/email-campaign");
  await admin.call("POST", "/api/workspace/switch", { brand: "SWISS_HOMES" });
  record("workspace switch sets cookie", admin.cookies.get("active-brand") === "SWISS_HOMES", admin.cookies.get("active-brand"));
  await admin.call("POST", "/api/workspace/switch", { brand: "NOPE" }, { expect: 400, name: "invalid workspace rejected" });
  await admin.call("POST", "/api/workspace/switch", { brand: "SWISS_PROPERTIES" });
}

// ------------------------------------------------------------------ H. users, password reset, two-factor login
section("H. users, password reset, 2FA");
for (const path of ["/forgot-password", "/reset-password", "/portal/forgot-password", "/portal/reset-password", "/owner/forgot-password", "/owner/reset-password"]) {
  const response = await fetch(BASE + path, { redirect: "manual", headers: { "x-real-ip": "127.200.1.1" } });
  record(`${path} opens without signing in`, response.status === 200, `status ${response.status} ${response.headers.get("location") ?? ""}`);
}
{
  const managerEmail = `manager${stamp}@example.com`;
  const user = (await admin.call("POST", "/api/users", { name: "API Manager", email: managerEmail, password: "Initial123!", role: "MANAGER" })).json;
  const userId = user?.id ?? user?.user?.id;
  record("user created", !!userId, JSON.stringify(user).slice(0, 160));
  await admin.call("PATCH", `/api/users/${userId}`, { name: "API Manager Renamed" });
  await admin.call("POST", "/api/users", { name: "Dup", email: managerEmail, password: "Initial123!", role: "MANAGER" }, { expect: [400, 409], name: "duplicate user email rejected" });

  const manager = new Session("manager");
  record("manager login", !!(await manager.login(managerEmail, "Initial123!")).session?.user?.id);
  await manager.call("PATCH", "/api/users/me", { name: "Manager Self-Renamed" });
  await manager.call("POST", "/api/users/me/password", { currentPassword: "wrong", newPassword: "Changed123!" }, { expect: [400, 401, 403], name: "wrong current password rejected" });
  await manager.call("POST", "/api/users/me/password", { currentPassword: "Initial123!", newPassword: "Changed123!" });
  await manager.call("GET", "/api/users", undefined, { expect: [200, 403], name: "[manager] GET /api/users (admin-only?)" });

  // Password reset by email link
  await admin.call("POST", "/api/auth/forgot-password", { email: managerEmail, portal: "ADMIN" });
  const [token] = await sql(`select token from "PasswordResetToken" where "entityId" = $1 and "usedAt" is null order by "expiresAt" desc limit 1`, [userId]);
  record("reset token stored", !!token);
  if (token) {
    await admin.call("POST", "/api/auth/reset-password", { token: token.token, password: "ResetPass123!", portal: "ADMIN" });
    await admin.call("POST", "/api/auth/reset-password", { token: token.token, password: "Another123!", portal: "ADMIN" }, { expect: [400, 410], name: "reset token can't be reused" });
    record("login with reset password", !!(await new Session("reset").login(managerEmail, "ResetPass123!")).session?.user?.id);
  }
  await admin.call("POST", "/api/auth/forgot-password", { email: "nobody@example.com", portal: "ADMIN" }, { name: "forgot-password for unknown email doesn't leak" });

  // Two-factor authentication
  const m2 = new Session("manager-2fa");
  await m2.login(managerEmail, "ResetPass123!");
  const setup = (await m2.call("POST", "/api/auth/2fa/setup", { secret: "x", code: "000000" }, { expect: 400, name: "2FA setup rejects a wrong code" })).json;
  const begin = (await m2.call("GET", "/api/auth/2fa/setup")).json;
  if (begin?.secret) {
    const enabled = (await m2.call("POST", "/api/auth/2fa/setup", { secret: begin.secret, code: authenticator.generate(begin.secret) })).json;
    record("2FA enabled with backup codes", enabled?.backupCodes?.length === 8);
    const noCode = await new Session("no-code").login(managerEmail, "ResetPass123!");
    record("login without 2FA code is refused", !noCode.session?.user && /2FA_REQUIRED/.test(decodeURIComponent(noCode.location)), noCode.location);
    const withCode = await new Session("with-code").login(managerEmail, "ResetPass123!", { twoFactorToken: authenticator.generate(begin.secret) });
    record("login with 2FA code works", !!withCode.session?.user?.id);
    const backup = await new Session("backup").login(managerEmail, "ResetPass123!", { twoFactorToken: enabled.backupCodes[0] });
    record("login with a backup code works", !!backup.session?.user?.id);
    const reused = await new Session("backup-reuse").login(managerEmail, "ResetPass123!", { twoFactorToken: enabled.backupCodes[0] });
    record("backup code works only once", !reused.session?.user);
    await m2.call("POST", "/api/auth/2fa/disable", { code: authenticator.generate(begin.secret) });
  }
  void setup;
  await admin.call("DELETE", `/api/users/${userId}`);
}

// ------------------------------------------------------------------ I. tenant portal
section("I. tenant portal");
const portal = new Session("tenant");
{
  await admin.call("PATCH", `/api/tenants/${tenant.id}`, { portalPassword: "PortalPass123" });
  await portal.call("POST", "/api/portal/login", { email: tenantEmail, password: "wrong-password" }, { expect: 401, name: "portal login rejects wrong password" });
  await portal.call("POST", "/api/portal/login", { email: tenantEmail.toUpperCase(), password: "PortalPass123" });
  const me = (await portal.call("GET", "/api/portal/me")).json;
  record("portal sees own tenant record", JSON.stringify(me ?? "").includes(tenant.id), JSON.stringify(me).slice(0, 120));
  const payments = (await portal.call("GET", "/api/portal/payments")).json;
  record("portal lists the tenant's payments", JSON.stringify(payments ?? "").includes(schedule[0]?.id ?? "none"));
  await portal.call("GET", "/api/portal/documents");
  await portal.call("GET", "/api/portal/messages");
  const download = await portal.call("GET", "/api/portal/payments/download");
  record("receipt download includes payments from before the renewal", download.buffer.toString().includes(schedule[0]?.receiptNumber ?? "REC-"), download.buffer.toString().slice(0, 80));
  if (globalThis.uploadedTenantFile) {
    const { url, docId } = globalThis.uploadedTenantFile;
    const opened = await fetch(BASE + url, { headers: { cookie: portal.header() } });
    record("tenant can open a document attached to them", opened.status === 200, `status ${opened.status}`);
    if (docId) await admin.call("DELETE", `/api/documents/${docId}`);
  }
  if (schedule[0]) record("portal receipt PDF", isPdf(await portal.call("GET", `/api/portal/receipts/${schedule[0].id}`, undefined, { raw: true })));
  const otherPayment = (await sql(`select p.id from "Payment" p join "Lease" l on l.id = p."leaseId" where l."tenantId" <> $1 limit 1`, [tenant.id]))[0];
  if (otherPayment) await portal.call("GET", `/api/portal/receipts/${otherPayment.id}`, undefined, { expect: [403, 404], name: "portal can't open another tenant's receipt", raw: true });
  const portalRequest = (await portal.call("POST", "/api/portal/maintenance", { title: "API-TEST AC not cooling", category: "HVAC" })).json;
  await portal.call("GET", "/api/portal/maintenance");
  if (request?.id) {
    await admin.call("PATCH", `/api/maintenance/${request.id}`, { status: "CLOSED" });
    await portal.call("POST", `/api/portal/maintenance/${request.id}/survey`, { rating: 5, wouldRecommend: true, feedback: "quick fix" }, { expect: [200, 201, 400, 404, 409] });
  }
  if (threadId) await portal.call("POST", `/api/portal/messages/${threadId}`, { body: "Reply from the tenant portal" });
  await portal.call("PATCH", "/api/portal/profile", { phone: "+971509998877", emergencyContact: "Mum +41 79 000 00 00" });
  await portal.call("PATCH", "/api/portal/profile/password", { currentPassword: "PortalPass123", newPassword: "PortalPass456" });
  await portal.call("POST", "/api/portal/lease/renewal", { message: "I would like to renew" });
  await portal.call("POST", "/api/portal/lease/moveout", { moveOutDate: day(60), reason: "API test" });
  await portal.call("POST", "/api/portal/lease/moveout", { moveOutDate: day(-1) }, { expect: 400, name: "move-out date in the past rejected" });
  await portal.call("POST", "/api/portal/push", { endpoint: "https://push.example.com/api-test", keys: { p256dh: "BAAA", auth: "AAAA" } });
  await portal.call("DELETE", "/api/portal/push", { endpoint: "https://push.example.com/api-test" });
  if (schedule[3]) await portal.call("POST", "/api/portal/checkout", { paymentId: schedule[3].id }, { expect: [200, 400, 501, 502, 503], name: "portal checkout (Stripe not configured) fails gracefully" });
  await portal.call("POST", "/api/portal/logout");
  await portal.call("GET", "/api/portal/me", undefined, { expect: 401, name: "portal logged out" });
  if (portalRequest?.id) await admin.call("DELETE", `/api/maintenance/${portalRequest.id}`);
}

// ------------------------------------------------------------------ J. owner (investor) portal
section("J. owner portal");
{
  const ownerEmail = `owner${stamp}@example.com`;
  const [owner] = await sql(
    `insert into "PropertyOwner" (id, "firstName", "lastName", email, "portalPassword", "updatedAt") values ($1, 'Api', 'Owner', $2, $3, now()) returning id`,
    [`apiowner${stamp}`, ownerEmail, await bcrypt.hash("OwnerPass123", 10)],
  );
  await sql(`insert into "OwnerProperty" (id, "ownerId", "propertyId", "sharePercent") values ($1, $2, $3, 100)`, [`apiop${stamp}`, owner.id, property.id]);
  const expense = (
    await admin.call("POST", "/api/expenses", { propertyId: property.id, date: day(0), category: "MAINTENANCE", description: "API-TEST boiler", amount: 800 })
  ).json;
  const investor = new Session("owner");
  await investor.call("POST", "/api/owner/login", { email: ownerEmail, password: "nope" }, { expect: 401, name: "owner login rejects wrong password" });
  await investor.call("POST", "/api/owner/login", { email: ownerEmail, password: "OwnerPass123" });
  const portfolio = (await investor.call("GET", "/api/owner/portfolio")).json;
  record("owner portfolio shows the property", JSON.stringify(portfolio ?? "").includes(property.id), JSON.stringify(portfolio).slice(0, 160));
  await investor.call("GET", "/api/owner/documents");
  await investor.call("GET", "/api/owner/expenses");
  if (expense?.id) {
    await investor.call("POST", `/api/owner/expenses/${expense.id}/approve`, { decision: "APPROVED", notes: "ok" });
    const [after] = await sql(`select "approvalStatus" from "Expense" where id = $1`, [expense.id]);
    record("owner approval stored", after?.approvalStatus === "APPROVED", after?.approvalStatus);
    await investor.call("POST", `/api/owner/expenses/${expense.id}/approve`, { decision: "REJECTED" }, { expect: 409, name: "owner can't reverse a decision already made" });
    await admin.call("PATCH", `/api/expenses/${expense.id}`, { notes: "receipt attached" });
    const [notesOnly] = await sql(`select "approvalStatus" from "Expense" where id = $1`, [expense.id]);
    record("editing only notes keeps the owner's approval", notesOnly?.approvalStatus === "APPROVED", notesOnly?.approvalStatus);
    await admin.call("PATCH", `/api/expenses/${expense.id}`, { amount: 950 });
    const [reopened] = await sql(`select "approvalStatus", "approvedAt" from "Expense" where id = $1`, [expense.id]);
    record("changing an approved amount sends it back to the owner", reopened?.approvalStatus === "PENDING" && reopened?.approvedAt === null, JSON.stringify(reopened));
    for (const [change, label] of [[{ date: day(-40) }, "date"], [{ vatAmount: 45 }, "VAT"]]) {
      await investor.call("POST", `/api/owner/expenses/${expense.id}/approve`, { decision: "APPROVED" });
      await admin.call("PATCH", `/api/expenses/${expense.id}`, change);
      const [after] = await sql(`select "approvalStatus" from "Expense" where id = $1`, [expense.id]);
      record(`changing an approved ${label} sends it back to the owner`, after?.approvalStatus === "PENDING", after?.approvalStatus);
    }
    await admin.call("DELETE", `/api/expenses/${expense.id}`);
  }
  await investor.call("POST", "/api/owner/logout");
  await sql(`delete from "PropertyOwner" where id = $1`, [owner.id]);
}

// ------------------------------------------------------------------ K. scheduled jobs, webhook
section("K. scheduled jobs, webhook");
for (const job of ["backup-alert", "cleanup", "dunning", "generate-payments", "heartbeat-alert", "late-fees", "lease-expiry", "notifications", "rent-reminders", "utility-overdue"]) {
  await admin.call("GET", `/api/cron/${job}`, undefined, { expect: 401, name: `cron ${job} refuses without secret`, headers: { authorization: "Bearer wrong" } });
  await admin.call("GET", `/api/cron/${job}`, undefined, { name: `cron ${job} runs`, headers: { authorization: `Bearer ${process.env.CRON_SECRET}` } });
}
await admin.call("POST", "/api/webhooks/stripe", '{"type":"checkout.session.completed"}', {
  expect: [400, 401, 503],
  name: "Stripe webhook rejects unsigned events",
  headers: { "content-type": "application/json", "stripe-signature": "t=1,v1=bad" },
});

// ------------------------------------------------------------------ L. one active lease per unit
section("L. lease integrity");
{
  const unit2 = (await admin.call("POST", "/api/units", { propertyId: property.id, unitNumber: `T2-${stamp}`, type: "STUDIO", rentAmount: 3000 })).json;
  const tenantB = (await admin.call("POST", "/api/tenants", { firstName: "Old", lastName: `Tenant${stamp}` })).json;
  const tenantC = (await admin.call("POST", "/api/tenants", { firstName: "New", lastName: `Tenant${stamp}` })).json;
  const oldLease = (await admin.call("POST", "/api/leases", { tenantId: tenantB.id, unitId: unit2.id, startDate: monthStart(-12), endDate: day(-1, new Date(monthStart(0))), rentAmount: 3000 })).json;
  await admin.call("PATCH", `/api/leases/${oldLease.id}`, { status: "EXPIRED" });
  const newLease = (await admin.call("POST", "/api/leases", { tenantId: tenantC.id, unitId: unit2.id, startDate: monthStart(0), endDate: yearsFrom(1), rentAmount: 3200 })).json;
  record("new tenant can lease the unit after the old lease expired", !!newLease?.id);
  const bulk = (await admin.call("POST", "/api/leases/bulk-renew", { leaseIds: [oldLease.id], extensionMonths: 12 })).json;
  record("bulk renew refuses to revive a lease on a re-let unit", bulk?.renewed === 0, JSON.stringify(bulk).slice(0, 200));
  await admin.call("POST", `/api/leases/${oldLease.id}/renew`, { newEndDate: yearsFrom(2), newRentAmount: 3000 }, { expect: 409, name: "renewing a superseded lease is refused" });
  await admin.call("PATCH", `/api/leases/${oldLease.id}`, { status: "ACTIVE" }, { expect: 409, name: "re-activating a lease on a re-let unit is refused" });
  const renewedNew = await admin.call("POST", `/api/leases/${newLease.id}/renew`, { newEndDate: yearsFrom(2), newRentAmount: 3300 });
  record("the current lease can still be renewed", renewedNew.status === 200 || renewedNew.status === 201);
  await admin.call("POST", `/api/leases/${newLease.id}/renew`, { newEndDate: yearsFrom(3), newRentAmount: 3400 }, { expect: 409, name: "renewing the same lease twice is refused" });
  const [{ active }] = await sql(`select count(*)::int as active from "Lease" where "unitId" = $1 and status = 'ACTIVE'`, [unit2.id]);
  record("unit ends with exactly one active lease", active === 1, `${active} active`);
  await sql(`delete from "Tenant" where id = any($1)`, [[tenantB.id, tenantC.id]]);
}

// ------------------------------------------------------------------ M. login brute-force protection
// Uses made-up client IPs (X-Forwarded-For; production's proxy.php strips that header and
// sets X-Real-IP itself) so this test can't lock out the other test sessions.
section("M. login protection");
{
  const office = `10.${stamp.slice(0, 2)}.1.1`;
  let allIn = true;
  for (let i = 0; i < 7; i++) allIn &&= !!(await new Session("office").login(ADMIN_EMAIL, ADMIN_PASSWORD, {}, office)).session?.user;
  record("7 correct logins from one office IP all succeed", allIn);
  const victimEmail = `victim${stamp}@example.com`;
  await admin.call("POST", "/api/users", { name: "Victim", email: victimEmail, password: "Victim123!", role: "MANAGER" });
  const attacker = `10.${stamp.slice(0, 2)}.2.2`;
  for (let i = 0; i < 5; i++) await new Session("attacker").login(victimEmail, `guess-${i}`, {}, attacker);
  const afterGuesses = await new Session("attacker").login(victimEmail, "Victim123!", {}, attacker);
  record("after 5 wrong passwords even the right one is refused", !afterGuesses.session?.user && afterGuesses.location.includes("TOO_MANY_ATTEMPTS"), afterGuesses.location);
  const otherIp = await new Session("elsewhere").login(victimEmail, "Victim123!", {}, `10.${stamp.slice(0, 2)}.3.3`);
  record("the targeted account stays locked from other IPs", !otherIp.session?.user);
  const sameIpOtherUser = await new Session("attacker").login(ADMIN_EMAIL, ADMIN_PASSWORD, {}, attacker);
  record("the attacking IP stays locked for other accounts", !sameIpOtherUser.session?.user);
  await sql(`delete from "User" where email = $1`, [victimEmail]);
}

// ------------------------------------------------------------------ P. payment rules
// Billing schedule for quarterly/yearly leases, what "paid" and "unpaid" store, bulk
// updates, bank matching, Stripe webhooks (signed locally when STRIPE_WEBHOOK_SECRET is
// set) and import. Uses its own property so the bills are predictable.
section("P. payment rules");
{
  const payProperty = (
    await admin.call("POST", "/api/properties", {
      name: `API-TEST Pay ${stamp}`,
      street: "2 Test Street",
      city: "Ajman",
      emirate: "Ajman",
      zip: "00000",
      type: "APARTMENT",
      brand: "SWISS_PROPERTIES",
    })
  ).json;
  const payTenant = (await admin.call("POST", "/api/tenants", { firstName: "Pay", lastName: `Tester${stamp}`, email: `pay${stamp}@example.com` })).json;
  const newUnit = async (code) =>
    (await admin.call("POST", "/api/units", { propertyId: payProperty.id, unitNumber: `P${code}-${stamp}`, type: "STUDIO", rentAmount: 1000 })).json;
  const [unitY, unitQ, unitM] = [await newUnit("Y"), await newUnit("Q"), await newUnit("M")];
  const leaseY = (await admin.call("POST", "/api/leases", { tenantId: payTenant.id, unitId: unitY.id, startDate: monthStart(-6), endDate: day(-1, new Date(monthStart(6))), rentAmount: 2000, installmentsPerYear: 1 })).json;
  const leaseQ = (await admin.call("POST", "/api/leases", { tenantId: payTenant.id, unitId: unitQ.id, startDate: monthStart(-10), endDate: day(-1, new Date(monthStart(2))), rentAmount: 1000, installmentsPerYear: 4 })).json;
  const leaseM = (await admin.call("POST", "/api/leases", { tenantId: payTenant.id, unitId: unitM.id, startDate: monthStart(-2), rentAmount: 1500 })).json;
  const billColumns = `id, amount::float as amount, "amountPaid"::float as "amountPaid", status, method, "receiptNumber",
    to_char("dueDate", 'YYYY-MM-DD') as due, to_char("paidDate", 'YYYY-MM-DD') as paid`;
  const billsOf = (leaseId) => sql(`select ${billColumns} from "Payment" where "leaseId" = $1 order by "dueDate"`, [leaseId]);
  const bill = async (id) => (await sql(`select ${billColumns} from "Payment" where id = $1`, [id]))[0];
  const monthIndex = (date) => Number(date.slice(0, 4)) * 12 + Number(date.slice(5, 7));
  const describe = (bills) => bills.map((b) => `${b.due}=${b.amount}`).join(", ");

  // Billing schedule
  await admin.call("GET", "/api/cron/generate-payments", undefined, { name: "billing cron runs", headers: { authorization: `Bearer ${process.env.CRON_SECRET}` } });
  const yBills = await billsOf(leaseY.id);
  record("yearly lease keeps one bill of 24,000 after the billing cron", yBills.length === 1 && yBills[0].amount === 24000, describe(yBills));
  const qBills = await billsOf(leaseQ.id);
  record("quarterly lease keeps 4 bills of 3,000 after the billing cron", qBills.length === 4 && qBills.every((b) => b.amount === 3000), describe(qBills));
  const mBills = await billsOf(leaseM.id);
  record(
    "open-ended monthly lease is extended month by month at 1,500",
    mBills.length >= 4 && mBills.every((b, i) => b.amount === 1500 && b.due.endsWith("-01") && (i === 0 || monthIndex(b.due) === monthIndex(mBills[i - 1].due) + 1)),
    describe(mBills),
  );
  const next = (await admin.call("POST", `/api/leases/${leaseM.id}/generate-next-payment`, undefined, { expect: 201 })).json;
  record(
    "generate-next-payment adds the following month at the monthly rent",
    Number(next?.amount) === 1500 && monthIndex(next?.dueDate ?? "0000-00") === monthIndex(mBills[mBills.length - 1].due) + 1,
    JSON.stringify(next).slice(0, 160),
  );

  // Paid / unpaid
  const yBill = yBills[0];
  await admin.call("PATCH", `/api/payments/${yBill.id}`, { status: "PAID", method: "CASH" });
  let b = await bill(yBill.id);
  record("marking paid without a date stores today, the full amount and a receipt number", b.status === "PAID" && b.amountPaid === 24000 && b.paid === day(0) && /^REC-/.test(b.receiptNumber ?? ""), JSON.stringify(b));
  const yReceipt = b.receiptNumber;
  await admin.call("PATCH", `/api/payments/${yBill.id}`, { status: "OVERDUE" });
  b = await bill(yBill.id);
  record("setting a paid bill back to overdue clears the money and the paid date", b.status === "OVERDUE" && b.amountPaid === 0 && b.paid === null && b.receiptNumber === yReceipt, JSON.stringify(b));
  await admin.call("GET", `/api/receipts/${yBill.id}/pdf`, undefined, { expect: 409, raw: true, name: "no receipt PDF for an unpaid bill" });
  const arrears = (await admin.call("GET", "/api/reports/arrears")).json;
  record("arrears report counts the 24,000 as owed again", arrears?.rows?.find((r) => r.paymentId === yBill.id)?.outstanding === 24000);
  await admin.call("PATCH", `/api/payments/${yBill.id}`, { status: "PENDING", amountPaid: 5 }, { expect: 400, name: "pending with money received is rejected" });

  // Part payment completed by bank matching; ambiguous and outgoing transactions left alone
  const [q0, q1, q2, q3] = qBills;
  const reference = `QREF${stamp}`;
  await admin.call("PATCH", `/api/payments/${q0.id}`, { status: "PARTIAL", amountPaid: 1000, paidDate: day(-3), method: "CHEQUE", notes: `Cheque ${reference}` });
  b = await bill(q0.id);
  record("part payment stores 1,000 received on its date", b.status === "PARTIAL" && b.amountPaid === 1000 && b.paid === day(-3), JSON.stringify(b));
  const arrearsPartial = (await admin.call("GET", "/api/reports/arrears")).json;
  record("arrears report shows the 2,000 still owed on the part-paid bill", arrearsPartial?.rows?.find((r) => r.paymentId === q0.id)?.outstanding === 2000);
  const bankCsv = [
    "Date,Description,Amount,Reference",
    `${day(0)},API-TEST rest of cheque,2000.00,${reference}`,
    `${day(0)},API-TEST refund paid out,-3000.00,OUT${stamp}`,
    `${q1.due},API-TEST same rent no reference,3000.00,`,
  ].join("\n");
  await admin.call("POST", "/api/reconciliation/import", { bankName: "API Bank", csv: bankCsv });
  await admin.call("POST", "/api/reconciliation");
  b = await bill(q0.id);
  record("bank transfer with a matching reference completes the part-paid bill", b.status === "PAID" && b.amountPaid === 3000 && /^REC-/.test(b.receiptNumber ?? ""), JSON.stringify(b));
  const q1After = await bill(q1.id);
  record("same-amount transfer without a reference is only suggested, not applied", q1After.status !== "PAID" && q1After.amountPaid === 0, JSON.stringify(q1After));
  const [outgoing] = await sql(`select status from "BankTransaction" where reference = $1`, [`OUT${stamp}`]);
  record("money going out is never matched to rent", outgoing?.status === "UNMATCHED", JSON.stringify(outgoing));
  const [matched] = await sql(`select status, "matchedPaymentId" from "BankTransaction" where reference = $1`, [reference]);
  record("matched bank transaction points at the bill", matched?.status === "MATCHED" && matched.matchedPaymentId === q0.id, JSON.stringify(matched));

  // Bulk updates
  await admin.call("POST", "/api/payments/bulk-update", { ids: [q2.id, q3.id], status: "PAID", method: "BANK_TRANSFER" });
  const bulkPaid = [await bill(q2.id), await bill(q3.id)];
  record("bulk mark paid without a date stores today, full amounts and receipt numbers", bulkPaid.every((x) => x.status === "PAID" && x.amountPaid === 3000 && x.paid === day(0) && /^REC-/.test(x.receiptNumber ?? "")), JSON.stringify(bulkPaid));
  const again = (await admin.call("POST", "/api/payments/bulk-update", { ids: [q2.id], status: "PAID", paidDate: day(-30), method: "CASH" })).json;
  record("bulk mark paid leaves an already-paid bill and its date alone", again?.unchanged === 1 && (await bill(q2.id)).paid === day(0), JSON.stringify(again));
  await admin.call("POST", "/api/payments/bulk-update", { ids: [q3.id], status: "PENDING" });
  b = await bill(q3.id);
  record("bulk mark pending clears money received and the paid date", b.status === "PENDING" && b.amountPaid === 0 && b.paid === null, JSON.stringify(b));

  // New paid bill, import
  const extra = (await admin.call("POST", "/api/payments", { leaseId: leaseM.id, amount: 99, dueDate: day(5), status: "PAID", method: "CASH", notes: "API-TEST key deposit", force: true })).json;
  b = extra?.id ? await bill(extra.id) : null;
  record("recording a new paid bill stores today, the full amount and a receipt number", b?.status === "PAID" && b.amountPaid === 99 && b.paid === day(0) && /^REC-/.test(b.receiptNumber ?? ""), JSON.stringify(b));
  const importResult = (
    await admin.call("POST", "/api/payments/import", [
      { leaseId: leaseM.id, amount: 50, dueDate: day(70), status: "PAID", method: "CHEQUE", notes: "API-TEST import cheque" },
      { leaseId: leaseM.id, amount: 60, dueDate: day(100), status: "PAID", paidDate: day(-1) },
      { leaseId: leaseM.id, amount: 1500, dueDate: mBills[0].due, status: "PENDING" },
    ])
  ).json;
  const importedRows = await sql(
    `select amount::float as amount, "amountPaid"::float as "amountPaid", method, to_char("paidDate", 'YYYY-MM-DD') as paid
     from "Payment" where "leaseId" = $1 and amount in (50, 60) order by amount`,
    [leaseM.id],
  );
  record(
    "imported PAID rows count as received (paid date from the file, else the due date)",
    importedRows.length === 2 && importedRows[0].amountPaid === 50 && importedRows[0].paid === day(70) && importedRows[0].method === "CHEQUE" && importedRows[1].amountPaid === 60 && importedRows[1].paid === day(-1),
    JSON.stringify(importedRows),
  );
  record("import reports a row that duplicates an existing bill", importResult?.imported === 2 && JSON.stringify(importResult?.errors ?? "").includes("skipped"), JSON.stringify(importResult));

  // Stripe webhook: full payment, replayed event, part payment then the rest
  if (process.env.STRIPE_WEBHOOK_SECRET) {
    const Stripe = require("stripe");
    const signer = new Stripe("sk_test_signing_only");
    const sendCheckout = async (paymentId, sessionId, amountTotal) => {
      const payload = JSON.stringify({
        id: `evt_${sessionId}`,
        object: "event",
        type: "checkout.session.completed",
        data: { object: { id: sessionId, object: "checkout.session", metadata: { paymentId }, payment_status: "paid", amount_total: amountTotal, currency: "aed" } },
      });
      const signature = signer.webhooks.generateTestHeaderString({ payload, secret: process.env.STRIPE_WEBHOOK_SECRET });
      return (
        await admin.call("POST", "/api/webhooks/stripe", payload, {
          name: `Stripe webhook accepts signed event ${sessionId.slice(-5)}`,
          headers: { "content-type": "application/json", "stripe-signature": signature },
        })
      ).json;
    };
    const [m0, m1] = mBills;
    await sendCheckout(m0.id, `cs_test_${stamp}_full`, 150000);
    b = await bill(m0.id);
    record("card payment marks the bill paid with amount, date, method and receipt number", b.status === "PAID" && b.amountPaid === 1500 && b.paid === day(0) && b.method === "CARD" && /^REC-/.test(b.receiptNumber ?? ""), JSON.stringify(b));
    const replay = await sendCheckout(m0.id, `cs_test_${stamp}_full`, 150000);
    record("a repeated Stripe event is not counted twice", replay?.settled === false && (await bill(m0.id)).amountPaid === 1500, JSON.stringify(replay));
    await sendCheckout(m1.id, `cs_test_${stamp}_part1`, 50000);
    b = await bill(m1.id);
    record("a smaller card payment leaves the bill part-paid", b.status === "PARTIAL" && b.amountPaid === 500, JSON.stringify(b));
    await sendCheckout(m1.id, `cs_test_${stamp}_part2`, 100000);
    b = await bill(m1.id);
    record("paying the rest by card completes the bill", b.status === "PAID" && b.amountPaid === 1500 && /^REC-/.test(b.receiptNumber ?? ""), JSON.stringify(b));
  }

  const bigPage = (await admin.call("GET", "/api/payments?pageSize=500")).json;
  record("payments list returns up to 500 bills per page", bigPage?.pageSize === 500 && Array.isArray(bigPage?.data));
  await sql(`delete from "BankTransaction" where description like 'API-TEST%'`);
  await sql(`delete from "Property" where id = $1`, [payProperty.id]);
  await sql(`delete from "Tenant" where id = $1`, [payTenant.id]);
}

// ------------------------------------------------------------------ Q. fixes from the full audit (2026-10-31)
section("Q. audit fixes");
{
  // A fresh session: the main admin session has used up much of its per-minute write allowance.
  const admin = new Session("admin-q");
  await admin.login(ADMIN_EMAIL, ADMIN_PASSWORD);
  admin.cookies.set("active-brand", "SWISS_PROPERTIES");
  const png = Buffer.from(
    "89504E470D0A1A0A0000000D49484452000000010000000108060000001F15C4890000000D49444154789C6360000002000154A24F5D0000000049454E44AE426082",
    "hex",
  );
  const upload = async () => {
    const form = new FormData();
    form.append("file", new Blob([png], { type: "image/png" }), "audit.png");
    return (await admin.call("POST", "/api/upload", form)).json?.url;
  };
  // Property photos and Emirates ID copies are stored on the record, not as Documents.
  const photoUrl = await upload();
  await admin.call("PATCH", `/api/properties/${property.id}`, { images: [photoUrl] });
  await admin.call("GET", photoUrl, undefined, { raw: true, name: "staff can open a property photo" });
  const idUrl = await upload();
  await admin.call("PATCH", `/api/tenants/${tenant.id}`, { emiratesIdCopy: idUrl, portalPassword: "PortalPass789" });
  await admin.call("GET", idUrl, undefined, { raw: true, name: "staff can open a tenant's Emirates ID copy" });
  const strayUrl = await upload();
  await admin.call("GET", strayUrl, undefined, { expect: 404, name: "a file attached to nothing stays hidden" });
  admin.cookies.set("active-brand", "SWISS_HOMES");
  await admin.call("GET", photoUrl, undefined, { expect: 404, name: "a photo is hidden in the other workspace" });
  admin.cookies.set("active-brand", "SWISS_PROPERTIES");
  const tenantPortal = new Session("tenant-q");
  await tenantPortal.call("POST", "/api/portal/login", { email: tenant.email, password: "PortalPass789" });
  await tenantPortal.call("GET", idUrl, undefined, { raw: true, name: "a tenant can open their own Emirates ID copy" });
  await tenantPortal.call("GET", photoUrl, undefined, { expect: 404, name: "a tenant can't open property photos by link" });
  await admin.call("PATCH", `/api/properties/${property.id}`, { images: [] });

  // Maintenance documents: the unit's current tenant only, not a former one.
  const jobFile = await upload();
  const jobDoc = (await admin.call("POST", "/api/documents", { name: "API-TEST job photo", url: jobFile, type: "PHOTO", maintenanceId: request.id })).json;
  await tenantPortal.call("GET", jobFile, undefined, { raw: true, name: "the current tenant can open a maintenance document" });
  // Renewals earlier in the run leave the tenant more than one lease on the unit: end them all.
  const activeLeases = (await sql(`select id from "Lease" where "tenantId" = $1 and "unitId" = $2 and status = 'ACTIVE'`, [tenant.id, unit.id])).map((l) => l.id);
  await sql(`update "Lease" set status = 'TERMINATED' where id = any($1)`, [activeLeases]);
  try {
    await tenantPortal.call("GET", jobFile, undefined, { expect: 403, name: "a former tenant can't open the unit's maintenance documents" });
  } finally {
    await sql(`update "Lease" set status = 'ACTIVE' where id = any($1)`, [activeLeases]);
  }
  if (jobDoc?.id) await admin.call("DELETE", `/api/documents/${jobDoc.id}`);

  // The daily late-fee job also charges part-paid bills past their due date, on the balance.
  const lateBill = (await admin.call("POST", "/api/payments", { leaseId, amount: 2000, dueDate: day(-30).endsWith("-01") ? day(-31) : day(-30), notes: "API-TEST late part-paid", force: true })).json;
  if (lateBill?.id) {
    await admin.call("PATCH", `/api/payments/${lateBill.id}`, { status: "PARTIAL", amountPaid: 500, paidDate: day(-20), method: "CASH" });
    const [{ lateFeePercent, lateFeeGraceDays }] = await sql(`select "lateFeePercent", "lateFeeGraceDays" from "Lease" where id = $1`, [leaseId]);
    await sql(`update "Lease" set "lateFeePercent" = 0.1, "lateFeeGraceDays" = 5 where id = $1`, [leaseId]);
    try {
      await new Session("cron-q").call("GET", "/api/cron/late-fees", undefined, { headers: { authorization: `Bearer ${process.env.CRON_SECRET}` } });
      const fees = await sql(`select amount::float as amount from "LateFee" where "paymentId" = $1`, [lateBill.id]);
      record("the late-fee job charges a part-paid bill on its balance", fees.length === 1 && fees[0].amount === 150, JSON.stringify(fees));
    } finally {
      await sql(`update "Lease" set "lateFeePercent" = $1, "lateFeeGraceDays" = $2 where id = $3`, [lateFeePercent, lateFeeGraceDays, leaseId]);
      await sql(`delete from "LateFee" where "paymentId" = $1`, [lateBill.id]);
      await sql(`delete from "Payment" where id = $1`, [lateBill.id]);
    }
  }
  await admin.call("PATCH", `/api/tenants/${tenant.id}`, { emiratesIdCopy: null });

  // Sign-in ignores the email's letter case.
  const upper = await new Session("upper-case").login(ADMIN_EMAIL.toUpperCase(), ADMIN_PASSWORD);
  record("staff sign-in ignores email letter case", !!upper.session?.user?.id);

  // A deleted staff account loses access at once (its login token would otherwise last 30 days).
  const goneEmail = `api-test-gone-${stamp}@example.test`;
  const gone = (await admin.call("POST", "/api/users", { name: "API-TEST Gone", email: goneEmail.toUpperCase(), password: "GonePass123", role: "MANAGER" })).json;
  record("new staff emails are stored in lower case", gone?.email === goneEmail, gone?.email);
  const goneSession = new Session("deleted-user");
  goneSession.cookies.set("active-brand", "SWISS_PROPERTIES");
  await goneSession.login(goneEmail, "GonePass123");
  await goneSession.call("GET", "/api/properties", undefined, { name: "staff user can work before deletion" });
  await admin.call("DELETE", `/api/users/${gone?.id}`);
  await goneSession.call("GET", "/api/properties", undefined, { expect: 401, name: "deleted staff user is refused by the API" });
  const page = await fetch(BASE + "/payments", { headers: { cookie: goneSession.header(), "x-real-ip": goneSession.ip }, redirect: "manual" });
  record(
    "deleted staff user is sent to sign-in and signed out",
    page.status >= 300 && page.status < 400 && (page.headers.get("location") ?? "").includes("/login") &&
      page.headers.getSetCookie().some((c) => /next-auth\.session-token=;|next-auth\.session-token=.*(max-age=0|expires=thu, 01 jan 1970)/i.test(c)),
    `${page.status} ${page.headers.get("location")}`,
  );

  // Bad input is a 400 with a message, not a server error.
  await admin.call("POST", "/api/payments", { leaseId, amount: 100, dueDate: "not-a-date", force: true }, { expect: 400, name: "a payment with an invalid date is rejected" });
  await admin.call("POST", "/api/payments", { leaseId, amount: 1e15, dueDate: day(400), force: true }, { expect: 400, name: "a payment with an impossible amount is rejected" });

  // Paging is stable: many bills share a due date, and the payments list loads page by page.
  const pageA = (await admin.call("GET", "/api/payments?pageSize=7&page=1")).json?.data ?? [];
  const pageB = (await admin.call("GET", "/api/payments?pageSize=7&page=2")).json?.data ?? [];
  const pageAll = (await admin.call("GET", "/api/payments?pageSize=14&page=1")).json?.data ?? [];
  record(
    "payment pages don't repeat or skip bills",
    pageAll.length > 0 && [...pageA, ...pageB].map((x) => x.id).join() === pageAll.map((x) => x.id).join(),
  );

  // The portals' bare addresses lead to their dashboards, not the staff sign-in.
  for (const root of ["/portal", "/owner"]) {
    const r = await fetch(BASE + root, { headers: { "x-real-ip": admin.ip }, redirect: "manual" });
    record(`${root} leads to ${root}/dashboard`, (r.headers.get("location") ?? "").endsWith(`${root}/dashboard`), `${r.status} ${r.headers.get("location")}`);
  }
}

// ------------------------------------------------------------------ cleanup
section("cleanup");
// Leases created with an agent book an "Agent commission" expense; remove the test ones so local
// P&L figures don't grow with every run.
await sql(`delete from "JournalEntry" where description like 'Agent commission — API Agent (Api Tester%'`);
await admin.call("DELETE", `/api/leases/${leaseId}`, undefined, { expect: 409, name: "lease with payments can't be deleted" });
await sql(`delete from "Property" where id = $1`, [property.id]);
await sql(`delete from "Tenant" where id = $1`, [tenant.id]);
await db.end();

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} API checks passed`);
process.exit(failed.length ? 1 : 0);

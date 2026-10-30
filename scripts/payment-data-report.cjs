// Counts payment rows left wrong by the bugs fixed in the 2026-10-30 payment fixes, so
// the damage on a database can be sized before deciding on a repair. Prints counts and
// sums only (no names, no row data). Runs inside a READ ONLY transaction, so it cannot
// change anything.
//
// The connection string comes from DATABASE_URL, or from the DATABASE_URL line of the
// file named by ENV_FILE. It is never printed. Can be piped to a server:
//   ssh host 'cd ~/app && ENV_FILE=.env node -' < scripts/payment-data-report.cjs
const fs = require("fs");
const { Client } = require("pg");

function databaseUrl() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  if (!process.env.ENV_FILE) return null;
  const line = fs
    .readFileSync(process.env.ENV_FILE, "utf8")
    .split(/\r?\n/)
    .find((l) => /^\s*(export\s+)?DATABASE_URL\s*=/.test(l));
  if (!line) return null;
  return line.replace(/^\s*(export\s+)?DATABASE_URL\s*=\s*/, "").trim().replace(/^(['"])(.*)\1$/, "$2");
}

// Whole months from the lease start month to the bill's due month.
const MONTHS_FROM_START = `((extract(year from age(date_trunc('month', p."dueDate"), date_trunc('month', l."startDate"))) * 12
  + extract(month from age(date_trunc('month', p."dueDate"), date_trunc('month', l."startDate"))))::int)`;

const CHECKS = {
  // The old billing cron added monthly bills after the last installment of quarterly,
  // half-yearly and yearly leases. Those bills fall between the lease's installment
  // months; "atMonthlyRent" is the exact signature (later rent edits may have restamped
  // some), "otherOffSchedule" may also include bills added by hand.
  extraBillsOnNonMonthlyLeases: `
    select count(*) filter (where p.amount = l."rentAmount")::int as "atMonthlyRent",
           coalesce(sum(p.amount) filter (where p.amount = l."rentAmount"), 0)::float as "atMonthlyRentTotal",
           count(distinct p."leaseId") filter (where p.amount = l."rentAmount")::int as "leasesAffected",
           count(*) filter (where p.amount = l."rentAmount" and p.status in ('PAID', 'PARTIAL'))::int as "atMonthlyRentWithMoney",
           count(*) filter (where p.amount <> l."rentAmount")::int as "otherOffSchedule"
      from "Payment" p join "Lease" l on l.id = p."leaseId"
     where l."installmentsPerYear" <> 12
       and ${MONTHS_FROM_START} % (12 / l."installmentsPerYear") <> 0`,
  // Stripe, bank matching and import marked bills PAID without filling amountPaid.
  paidWithWrongAmountPaid: `
    select count(*)::int as count, coalesce(sum(amount - "amountPaid"), 0)::float as "missingAmount"
      from "Payment" where status = 'PAID' and "amountPaid" <> amount`,
  // "Generate receipt", bulk updates and import marked bills PAID without a paid date,
  // which keeps them out of the P&L, ledger, VAT and collected figures.
  paidWithoutPaidDate: `
    select count(*)::int as count, coalesce(sum(amount), 0)::float as total
      from "Payment" where status = 'PAID' and "paidDate" is null`,
  // Setting a paid bill back to pending/overdue kept the money and date on it.
  unpaidButMoneyRecorded: `
    select count(*)::int as count, coalesce(sum("amountPaid"), 0)::float as "staleAmountPaid",
           count(*) filter (where "paidDate" is not null)::int as "withPaidDate"
      from "Payment" where status in ('PENDING', 'OVERDUE') and "amountPaid" > 0`,
  paidWithoutReceiptNumber: `
    select count(*)::int as count from "Payment" where status = 'PAID' and "receiptNumber" is null`,
  // Not a data error: part-paid bills past their due date (never chased; see phase 3).
  partPaidPastDue: `
    select count(*)::int as count, coalesce(sum(amount - "amountPaid"), 0)::float as balance
      from "Payment" where status = 'PARTIAL' and "dueDate" < now()`,
  totalsByStatus: `
    select status, count(*)::int as count, coalesce(sum(amount), 0)::float as total
      from "Payment" group by status order by status`,
};

(async () => {
  const url = databaseUrl();
  if (!url) {
    console.error("No DATABASE_URL found");
    process.exit(2);
  }
  // Prisma's ?schema= parameter isn't a PostgreSQL option; use it as the search path.
  const schema = new URL(url).searchParams.get("schema") ?? "public";
  const cleaned = new URL(url);
  cleaned.searchParams.delete("schema");
  const client = new Client({ connectionString: cleaned.toString() });
  try {
    await client.connect();
    await client.query("BEGIN TRANSACTION READ ONLY");
    await client.query(`SET LOCAL search_path TO "${schema.replace(/"/g, '""')}"`);
    const report = { generatedAt: new Date().toISOString() };
    for (const [name, sql] of Object.entries(CHECKS)) {
      const rows = (await client.query(sql)).rows;
      report[name] = name === "totalsByStatus" ? rows : rows[0];
    }
    await client.query("ROLLBACK");
    console.log(JSON.stringify(report, null, 2));
  } catch (error) {
    console.error("Report failed:", error.message);
    process.exitCode = 1;
  } finally {
    await client.end().catch(() => {});
  }
})();

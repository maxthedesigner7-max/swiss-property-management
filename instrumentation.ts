import { BUSINESS_TIME_ZONE } from "@/lib/dates";

/**
 * Runs once when the server starts. The business works on UAE time, but the live host's
 * clock is US Pacific: server code that reads dates in the process time zone (P&L months,
 * report periods, PDF dates, calendar) put bills due on the 1st into the previous month.
 * Pinning the process zone here makes that independent of the host and of .env.
 */
export function register() {
  process.env.TZ = BUSINESS_TIME_ZONE;
}

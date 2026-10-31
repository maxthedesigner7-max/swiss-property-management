/**
 * Adds calendar months in UTC, keeping the time of day and clamping the day to
 * the target month's length (Jan 31 + 1 month = Feb 28/29).
 */
export function addMonthsUTC(date: Date, months: number): Date {
  const day = date.getUTCDate();
  const hours = date.getUTCHours();
  const minutes = date.getUTCMinutes();
  const seconds = date.getUTCSeconds();
  const milliseconds = date.getUTCMilliseconds();
  const targetMonth = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1, hours, minutes, seconds, milliseconds),
  );
  const clampedDay = Math.min(
    day,
    new Date(Date.UTC(targetMonth.getUTCFullYear(), targetMonth.getUTCMonth() + 1, 0)).getUTCDate(),
  );
  return new Date(
    Date.UTC(targetMonth.getUTCFullYear(), targetMonth.getUTCMonth(), clampedDay, hours, minutes, seconds, milliseconds),
  );
}

/**
 * The date as YYYY-MM-DD in the viewer's own time zone, for date inputs.
 * (`toISOString()` gives the UTC date, which in the UAE is still yesterday until 04:00.)
 */
export function localDateInput(date: Date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

/**
 * The business's calendar. Stored dates are UTC instants; calendar months on the dashboard
 * are counted in this zone so a bill due on the 1st (UAE) never lands in the previous month.
 */
export const BUSINESS_TIME_ZONE = "Asia/Dubai";

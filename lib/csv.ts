/**
 * CSV cells are escaped before they reach an export. Values that would start a
 * spreadsheet formula ("=", "+" or "@") get a single-quote prefix, and any cell
 * containing a separator, quote or line break is quoted — so a name, note or
 * vendor string cannot execute as a formula when a file is opened in Excel or
 * Google Sheets.
 */
export function csvCell(value: unknown): string {
  const text = value == null ? "" : String(value);
  const safe = /^[=+]/.test(text.trimStart()) || text.trimStart().startsWith("@") ? `'${text}` : text;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

/** Rows of cells joined with commas and records separated by CRLF. */
export function toCsv(rows: Array<Array<unknown>>): string {
  return rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
}

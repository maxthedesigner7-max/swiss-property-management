/** Splits one CSV line into trimmed cells, honouring "quoted, fields" and "" escapes. */
function parseCsvLine(line: string) {
  const cells: string[] = [];
  let cell = "";
  let inQuotes = false;
  for (let index = 0; index < line.length; index++) {
    const char = line[index];
    if (inQuotes) {
      if (char === '"') {
        if (line[index + 1] === '"') {
          cell += '"';
          index++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else {
        if (char === ",") {
          cells.push(cell);
          cell = "";
        } else {
          cell += char;
        }
      }
    }
  }
  cells.push(cell);
  return cells.map((value) => value.trim());
}

const toFils = (amount: number) => Math.round(100 * Math.abs(amount));
const normalize = (text: string | null | undefined) => (text ?? "").trim().toLowerCase();

export type MatchConfidence = "high" | "medium" | "low";

const CONFIDENCE_RANK: Record<MatchConfidence, number> = { high: 0, medium: 1, low: 2 };

export interface BankTransactionLike {
  id: string;
  amount: number;
  date: Date;
  reference?: string | null;
}

export interface PaymentLike {
  id: string;
  /** What is still owed on the payment. */
  amount: number;
  dueDate: Date;
  note?: string | null;
}

export interface TransactionMatch {
  transactionId: string;
  paymentId: string;
  confidence: MatchConfidence;
  reason: string;
  daysApart: number;
}

/**
 * Suggests which incoming bank transaction pays which payment. The amount must
 * equal what is still owed. Only a matching reference gives "high" confidence:
 * many tenants pay the same rent, so amount and date alone can point at the wrong
 * tenant and give at most "medium". Money going out is ignored. Each transaction
 * and payment is used at most once, best matches first.
 */
export function matchTransactions(
  transactions: BankTransactionLike[],
  payments: PaymentLike[],
  options: { windowDays?: number } = {},
) {
  const windowDays = options.windowDays ?? 10;
  const candidates: TransactionMatch[] = [];
  for (const transaction of transactions) {
    if (!(transaction.amount > 0)) {
      continue;
    }
    for (const payment of payments) {
      let confidence: MatchConfidence;
      let reason: string;
      if (toFils(transaction.amount) !== toFils(payment.amount)) {
        continue;
      }
      const daysApart = Math.round(Math.abs(transaction.date.getTime() - payment.dueDate.getTime()) / 864e5);
      if (
        transaction.reference &&
        normalize(transaction.reference) !== "" &&
        normalize(payment.note).includes(normalize(transaction.reference))
      ) {
        confidence = "high";
        reason = "amount and reference match";
      } else {
        if (daysApart <= windowDays) {
          confidence = "medium";
          reason = `amount matches, within ${daysApart}d of due date (no reference)`;
        } else {
          confidence = "low";
          reason = `amount matches but ${daysApart}d from due date`;
        }
      }
      candidates.push({ transactionId: transaction.id, paymentId: payment.id, confidence, reason, daysApart });
    }
  }
  candidates.sort((a, b) => CONFIDENCE_RANK[a.confidence] - CONFIDENCE_RANK[b.confidence] || a.daysApart - b.daysApart);
  const usedTransactions = new Set<string>();
  const usedPayments = new Set<string>();
  const matches: TransactionMatch[] = [];
  for (const candidate of candidates) {
    if (!(usedTransactions.has(candidate.transactionId) || usedPayments.has(candidate.paymentId))) {
      matches.push(candidate);
      usedTransactions.add(candidate.transactionId);
      usedPayments.add(candidate.paymentId);
    }
  }
  return {
    matches,
    unmatchedTransactionIds: transactions.filter((t) => !usedTransactions.has(t.id)).map((t) => t.id),
    unmatchedPaymentIds: payments.filter((p) => !usedPayments.has(p.id)).map((p) => p.id),
  };
}

/** Parses YYYY-MM-DD…, DD/MM/YY(YY) or DD-MM-YY(YY), or anything Date understands; null if invalid. */
function parseBankDate(value: string) {
  const text = value.trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(text)) {
    const date = new Date(text);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  const dayMonthYear = text.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})$/);
  if (dayMonthYear) {
    const [, day, month, year] = dayMonthYear;
    const date = new Date(year.length === 2 ? 2e3 + Number(year) : Number(year), Number(month) - 1, Number(day));
    return Number.isNaN(date.getTime()) ? null : date;
  }
  const date = new Date(text);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Parses an amount, ignoring currency symbols and separators; "(123.45)" is negative. NaN if unreadable. */
function parseBankAmount(value: string) {
  const isParenthesized = /^\(.*\)$/.test(value.trim());
  const numeric = value.replace(/[^0-9.\-]/g, "");
  if (numeric === "" || numeric === "-" || numeric === ".") {
    return NaN;
  }
  const amount = parseFloat(numeric);
  return isParenthesized ? -Math.abs(amount) : amount;
}

/**
 * Reads a bank-statement CSV export. Columns are found by header name (date,
 * description/narrative, amount/credit, reference/cheque); rows without a
 * readable date and amount are skipped.
 */
export function parseBankCsv(csv: string) {
  const lines = csv.split(/\r?\n/).filter((line) => line.trim() !== "");
  if (lines.length < 2) {
    return [];
  }
  const headers = parseCsvLine(lines[0]).map((header) => header.toLowerCase());
  const findColumn = (...names: string[]) => headers.findIndex((header) => names.some((name) => header.includes(name)));
  const dateColumn = findColumn("date");
  const descriptionColumn = findColumn("description", "narrative", "details", "particular");
  const amountColumn = findColumn("amount", "credit", "value");
  const referenceColumn = findColumn("reference", "ref", "cheque", "transaction id");
  if (dateColumn < 0 || amountColumn < 0) {
    throw Error("CSV must have a recognisable date and amount column");
  }
  const rows: { date: Date; description: string; amount: number; reference: string | undefined }[] = [];
  for (let lineIndex = 1; lineIndex < lines.length; lineIndex++) {
    const cells = parseCsvLine(lines[lineIndex]);
    const date = parseBankDate(cells[dateColumn] ?? "");
    const amount = parseBankAmount(cells[amountColumn] ?? "");
    if (!(!date || Number.isNaN(amount))) {
      rows.push({
        date,
        description: descriptionColumn >= 0 ? (cells[descriptionColumn] ?? "") : "",
        amount,
        reference: (referenceColumn >= 0 && cells[referenceColumn]?.trim()) || undefined,
      });
    }
  }
  return rows;
}

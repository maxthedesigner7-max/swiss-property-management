import type { VatTreatment } from "@prisma/client";
import { getCompany } from "@/lib/company";
import { prisma } from "@/lib/prisma";
import { issueDueTaxInvoices } from "@/lib/tax-documents";
import { VAT_BRAND, returnDueDate, suggestVatTreatment, vatActiveOn } from "@/lib/vat";

/*
 * A VAT return laid out like the FTA's VAT 201 form, built from issued tax invoices and
 * credit notes (never from editable bills), exempt rent bills, and VAT on costs.
 * Box 1 = standard-rated supplies by emirate, Box 4 = zero-rated, Box 5 = exempt,
 * Box 9 = standard-rated expenses (recoverable input VAT), Box 14 = VAT payable.
 * It is a working sheet for the accountant: the return itself is filed on EmaraTax.
 * Only Swiss Properties (the VAT-registered LLC) is included; Swiss Homes is left out entirely.
 */

const taxedProperty = { brand: VAT_BRAND };

export const EMIRATES = [
  "Abu Dhabi",
  "Dubai",
  "Sharjah",
  "Ajman",
  "Umm Al Quwain",
  "Ras Al Khaimah",
  "Fujairah",
] as const;

function emirateOf(value: string | null | undefined, fallback: string) {
  const text = (value ?? "").toLowerCase().replace(/[^a-z]/g, "");
  return EMIRATES.find((emirate) => emirate.toLowerCase().replace(/[^a-z]/g, "") === text) ?? fallback;
}

const fils = (amount: number) => Math.round(100 * amount);
const aed = (amountFils: number) => amountFils / 100;

export async function buildVatReturn(from: Date, to: Date) {
  // Bills that fell due get their tax invoice first, so the return is complete.
  await issueDueTaxInvoices();
  const company = await getCompany();
  const homeEmirate = emirateOf(company.address.match(/abu dhabi|dubai|sharjah|ajman|umm al quwain|ras al khaimah|fujairah/i)?.[0], "Ajman");
  const [invoices, creditNotes, exemptBills, journalIncome, expenses, journalExpenses, reservations, unstampedBills] =
    await Promise.all([
      prisma.taxInvoice.findMany({
        where: { supplyDate: { gte: from, lt: to }, brand: VAT_BRAND },
        orderBy: [{ supplyDate: "asc" }, { number: "asc" }],
      }),
      prisma.taxCreditNote.findMany({
        where: { issuedAt: { gte: from, lt: to }, invoice: { brand: VAT_BRAND } },
        include: { invoice: { select: { number: true, emirate: true, vatTreatment: true, recipientName: true } } },
        orderBy: { issuedAt: "asc" },
      }),
      prisma.payment.findMany({
        where: { vatTreatment: "EXEMPT", dueDate: { gte: from, lt: to }, lease: { unit: { property: taxedProperty } } },
        select: { amount: true, netAmount: true },
      }),
      prisma.journalEntry.findMany({
        where: { type: "INCOME", date: { gte: from, lt: to }, vatAmount: { gt: 0 }, brand: VAT_BRAND },
        include: { property: { select: { emirate: true } } },
      }),
      prisma.expense.findMany({
        where: { date: { gte: from, lt: to }, vatAmount: { gt: 0 }, approvalStatus: { not: "REJECTED" }, property: taxedProperty },
        include: { property: { select: { id: true, name: true } } },
        orderBy: { date: "asc" },
      }),
      prisma.journalEntry.findMany({
        where: { type: "EXPENSE", date: { gte: from, lt: to }, vatAmount: { gt: 0 }, brand: VAT_BRAND },
        include: { property: { select: { id: true, name: true } } },
      }),
      prisma.bookingReservation.count({
        where: {
          checkIn: { gte: from, lt: to },
          status: { not: "CANCELLED" },
          bookingAccount: { unit: { property: taxedProperty } },
        },
      }),
      // Bills dated after VAT started that never got a VAT status (created before VAT was switched
      // on, e.g. when the registration was backdated). Open ones can be re-priced; money already
      // received without VAT still owes VAT (the FTA takes it as included in the amount).
      company.vatEffectiveDate
        ? prisma.payment.findMany({
            where: {
              vatTreatment: null,
              dueDate: { gte: from > company.vatEffectiveDate ? from : company.vatEffectiveDate, lt: to },
              lease: { unit: { property: taxedProperty } },
            },
            select: { status: true, amountPaid: true, amount: true, lease: { select: { vatTreatment: true } } },
          })
        : Promise.resolve([]),
    ]);

  // Box 1 (by emirate) and Box 4.
  const box1 = new Map<string, { net: number; vat: number }>(EMIRATES.map((emirate) => [emirate, { net: 0, vat: 0 }]));
  let zeroRatedFils = 0;
  const addSupply = (treatment: VatTreatment, emirate: string, netFils: number, vatFils: number) => {
    if (treatment === "ZERO_RATED") {
      zeroRatedFils += netFils;
      return;
    }
    const row = box1.get(emirate)!;
    row.net += netFils;
    row.vat += vatFils;
  };
  for (const invoice of invoices) {
    addSupply(invoice.vatTreatment, emirateOf(invoice.emirate, homeEmirate), fils(Number(invoice.netAmount)), fils(Number(invoice.vatAmount)));
  }
  for (const note of creditNotes) {
    addSupply(
      note.invoice.vatTreatment,
      emirateOf(note.invoice.emirate, homeEmirate),
      -fils(Number(note.netAmount)),
      -fils(Number(note.vatAmount)),
    );
  }
  for (const entry of journalIncome) {
    addSupply("STANDARD", emirateOf(entry.property?.emirate, homeEmirate), fils(Number(entry.amount)), fils(Number(entry.vatAmount)));
  }
  const exemptFils = exemptBills.reduce((sum, bill) => sum + fils(Number(bill.netAmount ?? bill.amount)), 0);

  // Box 9: VAT on costs is recoverable only for taxable activity. Costs of a building that
  // only earns exempt (residential) rent are not; mixed buildings need apportioning.
  const propertyIds = [
    ...new Set([...expenses, ...journalExpenses].map((cost) => cost.property?.id).filter(Boolean) as string[]),
  ];
  const leases = await prisma.lease.findMany({
    where: { unit: { propertyId: { in: propertyIds } }, status: { in: ["ACTIVE", "EXPIRED", "TERMINATED"] }, startDate: { lt: to } },
    select: { vatTreatment: true, unit: { select: { propertyId: true } } },
  });
  const activity = new Map<string, { taxable: boolean; exempt: boolean }>();
  for (const lease of leases) {
    const entry = activity.get(lease.unit.propertyId) ?? { taxable: false, exempt: false };
    if (lease.vatTreatment === "EXEMPT") {
      entry.exempt = true;
    } else {
      entry.taxable = true;
    }
    activity.set(lease.unit.propertyId, entry);
  }
  type CostLine = {
    date: Date;
    description: string;
    property: string | null;
    net: number;
    vat: number;
    recoverable: "YES" | "NO" | "APPORTION";
  };
  const costLines: CostLine[] = [];
  const classify = (propertyId: string | undefined): CostLine["recoverable"] => {
    if (!propertyId) {
      return "APPORTION"; // general overheads serve both taxable and exempt rent
    }
    const use = activity.get(propertyId);
    if (!use || (!use.taxable && use.exempt)) {
      return "NO";
    }
    return use.exempt ? "APPORTION" : "YES";
  };
  for (const expense of expenses) {
    const vat = Number(expense.vatAmount);
    costLines.push({
      date: expense.date,
      description: [expense.vendor, expense.description].filter(Boolean).join(" — "),
      property: expense.property?.name ?? null,
      net: Number(expense.amount) - vat, // expense amounts are totals paid, VAT included
      vat,
      recoverable: classify(expense.property?.id),
    });
  }
  for (const entry of journalExpenses) {
    costLines.push({
      date: entry.date,
      description: [entry.vendor, entry.description].filter(Boolean).join(" — "),
      property: entry.property?.name ?? null,
      net: Number(entry.amount),
      vat: Number(entry.vatAmount),
      recoverable: classify(entry.property?.id),
    });
  }
  costLines.sort((a, b) => a.date.getTime() - b.date.getTime());
  // Only VAT clearly linked to taxable rent is counted; mixed and general costs are shown
  // separately for the accountant to apportion (claiming them in full could over-claim).
  const claimable = costLines.filter((line) => line.recoverable === "YES");
  const box9NetFils = claimable.reduce((sum, line) => sum + fils(line.net), 0);
  const box9VatFils = claimable.reduce((sum, line) => sum + fils(line.vat), 0);
  const blockedVatFils = costLines.filter((line) => line.recoverable === "NO").reduce((sum, line) => sum + fils(line.vat), 0);
  const apportionVatFils = costLines
    .filter((line) => line.recoverable === "APPORTION")
    .reduce((sum, line) => sum + fils(line.vat), 0);

  const box1Rows = [...box1.entries()].map(([emirate, row]) => ({ emirate, net: aed(row.net), vat: aed(row.vat) }));
  const box1NetFils = [...box1.values()].reduce((sum, row) => sum + row.net, 0);
  const box1VatFils = [...box1.values()].reduce((sum, row) => sum + row.vat, 0);

  // Active leases whose VAT treatment differs from what the unit type suggests.
  const reviewLeases = await leasesToReview();

  return {
    period: { from: from.toISOString(), to: to.toISOString(), dueDate: returnDueDate(to).toISOString() },
    vatActive: vatActiveOn(company, new Date(to.getTime() - 1)),
    company: { legalName: company.legalName, trn: company.trn, vatRegistered: company.vatRegistered },
    boxes: {
      box1: box1Rows,
      box4ZeroRated: aed(zeroRatedFils),
      box5Exempt: aed(exemptFils),
      box8Net: aed(box1NetFils + zeroRatedFils + exemptFils),
      box8Vat: aed(box1VatFils),
      box9Net: aed(box9NetFils),
      box9Vat: aed(box9VatFils),
      box12DueTax: aed(box1VatFils),
      box13Recoverable: aed(box9VatFils),
      box14Payable: aed(box1VatFils - box9VatFils),
    },
    invoices: invoices.map((invoice) => ({
      id: invoice.id,
      number: invoice.number,
      supplyDate: invoice.supplyDate.toISOString(),
      recipientName: invoice.recipientName,
      emirate: emirateOf(invoice.emirate, homeEmirate),
      vatTreatment: invoice.vatTreatment,
      net: Number(invoice.netAmount),
      vat: Number(invoice.vatAmount),
      total: Number(invoice.totalAmount),
      paymentId: invoice.paymentId,
    })),
    creditNotes: creditNotes.map((note) => ({
      id: note.id,
      number: note.number,
      issuedAt: note.issuedAt.toISOString(),
      invoiceNumber: note.invoice.number,
      recipientName: note.invoice.recipientName,
      reason: note.reason,
      net: Number(note.netAmount),
      vat: Number(note.vatAmount),
      total: Number(note.totalAmount),
    })),
    otherIncomeCount: journalIncome.length,
    costs: costLines.map((line) => ({ ...line, date: line.date.toISOString() })),
    warnings: {
      blockedInputVat: aed(blockedVatFils),
      apportionInputVat: aed(apportionVatFils),
      shortStayBookings: reservations,
      billsWithoutVatStatus: unstampedBills.filter((bill) => bill.status !== "PAID" && Number(bill.amountPaid) === 0).length,
      // Taxable rent received without VAT after the effective date (a backdated registration).
      receivedWithoutVat: unstampedBills
        .filter((bill) => bill.lease.vatTreatment !== "EXEMPT" && (bill.status === "PAID" || Number(bill.amountPaid) > 0))
        .reduce((sum, bill) => sum + Number(bill.status === "PAID" ? bill.amount : bill.amountPaid), 0),
      leasesToReview: reviewLeases.length,
    },
  };
}

/** Active leases whose VAT treatment differs from the usual one for their unit. */
export async function leasesToReview() {
  const leases = await prisma.lease.findMany({
    where: { status: "ACTIVE", unit: { property: taxedProperty } },
    select: {
      id: true,
      vatTreatment: true,
      rentAmount: true,
      tenant: { select: { firstName: true, lastName: true, companyName: true } },
      unit: { select: { unitNumber: true, type: true, property: { select: { name: true, type: true, brand: true } } } },
    },
    orderBy: [{ startDate: "desc" }, { id: "asc" }],
  });
  return leases
    .map((lease) => {
      const suggestion = suggestVatTreatment(lease.unit.type, lease.unit.property.type);
      return {
        id: lease.id,
        tenant: lease.tenant.companyName || `${lease.tenant.firstName} ${lease.tenant.lastName}`,
        property: lease.unit.property.name,
        brand: lease.unit.property.brand,
        unit: lease.unit.unitNumber,
        unitType: lease.unit.type,
        rentAmount: Number(lease.rentAmount),
        current: lease.vatTreatment,
        suggested: suggestion.treatment,
        reason: suggestion.reason,
      };
    })
    .filter((lease) => lease.current !== lease.suggested);
}

/** CSV of the return (boxes, then the invoices and credit notes behind them). */
export function vatReturnCsv(data: Awaited<ReturnType<typeof buildVatReturn>>) {
  const cell = (value: unknown) => {
    const text = value == null ? "" : String(value);
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  const money = (value: number) => value.toFixed(2);
  const day = (iso: string) => iso.slice(0, 10);
  const lines: string[][] = [
    ["VAT return working sheet"],
    ["Company", data.company.legalName],
    ["TRN", data.company.trn ?? "not registered"],
    ["Period start", day(data.period.from)],
    ["Period end (exclusive)", day(data.period.to)],
    ["Filing due", day(data.period.dueDate)],
    [],
    ["Box", "Description", "Amount (AED)", "VAT (AED)"],
    ...data.boxes.box1.map((row, index) => [
      `1${"abcdefg"[index]}`,
      `Standard rated supplies in ${row.emirate}`,
      money(row.net),
      money(row.vat),
    ]),
    ["4", "Zero rated supplies", money(data.boxes.box4ZeroRated), ""],
    ["5", "Exempt supplies", money(data.boxes.box5Exempt), ""],
    ["8", "Totals", money(data.boxes.box8Net), money(data.boxes.box8Vat)],
    ["9", "Standard rated expenses", money(data.boxes.box9Net), money(data.boxes.box9Vat)],
    ["12", "Total value of due tax", "", money(data.boxes.box12DueTax)],
    ["13", "Total value of recoverable tax", "", money(data.boxes.box13Recoverable)],
    ["14", "Payable tax for the period", "", money(data.boxes.box14Payable)],
    [],
    ["Tax invoices"],
    ["Number", "Date of supply", "Customer", "Emirate", "Treatment", "Net", "VAT", "Total"],
    ...data.invoices.map((invoice) => [
      invoice.number,
      day(invoice.supplyDate),
      invoice.recipientName,
      invoice.emirate,
      invoice.vatTreatment,
      money(invoice.net),
      money(invoice.vat),
      money(invoice.total),
    ]),
    [],
    ["Tax credit notes"],
    ["Number", "Issued", "Invoice", "Customer", "Reason", "Net", "VAT", "Total"],
    ...data.creditNotes.map((note) => [
      note.number,
      day(note.issuedAt),
      note.invoiceNumber,
      note.recipientName,
      note.reason,
      money(note.net),
      money(note.vat),
      money(note.total),
    ]),
    [],
    ["VAT on costs"],
    ["Date", "Description", "Property", "Net", "VAT", "Recoverable"],
    ...data.costs.map((cost) => [
      day(cost.date),
      cost.description,
      cost.property ?? "General",
      money(cost.net),
      money(cost.vat),
      cost.recoverable,
    ]),
  ];
  return lines.map((line) => line.map(cell).join(",")).join("\n");
}

"use client";
import { CircleNotch, Pencil, Plus, Receipt, Trash, X } from "@phosphor-icons/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { localDateInput } from "@/lib/dates";
import { EXPENSE_CATEGORIES, EXPENSE_CATEGORY_LABELS, type ExpenseCategory } from "@/lib/expenses";
import { cn, formatCurrency, formatDate } from "@/lib/utils";

type Property = { id: string; name: string };

type Expense = {
  id: string;
  propertyId: string;
  property: { name: string };
  date: string;
  category: ExpenseCategory;
  description: string;
  amount: string;
  vatAmount: string | null;
  vendor: string | null;
  notes: string | null;
  approvalStatus: string;
  approvalNotes: string | null;
};

type FormState = {
  propertyId: string;
  date: string;
  category: ExpenseCategory | "";
  description: string;
  amount: string;
  vatAmount: string;
  vendor: string;
  notes: string;
};

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const APPROVAL_STYLES: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  APPROVED: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  REJECTED: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
};

const APPROVAL_LABELS: Record<string, string> = {
  PENDING: "Awaiting owner",
  APPROVED: "Owner approved",
  REJECTED: "Owner rejected",
};

function emptyForm(propertyId = ""): FormState {
  return {
    propertyId,
    date: localDateInput(),
    category: "",
    description: "",
    amount: "",
    vatAmount: "",
    vendor: "",
    notes: "",
  };
}

function formFromExpense(expense: Expense): FormState {
  return {
    propertyId: expense.propertyId,
    date: expense.date.split("T")[0],
    category: expense.category,
    description: expense.description,
    amount: String(Number(expense.amount)),
    vatAmount: expense.vatAmount == null ? "" : String(Number(expense.vatAmount)),
    vendor: expense.vendor ?? "",
    notes: expense.notes ?? "",
  };
}

/** Property expenses (repairs, utilities, fees…) that feed the P&L, VAT return and owner statements. */
export function ExpensesTab() {
  const thisYear = new Date().getFullYear();
  const [year, setYear] = useState(thisYear);
  const [month, setMonth] = useState("ALL");
  const [propertyFilter, setPropertyFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [properties, setProperties] = useState<Property[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Expense | null>(null);
  const [listError, setListError] = useState<string | null>(null);
  const latestLoad = useRef(0);

  useEffect(() => {
    fetch("/api/properties")
      .then((response) => response.json())
      .then((data) => setProperties(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  const load = useCallback(async () => {
    // Filters can change faster than responses arrive; only the newest request may update the list.
    const requestId = ++latestLoad.current;
    setLoading(true);
    setListError(null);
    const params = new URLSearchParams({ year: String(year) });
    if (month !== "ALL") params.set("month", month);
    if (propertyFilter !== "ALL") params.set("propertyId", propertyFilter);
    if (categoryFilter !== "ALL") params.set("category", categoryFilter);
    try {
      const response = await fetch(`/api/expenses?${params}`);
      const data = await response.json();
      if (requestId !== latestLoad.current) return;
      if (!response.ok || !Array.isArray(data)) throw Error();
      setExpenses(data);
    } catch {
      if (requestId !== latestLoad.current) return;
      setExpenses([]);
      setListError("Couldn't load expenses. Please try again.");
    } finally {
      if (requestId === latestLoad.current) setLoading(false);
    }
  }, [year, month, propertyFilter, categoryFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const openNew = () => {
    setEditing(null);
    setForm(emptyForm(propertyFilter !== "ALL" ? propertyFilter : ""));
    setFormError(null);
    setDialogOpen(true);
  };

  const openEdit = (expense: Expense) => {
    setEditing(expense);
    setForm(formFromExpense(expense));
    setFormError(null);
    setDialogOpen(true);
  };

  const update = (fields: Partial<FormState>) => setForm((current) => ({ ...current, ...fields }));

  const save = async () => {
    const amount = parseFloat(form.amount);
    const vatAmount = form.vatAmount ? parseFloat(form.vatAmount) : null;
    if (!form.propertyId || !form.category || !form.description.trim() || !form.date) {
      setFormError("Property, date, category and description are required.");
      return;
    }
    if (!(amount > 0)) {
      setFormError("Enter an amount greater than zero.");
      return;
    }
    if (vatAmount != null && (isNaN(vatAmount) || vatAmount < 0 || vatAmount > amount)) {
      setFormError("VAT must be between zero and the amount.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      const response = await fetch(editing ? `/api/expenses/${editing.id}` : "/api/expenses", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: form.propertyId,
          date: form.date,
          category: form.category,
          description: form.description.trim(),
          amount,
          vatAmount,
          vendor: form.vendor.trim() || null,
          notes: form.notes.trim() || null,
        }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw Error(typeof body?.error === "string" ? body.error : "Failed to save. Please try again.");
      }
      setDialogOpen(false);
      await load();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Failed to save. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (expense: Expense) => {
    setListError(null);
    try {
      const response = await fetch(`/api/expenses/${expense.id}`, { method: "DELETE" });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw Error(typeof body?.error === "string" ? body.error : "");
      }
      setExpenses((current) => current.filter((item) => item.id !== expense.id));
    } catch (error) {
      const reason = error instanceof Error && error.message ? ` (${error.message})` : "";
      setListError(`Couldn't delete "${expense.description}"${reason}. Please try again.`);
    }
  };

  const total = expenses.reduce((sum, expense) => sum + Number(expense.amount), 0);
  const totalVat = expenses.reduce((sum, expense) => sum + Number(expense.vatAmount ?? 0), 0);
  const awaitingOwner = expenses.filter((expense) => expense.approvalStatus === "PENDING").length;
  const filtered = propertyFilter !== "ALL" || categoryFilter !== "ALL" || month !== "ALL";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-end gap-2 flex-wrap">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Year</Label>
            <Select value={String(year)} onValueChange={(value) => setYear(Number(value))}>
              <SelectTrigger className="w-24">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[thisYear + 1, thisYear, thisYear - 1, thisYear - 2].map((option) => (
                  <SelectItem key={option} value={String(option)}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Month</Label>
            <Select value={month} onValueChange={setMonth}>
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Year</SelectItem>
                {MONTHS.map((name, index) => (
                  <SelectItem key={name} value={String(index + 1)}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Property</Label>
            <Select value={propertyFilter} onValueChange={setPropertyFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="All Properties" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Properties</SelectItem>
                {properties.map((property) => (
                  <SelectItem key={property.id} value={property.id}>
                    {property.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Category</Label>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All categories</SelectItem>
                {EXPENSE_CATEGORIES.map((category) => (
                  <SelectItem key={category} value={category}>
                    {EXPENSE_CATEGORY_LABELS[category]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {filtered && (
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground"
              onClick={() => {
                setMonth("ALL");
                setPropertyFilter("ALL");
                setCategoryFilter("ALL");
              }}
            >
              <X className="w-4 h-4" />
              {" Clear"}
            </Button>
          )}
        </div>
        <Button size="sm" onClick={openNew}>
          <Plus className="w-4 h-4" />
          {" Add Expense"}
        </Button>
      </div>

      {expenses.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl border border-red-100 bg-red-50 dark:bg-red-950/20 dark:border-red-900/40 p-4">
            <p className="text-xs font-medium text-red-700 dark:text-red-400 uppercase tracking-wide">
              Total Expenses
            </p>
            <p className="text-xl font-bold text-red-800 dark:text-red-300 mt-0.5">{formatCurrency(total)}</p>
            <p className="text-xs text-red-600/70 dark:text-red-400/70 mt-0.5">
              {expenses.length} {expenses.length === 1 ? "expense" : "expenses"}
            </p>
          </div>
          <div className="rounded-xl border border-blue-100 bg-blue-50 dark:bg-blue-950/20 dark:border-blue-900/40 p-4">
            <p className="text-xs font-medium text-blue-700 dark:text-blue-400 uppercase tracking-wide">
              Input VAT
            </p>
            <p className="text-xl font-bold text-blue-800 dark:text-blue-300 mt-0.5">{formatCurrency(totalVat)}</p>
            <p className="text-xs text-blue-600/70 dark:text-blue-400/70 mt-0.5">Counted in the VAT return</p>
          </div>
          <div className="rounded-xl border border-amber-100 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-900/40 p-4">
            <p className="text-xs font-medium text-amber-700 dark:text-amber-400 uppercase tracking-wide">
              Awaiting Owner
            </p>
            <p className="text-xl font-bold text-amber-800 dark:text-amber-300 mt-0.5">{awaitingOwner}</p>
            <p className="text-xs text-amber-600/70 dark:text-amber-400/70 mt-0.5">Not yet approved in the owner portal</p>
          </div>
        </div>
      )}

      {listError && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-950/20 dark:text-red-400"
        >
          {listError}
        </p>
      )}

      {loading ? (
        <div className="animate-pulse space-y-2">
          {[0, 1, 2, 3, 4].map((row) => (
            <div key={row} className="h-14 bg-zinc-200 dark:bg-zinc-800 rounded-lg" />
          ))}
        </div>
      ) : expenses.length === 0 ? (
        <div className="text-center py-20">
          <Receipt className="w-14 h-14 text-zinc-200 dark:text-zinc-700 mx-auto mb-4" />
          <p className="text-zinc-600 dark:text-zinc-400 font-medium">No expenses</p>
          <p className="text-zinc-400 dark:text-zinc-500 text-sm mt-1">
            {filtered
              ? "Nothing matches these filters."
              : "Record repairs, utilities, insurance and other property costs here."}
          </p>
          {!filtered && (
            <Button className="mt-4" size="sm" onClick={openNew}>
              <Plus className="w-4 h-4" />
              {" Add First Expense"}
            </Button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
              <tr>
                {["Date", "Property", "Category", "Description", "Vendor", "Owner"].map((heading) => (
                  <th key={heading} className="text-left px-4 py-3 font-medium text-zinc-500 dark:text-zinc-400">
                    {heading}
                  </th>
                ))}
                <th className="text-right px-4 py-3 font-medium text-zinc-500 dark:text-zinc-400">Amount</th>
                <th className="text-right px-4 py-3 font-medium text-zinc-500 dark:text-zinc-400">VAT</th>
                <th className="px-4 py-3 w-20" />
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {expenses.map((expense) => (
                <tr key={expense.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors">
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                    {formatDate(expense.date)}
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                    {expense.property.name}
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                    {EXPENSE_CATEGORY_LABELS[expense.category] ?? expense.category}
                  </td>
                  <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300 max-w-xs">
                    <p className="truncate">{expense.description}</p>
                    {expense.notes && (
                      <p className="truncate text-xs text-zinc-400 dark:text-zinc-500">{expense.notes}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-zinc-500 dark:text-zinc-400 text-xs">{expense.vendor ?? "—"}</td>
                  <td className="px-4 py-3">
                    <span
                      title={expense.approvalNotes ?? undefined}
                      className={cn(
                        "inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium",
                        APPROVAL_STYLES[expense.approvalStatus] ?? APPROVAL_STYLES.PENDING,
                      )}
                    >
                      {APPROVAL_LABELS[expense.approvalStatus] ?? expense.approvalStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-red-600 dark:text-red-400 whitespace-nowrap">
                    {formatCurrency(Number(expense.amount))}
                  </td>
                  <td className="px-4 py-3 text-right text-zinc-500 dark:text-zinc-400 text-xs whitespace-nowrap">
                    {expense.vatAmount == null ? "—" : formatCurrency(Number(expense.vatAmount))}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-200"
                        onClick={() => openEdit(expense)}
                        aria-label="Edit expense"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-zinc-400 dark:text-zinc-500 hover:text-red-500 dark:hover:text-red-400"
                        onClick={() => setDeleting(expense)}
                        aria-label="Delete expense"
                      >
                        <Trash className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Expense" : "New Expense"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Property</Label>
                <Select value={form.propertyId} onValueChange={(value) => update({ propertyId: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select property" />
                  </SelectTrigger>
                  <SelectContent>
                    {properties.map((property) => (
                      <SelectItem key={property.id} value={property.id}>
                        {property.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Date</Label>
                <Input type="date" value={form.date} onChange={(event) => update({ date: event.target.value })} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select
                value={form.category}
                onValueChange={(value) => update({ category: value as ExpenseCategory })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {EXPENSE_CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>
                      {EXPENSE_CATEGORY_LABELS[category]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Description</Label>
              <Input
                placeholder="e.g. AC compressor replacement, Unit 3B"
                value={form.description}
                onChange={(event) => update({ description: event.target.value })}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Amount (AED)</Label>
                <Input
                  type="number"
                  min={0}
                  step={0.01}
                  placeholder="0.00"
                  value={form.amount}
                  onChange={(event) => update({ amount: event.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>
                  {"VAT included (AED) "}
                  <span className="text-zinc-400 dark:text-zinc-500 font-normal">optional</span>
                </Label>
                <Input
                  type="number"
                  min={0}
                  step={0.01}
                  placeholder="0.00"
                  value={form.vatAmount}
                  onChange={(event) => update({ vatAmount: event.target.value })}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>
                {"Vendor "}
                <span className="text-zinc-400 dark:text-zinc-500 font-normal">optional</span>
              </Label>
              <Input
                placeholder="e.g. Al Ain Cooling Services LLC"
                value={form.vendor}
                onChange={(event) => update({ vendor: event.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>
                {"Notes "}
                <span className="text-zinc-400 dark:text-zinc-500 font-normal">optional</span>
              </Label>
              <Textarea rows={2} value={form.notes} onChange={(event) => update({ notes: event.target.value })} />
            </div>
            {editing && editing.approvalStatus !== "PENDING" && (
              <p className="text-xs text-amber-700 dark:text-amber-400">
                Changing the property, date, category, amount or VAT sends this expense back to the owner for approval.
              </p>
            )}
            {formError && <p className="text-sm text-red-600 dark:text-red-400">{formError}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={save} disabled={saving}>
              {saving && <CircleNotch className="w-4 h-4 animate-spin" />}
              {editing ? "Save Changes" : "Add Expense"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleting !== null}
        title="Delete expense?"
        description={
          deleting
            ? `Delete "${deleting.description}" (${formatCurrency(Number(deleting.amount))})? This cannot be undone.`
            : undefined
        }
        onConfirm={() => {
          if (deleting) remove(deleting);
          setDeleting(null);
        }}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}

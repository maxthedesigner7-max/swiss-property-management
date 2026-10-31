"use client";
// Reconstructed from the production build (module 345882).
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowsClockwise,
  CalendarPlus,
  CheckCircle,
  CircleNotch,
  Clock,
  CreditCard,
  HandCoins,
  Handshake,
  PaperPlaneTilt,
  PencilSimple,
  Percent,
  Plus,
  Signature,
  Trash,
  Warning,
  XCircle,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { DocumentsSection } from "@/components/documents/DocumentsSection";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { StatusBadge } from "@/components/ui/status-badge";
import { Textarea } from "@/components/ui/textarea";
import { formatCurrency, formatDate } from "@/lib/utils";
const w = {
  PENDING: {
    cls: "bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400",
    icon: <Clock className="w-3 h-3" />,
    label: "Pending",
  },
  SENT: {
    cls: "bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400",
    icon: <PaperPlaneTilt className="w-3 h-3" />,
    label: "Sent",
  },
  SIGNED: {
    cls: "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400",
    icon: <CheckCircle className="w-3 h-3" />,
    label: "Signed",
  },
  DECLINED: {
    cls: "bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-400",
    icon: <XCircle className="w-3 h-3" />,
    label: "Declined",
  },
  EXPIRED: {
    cls: "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400",
    icon: <Warning className="w-3 h-3" />,
    label: "Expired",
  },
};
function V({ leaseId, tenantEmail, tenantName }) {
  const [n, r] = useState([]);
  const [i, d] = useState(true);
  const [c, m] = useState(false);
  const [o, u] = useState(false);
  const [h, x] = useState(null);
  const [CP, g] = useState({
    signerEmail: tenantEmail ?? "",
    signerName: tenantName,
    documentUrl: "",
    message: "",
  });
  function j() {
    fetch(`/api/leases/${leaseId}/signature`)
      .then((e) => e.json())
      .then((e) => {
        r(e);
        d(false);
      })
      .catch(() => d(false));
  }
  async function N() {
    if (CP.signerEmail && CP.signerName) {
      u(true);
      x(null);
      try {
        const a = await fetch(`/api/leases/${leaseId}/signature`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(CP),
        });
        if (!a.ok) {
          const e = await a.json();
          x(e.error ?? "Failed to send");
          return;
        }
        m(false);
        j();
      } catch {
        x("Network error");
      } finally {
        u(false);
      }
    }
  }
  useEffect(() => {
    j();
  }, [leaseId]);
  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
          <Signature className="w-4 h-4 text-zinc-400" />
          E-Signatures
        </h3>
        <Button size="sm" variant="outline" className="gap-2" onClick={() => m(true)}>
          <PaperPlaneTilt className="w-3.5 h-3.5" />
          Request Signature
        </Button>
      </div>
      {i ? (
        <div className="space-y-2 animate-pulse">
          {[1, 2].map((e) => (
            <div key={e} className="h-12 bg-zinc-100 dark:bg-zinc-800 rounded-lg" />
          ))}
        </div>
      ) : n.length === 0 ? (
        <p className="text-sm text-zinc-400 text-center py-4">No signature requests yet.</p>
      ) : (
        <div className="space-y-2">
          {n.map((e) => {
            const t = w[e.status] ?? w.PENDING;
            return (
              <div
                key={e.id}
                className="flex items-center gap-3 p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg"
              >
                <div
                  className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium ${t.cls}`}
                >
                  {t.icon} {t.label}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">
                    {e.signerName}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                    {e.signerEmail}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  {e.signedAt && (
                    <p className="text-xs text-emerald-600 dark:text-emerald-400">
                      {"Signed "}
                      {formatDate(e.signedAt)}
                    </p>
                  )}
                  {!e.signedAt && (
                    <p className="text-xs text-zinc-400">
                      {"Sent "}
                      {formatDate(e.createdAt)}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
      <Dialog
        open={c}
        onOpenChange={(e) => {
          m(e);
          x(null);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Request E-Signature</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="lease-detail-signer-name">Signer Name</Label>
              <Input id="lease-detail-signer-name"
                value={CP.signerName}
                onChange={(e) => g((a) => ({ ...a, signerName: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="lease-detail-signer-email">Signer Email</Label>
              <Input id="lease-detail-signer-email"
                type="email"
                value={CP.signerEmail}
                onChange={(e) => g((a) => ({ ...a, signerEmail: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="lease-detail-document-url">
                {"Document URL "}
                <span className="text-zinc-400 font-normal">(optional — hosted PDF)</span>
              </Label>
              <Input id="lease-detail-document-url"
                placeholder="https://..."
                value={CP.documentUrl}
                onChange={(e) => g((a) => ({ ...a, documentUrl: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="lease-detail-message-to-signer">
                {"Message to signer "}
                <span className="text-zinc-400 font-normal">(optional)</span>
              </Label>
              <Input id="lease-detail-message-to-signer"
                placeholder="Please review and sign..."
                value={CP.message}
                onChange={(e) => g((a) => ({ ...a, message: e.target.value }))}
              />
            </div>
            {h && <p className="text-sm text-red-600 dark:text-red-400">{h}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => m(false)}>
              Cancel
            </Button>
            <Button onClick={N} disabled={o || !CP.signerEmail || !CP.signerName} className="gap-2">
              <PaperPlaneTilt className="w-4 h-4" />
              {o ? "Sending..." : "Send Request"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
const O = z.object({
  amount: z.string().min(1, "Amount required"),
  dueDate: z.string().min(1, "Due date required"),
  paidDate: z.string().optional(),
  status: z.enum(["PENDING", "PAID", "OVERDUE", "PARTIAL"]),
  method: z.enum(["BANK_TRANSFER", "CASH", "CARD", "CHEQUE", ""]).optional(),
  notes: z.string().optional(),
});
function B({ open, onOpenChange, leaseId, defaultAmount, onSuccess }) {
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(O),
    defaultValues: { amount: defaultAmount.toString(), status: "PENDING" },
  });
  const [CP, g] = useState(null);
  const [j, N] = useState(false);
  const [f, b] = useState(false);
  useEffect(() => {
    if (open) {
      g(null);
      N(false);
    }
  }, [open]);
  const v = register("dueDate");
  const y = async (e, a) => {
    g(null);
    const t = await fetch("/api/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        leaseId: leaseId,
        amount: parseFloat(e.amount),
        dueDate: e.dueDate,
        paidDate: e.paidDate || null,
        status: e.status,
        method: e.method || null,
        notes: e.notes || null,
        force: a,
      }),
    });
    if (t.ok) {
      reset();
      N(false);
      onOpenChange(false);
      onSuccess();
      return;
    }
    const n = await t.json().catch(() => null);
    if (t.status === 409 && n?.code === "DUPLICATE_MONTH") {
      g(n.error ?? "A bill already exists for this month.");
      N(true);
    } else {
      g("Failed to add payment. Please check the fields and try again.");
      N(false);
    }
  };
  const A = async () => {
    b(true);
    try {
      await y(getValues(), true);
    } finally {
      b(false);
    }
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Payment</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit((e) => y(e, false))} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="lease-detail-amount">Amount (AED) *</Label>
              <Input id="lease-detail-amount" type="number" step="0.01" {...register("amount")} />
              {errors.amount && <p className="text-xs text-red-500">{errors.amount.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Status *</Label>
              <Select defaultValue="PENDING" onValueChange={(e) => setValue("status", e)}>
                <SelectTrigger aria-label="Status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="PAID">Paid</SelectItem>
                  <SelectItem value="OVERDUE">Overdue</SelectItem>
                  <SelectItem value="PARTIAL">Partial</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="lease-detail-due-date">Due Date *</Label>
              <Input id="lease-detail-due-date"
                type="date"
                {...v}
                onChange={(e) => {
                  v.onChange(e);
                  if (j) {
                    N(false);
                    g(null);
                  }
                }}
              />
              {errors.dueDate && <p className="text-xs text-red-500">{errors.dueDate.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="lease-detail-paidDate">Paid Date</Label>
              <Input id="lease-detail-paidDate" type="date" {...register("paidDate")} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Payment Method</Label>
            <Select onValueChange={(e) => setValue("method", e)}>
              <SelectTrigger aria-label="Payment Method">
                <SelectValue placeholder="Select method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="BANK_TRANSFER">Bank Transfer</SelectItem>
                <SelectItem value="CASH">Cash</SelectItem>
                <SelectItem value="CARD">Card</SelectItem>
                <SelectItem value="CHEQUE">Cheque (PDC)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="lease-detail-notes">Notes</Label>
            <Textarea id="lease-detail-notes" placeholder="Optional notes..." {...register("notes")} />
          </div>
          {CP && (
            <div className="rounded-md border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 px-3 py-2">
              <p className="text-sm text-amber-800 dark:text-amber-400">{CP}</p>
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            {j ? (
              <Button type="button" variant="destructive" onClick={A} disabled={f}>
                {f ? (
                  <>
                    <CircleNotch className="w-4 h-4 animate-spin" />
                    Adding...
                  </>
                ) : (
                  "Add anyway"
                )}
              </Button>
            ) : (
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <CircleNotch className="w-4 h-4 animate-spin" />
                    Adding...
                  </>
                ) : (
                  "Add Payment"
                )}
              </Button>
            )}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
export function LeaseDetail({ id }) {
  let m;
  const o = useRouter();
  const [x, g] = useState(null);
  const [N, b] = useState(true);
  const [v, y] = useState(false);
  const [A, C] = useState(false);
  const [L, w] = useState(null);
  const [T, I] = useState({ open: false, message: "", onConfirm: () => {} });
  const [R, O] = useState(false);
  const [U, G] = useState("");
  const [J, q] = useState("");
  const [X, K] = useState(false);
  const [W, _] = useState(null);
  const [Q, Y] = useState(false);
  const [ee, ea] = useState("");
  const [et, es] = useState("");
  const [el, en] = useState("");
  const [er, ei] = useState("");
  const [ed, ec] = useState("false");
  const [em, eo] = useState(false);
  const [eu, eh] = useState(null);
  const [ex, ep] = useState(false);
  const [eg, ej] = useState("EXEMPT");
  const [eN, ef] = useState("");
  const [eb, ev] = useState("5");
  const [ey, eA] = useState("");
  const [eC, eL] = useState("");
  const [eS, eE] = useState("");
  const [eD, eH] = useState(false);
  const [eZ, ew] = useState(null);
  const [eV, ek] = useState(false);
  const [eM, eF] = useState("");
  const [eP, eT] = useState("");
  const [eI, eR] = useState(false);
  const [ez, eO] = useState(null);
  const [eB, e$] = useState(false);
  const [eU, eG] = useState("FULL");
  const [eJ, eq] = useState("");
  const [eX, eK] = useState("");
  const [eW, e_] = useState(false);
  const [eQ, eY] = useState(null);
  const e0 = () => {
    fetch(`/api/leases/${id}`)
      .then((e) => (e.ok ? e.json() : null))
      .then((e) => {
        g(e && !e.error ? e : null);
        b(false);
      })
      .catch(() => b(false));
  };
  useEffect(() => {
    b(true);
    e0();
  }, [id]);
  const e1 = async (a) => {
    await fetch(`/api/leases/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: a }),
    });
    e0();
  };
  const e2 = async () => {
    I({
      open: true,
      message: "Delete this lease?",
      onConfirm: async () => {
        await fetch(`/api/leases/${id}`, { method: "DELETE" });
        o.push("/leases");
      },
    });
  };
  const e4 = async () => {
    if (x) {
      K(true);
      _(null);
      try {
        const a = await fetch(`/api/leases/${id}/renew`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ newEndDate: U, newRentAmount: Number(J) }),
        });
        if (!a.ok) {
          const e = await a.json();
          throw Error(e?.error ?? "Failed to renew lease");
        }
        const t = await a.json();
        O(false);
        o.push(`/leases/${t.id}`);
      } catch (e) {
        _(e instanceof Error ? e.message : "Failed to renew lease");
      } finally {
        K(false);
      }
    }
  };
  const e6 = async () => {
    if (x) {
      eo(true);
      eh(null);
      try {
        const a = { depositPaid: ed === "true" };
        if (ee) {
          a.startDate = ee;
        }
        a.endDate = et || null;
        if (el) {
          a.rentAmount = Number(el);
        }
        a.depositAmount = er ? Number(er) : null;
        const t = await fetch(`/api/leases/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(a),
        });
        if (!t.ok) {
          const e = await t.json().catch(() => null);
          const a = typeof e?.error == "string" ? e.error : "Failed to update lease";
          throw Error(a);
        }
        Y(false);
        e0();
      } catch (e) {
        eh(e instanceof Error ? e.message : "Failed to update lease");
      } finally {
        eo(false);
      }
    }
  };
  const e8 = async () => {
    if (x) {
      eH(true);
      ew(null);
      try {
        const a = await fetch(`/api/leases/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            vatTreatment: eg,
            lateFeePercent: eN ? Number(eN) / 100 : null,
            lateFeeGraceDays: eb ? Number(eb) : null,
            agentName: ey.trim() || null,
            agentContact: eC.trim() || null,
            commissionRate: eS ? Number(eS) : null,
          }),
        });
        if (!a.ok) {
          const e = await a.json().catch(() => null);
          const t = typeof e?.error == "string" ? e.error : "Failed to update financial terms";
          throw Error(t);
        }
        ep(false);
        e0();
      } catch (e) {
        ew(e instanceof Error ? e.message : "Failed to update financial terms");
      } finally {
        eH(false);
      }
    }
  };
  const e3 =
    !!x &&
    (x.status === "EXPIRED" || x.status === "TERMINATED") &&
    !!x.depositAmount &&
    x.depositPaid &&
    !x.depositRefund;
  const e5 = async () => {
    if (x) {
      e_(true);
      eY(null);
      try {
        const a = await fetch(`/api/leases/${id}/deposit-refund`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: eU, refundAmount: Number(eJ), notes: eX || null }),
        });
        if (!a.ok) {
          const e = await a.json().catch(() => null);
          const t = typeof e?.error == "string" ? e.error : "Failed to record deposit refund";
          throw Error(t);
        }
        e$(false);
        e0();
      } catch (e) {
        eY(e instanceof Error ? e.message : "Failed to record deposit refund");
      } finally {
        e_(false);
      }
    }
  };
  const e7 = !!x && !!x.agentName && !x.commissionPaid;
  const e9 = async () => {
    if (x) {
      eR(true);
      eO(null);
      try {
        const a = await fetch(`/api/leases/${id}/commission`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ commissionAmount: Number(eM), notes: eP || null }),
        });
        if (!a.ok) {
          const e = await a.json().catch(() => null);
          const t = typeof e?.error == "string" ? e.error : "Failed to record commission payout";
          throw Error(t);
        }
        ek(false);
        e0();
      } catch (e) {
        eO(e instanceof Error ? e.message : "Failed to record commission payout");
      } finally {
        eR(false);
      }
    }
  };
  const ae = async () => {
    C(true);
    w(null);
    try {
      const a = await fetch(`/api/leases/${id}/generate-next-payment`, { method: "POST" });
      if (!a.ok) {
        const e = await a.json().catch(() => null);
        throw Error(
          typeof e?.error == "string" ? e.error : "Failed to generate next month's payment",
        );
      }
      e0();
    } catch (e) {
      w(e instanceof Error ? e.message : "Failed to generate next month's payment");
    } finally {
      C(false);
    }
  };
  if (N) {
    return (
      <div className="p-6 animate-pulse">
        <div className="h-48 bg-zinc-200 dark:bg-zinc-800 rounded-lg" />
      </div>
    );
  }
  if (!x) {
    return <div className="p-6 text-red-500">Lease not found.</div>;
  }
  const aa = x.payments
    .filter((e) => e.status === "PAID")
    .reduce((e, a) => e + Number(a.amount), 0);
  return (
    <div className="flex-1 p-4 md:p-6 space-y-6 max-w-4xl">
      <Card>
        <CardContent className="p-4 sm:p-6">
          {/* Stacks on phones: side by side the details overlapped and buttons were cut off. */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-3 mb-3">
                <h2 className="text-xl font-bold">
                  {x.tenant.firstName} {x.tenant.lastName}
                </h2>
                <StatusBadge status={x.status} />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Property</p>
                  <Link
                    href={`/properties/${x.unit.property.id}`}
                    className="text-sm font-medium text-blue-600 hover:underline"
                  >
                    {x.unit.property.name}
                  </Link>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Unit</p>
                  <Link
                    href={`/units/${x.unit.id}`}
                    className="text-sm font-medium text-blue-600 hover:underline"
                  >
                    {"Unit "}
                    {x.unit.unitNumber}
                  </Link>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Start</p>
                  <p className="text-sm font-medium">{formatDate(x.startDate)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">End</p>
                  <p className="text-sm font-medium">
                    {x.endDate ? formatDate(x.endDate) : "Open"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Monthly Rent</p>
                  <p className="text-sm font-semibold">{formatCurrency(Number(x.rentAmount))}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Deposit</p>
                  <p className="text-sm font-medium">
                    {x.depositAmount ? formatCurrency(Number(x.depositAmount)) : "—"}
                    {x.depositAmount && (
                      <span
                        className={`ml-2 text-xs ${x.depositPaid ? "text-emerald-600 dark:text-emerald-400" : "text-red-500 dark:text-red-400"}`}
                      >
                        {x.depositPaid ? "✓ Paid" : "Not paid"}
                      </span>
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Total Collected</p>
                  <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                    {formatCurrency(aa)}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Select value={x.status} onValueChange={e1}>
                <SelectTrigger aria-label="Lease status" className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="EXPIRED">Expired</SelectItem>
                  <SelectItem value="TERMINATED">Terminated</SelectItem>
                </SelectContent>
              </Select>
              {(x.status === "EXPIRED" ||
                (x.status === "ACTIVE" &&
                  (function (e) {
                    if (!e) {
                      return false;
                    }
                    const a = new Date(e).getTime() - Date.now();
                    return a >= 0 && a <= 5184e6;
                  })(x.endDate))) && (
                <Button
                  size="sm"
                  onClick={() => {
                    if (x) {
                      var e;
                      let a;
                      G(
                        ((a = (e = x.endDate) ? new Date(e) : new Date()).setFullYear(
                          a.getFullYear() + 1,
                        ),
                        a.toISOString().split("T")[0]),
                      );
                      q(String(Number(x.rentAmount)));
                      _(null);
                      O(true);
                    }
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <ArrowsClockwise className="w-4 h-4" />
                  {" Renew Lease"}
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (x) {
                    ea(x.startDate ? x.startDate.split("T")[0] : "");
                    es(x.endDate ? x.endDate.split("T")[0] : "");
                    en(String(Number(x.rentAmount)));
                    ei(x.depositAmount != null ? String(Number(x.depositAmount)) : "");
                    ec(x.depositPaid ? "true" : "false");
                    eh(null);
                    Y(true);
                  }
                }}
              >
                <PencilSimple className="w-4 h-4" />
                {" Edit Lease"}
              </Button>
              <Button variant="outline" size="sm" onClick={e2} className="text-red-600">
                <Trash className="w-4 h-4" />
                {" Delete"}
              </Button>
            </div>
          </div>
          <div className="mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-800 flex flex-wrap items-start justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <div>
                <p className="text-xs text-muted-foreground">Payment Frequency</p>
                <p className="text-sm font-medium">
                  {{
                    12: "Monthly",
                    6: "Every 2 months",
                    4: "Quarterly",
                    2: "Every 6 months",
                    1: "Annual (1 payment)",
                  }[(m = x.installmentsPerYear ?? 12)] ?? `${m}/year`}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Percent className="w-3 h-3" />
                  {" VAT"}
                </p>
                <p className="text-sm font-medium">
                  {x.unit?.property?.brand && x.unit.property.brand !== "SWISS_PROPERTIES"
                    ? "No VAT (Swiss Homes)"
                    : x.vatTreatment === "STANDARD"
                    ? `${Math.round((x.vatRate || 0.05) * 1000) / 10}% standard`
                    : x.vatTreatment === "ZERO_RATED"
                      ? "0% zero rated"
                      : "Exempt"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Late Fee</p>
                <p className="text-sm font-medium">
                  {x.lateFeePercent != null ? `${100 * x.lateFeePercent}%` : "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Grace Period</p>
                <p className="text-sm font-medium">
                  {x.lateFeeGraceDays != null ? `${x.lateFeeGraceDays} days` : "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Handshake className="w-3 h-3" />
                  {" Agent"}
                </p>
                <p className="text-sm font-medium">
                  {x.agentName ?? "—"}
                  {x.agentName && x.commissionRate != null && (
                    <span className="text-xs text-muted-foreground ml-1">
                      ({x.commissionRate}%)
                    </span>
                  )}
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (x) {
                  ej(x.vatTreatment ?? (x.vatRate > 0 ? "STANDARD" : "EXEMPT"));
                  ef(x.lateFeePercent != null ? String(100 * x.lateFeePercent) : "");
                  ev(x.lateFeeGraceDays != null ? String(x.lateFeeGraceDays) : "5");
                  eA(x.agentName ?? "");
                  eL(x.agentContact ?? "");
                  eE(x.commissionRate != null ? String(x.commissionRate) : "");
                  ew(null);
                  ep(true);
                }
              }}
            >
              <PencilSimple className="w-4 h-4" />
              {" Edit Terms"}
            </Button>
          </div>
          {e3 && (
            <div className="mt-4 flex items-center justify-between gap-4 rounded-lg border border-violet-200 dark:border-violet-900 bg-violet-50 dark:bg-violet-950/30 px-4 py-3">
              <div className="flex items-center gap-2 text-sm text-violet-800 dark:text-violet-300">
                <HandCoins className="w-4 h-4" />
                Lease has ended with a paid deposit on file — process the refund.
              </div>
              <Button
                size="sm"
                onClick={() => {
                  if (x) {
                    eG("FULL");
                    eq(x.depositAmount != null ? String(Number(x.depositAmount)) : "0");
                    eK("");
                    eY(null);
                    e$(true);
                  }
                }}
                className="bg-violet-600 hover:bg-violet-700 text-white shrink-0"
              >
                Process Refund
              </Button>
            </div>
          )}
          {x.depositRefund && x.depositRefund.status !== "PENDING" && (
            <div className="mt-4 flex items-center justify-between gap-4 rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 px-4 py-3">
              <div className="flex items-center gap-2 text-sm text-emerald-800 dark:text-emerald-300">
                <HandCoins className="w-4 h-4" />
                <span className="capitalize">
                  {x.depositRefund.status.toLowerCase()}
                  {" refund"}
                </span>
                {" —"} {formatCurrency(Number(x.depositRefund.refundAmount))}
                {x.depositRefund.notes ? ` \xb7 ${x.depositRefund.notes}` : ""}
                {x.depositRefund.processedDate
                  ? ` \xb7 processed ${formatDate(x.depositRefund.processedDate)}`
                  : ""}
              </div>
            </div>
          )}
          {e7 && (
            <div className="mt-4 flex items-center justify-between gap-4 rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 px-4 py-3">
              <div className="flex items-center gap-2 text-sm text-amber-800 dark:text-amber-300">
                <Handshake className="w-4 h-4" />
                {"Commission owed to "}
                {x.agentName}hasn't been recorded as paid yet.
              </div>
              <Button
                size="sm"
                onClick={() => {
                  if (!x) {
                    return;
                  }
                  const e = 12 * Number(x.rentAmount);
                  eF(
                    String(
                      Math.round(
                        100 *
                          (x.commissionRate
                            ? Math.round(e * (x.commissionRate / 100) * 100) / 100
                            : 0.05 * e),
                      ) / 100,
                    ),
                  );
                  eT("");
                  eO(null);
                  ek(true);
                }}
                className="bg-amber-600 hover:bg-amber-700 text-white shrink-0"
              >
                Pay Commission
              </Button>
            </div>
          )}
          {x.commissionPaid && (
            <div className="mt-4 flex items-center justify-between gap-4 rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 px-4 py-3">
              <div className="flex items-center gap-2 text-sm text-emerald-800 dark:text-emerald-300">
                <Handshake className="w-4 h-4" />
                {"Commission paid to "}
                {x.agentName}
                {" — "}
                {formatCurrency(Number(x.commissionAmount))}
                {x.commissionPaidDate ? ` \xb7 processed ${formatDate(x.commissionPaidDate)}` : ""}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <CardTitle className="text-base flex items-center gap-2">
            <CreditCard className="w-4 h-4" />
            {" Payments ("}
            {x.payments.length})
          </CardTitle>
          <div className="flex flex-wrap items-center gap-2">
            {!x.endDate && x.status === "ACTIVE" && (
              <Button size="sm" variant="outline" onClick={ae} disabled={A}>
                {A ? <CircleNotch className="w-4 h-4 animate-spin" /> : <CalendarPlus className="w-4 h-4" />}
                Generate Next Month
              </Button>
            )}
            <Button size="sm" onClick={() => y(true)}>
              <Plus className="w-4 h-4" />
              {" Add Payment"}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {L && <p className="text-xs text-red-500 mb-3">{L}</p>}
          {x.payments.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No payments recorded</p>
          ) : (
            <div className="space-y-2">
              {x.payments.map((e) => (
                <Link key={e.id} href={`/payments/${e.id}`}>
                  <div className="flex items-center justify-between p-3 rounded-lg border hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer">
                    <div>
                      <p className="text-sm font-medium">
                        {"Due: "}
                        {formatDate(e.dueDate)}
                      </p>
                      {e.paidDate && (
                        <p className="text-xs text-muted-foreground">
                          {"Paid: "}
                          {formatDate(e.paidDate)}
                        </p>
                      )}
                      {e.method && (
                        <p className="text-xs text-muted-foreground capitalize">
                          {e.method.replace("_", " ").toLowerCase()}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold">{formatCurrency(Number(e.amount))}</span>
                      <StatusBadge status={e.status} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      <B
        open={v}
        onOpenChange={y}
        leaseId={id}
        defaultAmount={Number(x.rentAmount)}
        onSuccess={e0}
      />
      <V
        leaseId={id}
        tenantEmail={x.tenant.email}
        tenantName={`${x.tenant.firstName} ${x.tenant.lastName}`}
      />
      <DocumentsSection leaseId={id} />
      <ConfirmDialog
        open={T.open}
        description={T.message}
        onConfirm={() => {
          I((e) => ({ ...e, open: false }));
          T.onConfirm();
        }}
        onCancel={() => I((e) => ({ ...e, open: false }))}
      />
      <Dialog open={Q} onOpenChange={Y}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Lease</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="edit-start-date">Start Date</Label>
                <Input
                  id="edit-start-date"
                  type="date"
                  value={ee}
                  onChange={(e) => ea(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-end-date">End Date</Label>
                <Input
                  id="edit-end-date"
                  type="date"
                  value={et}
                  onChange={(e) => es(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-rent">Monthly Rent (AED)</Label>
              <Input
                id="edit-rent"
                type="number"
                min={0}
                step={0.01}
                value={el}
                onChange={(e) => en(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="edit-deposit">Deposit (AED)</Label>
                <Input
                  id="edit-deposit"
                  type="number"
                  min={0}
                  step={0.01}
                  value={er}
                  onChange={(e) => ei(e.target.value)}
                  placeholder="Optional"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Deposit Paid</Label>
                <Select value={ed} onValueChange={ec}>
                  <SelectTrigger aria-label="Deposit Paid">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="true">Paid</SelectItem>
                    <SelectItem value="false">Not paid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            {eu && (
              <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-md px-3 py-2">
                {eu}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => Y(false)} disabled={em}>
              Cancel
            </Button>
            <Button onClick={e6} disabled={em || !el}>
              {em ? (
                <>
                  <CircleNotch className="w-4 h-4 animate-spin" />
                  {" Saving..."}
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={R} onOpenChange={O}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Renew Lease</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="renew-end-date">New End Date</Label>
              <Input
                id="renew-end-date"
                type="date"
                value={U}
                onChange={(e) => G(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="renew-rent">Monthly Rent (AED)</Label>
              <Input
                id="renew-rent"
                type="number"
                min={0}
                step={0.01}
                value={J}
                onChange={(e) => q(e.target.value)}
              />
            </div>
            {W && (
              <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-md px-3 py-2">
                {W}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => O(false)} disabled={X}>
              Cancel
            </Button>
            <Button
              onClick={e4}
              disabled={X || !U || !J}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {X ? (
                <>
                  <CircleNotch className="w-4 h-4 animate-spin" />
                  {" Renewing..."}
                </>
              ) : (
                "Renew Lease"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={ex} onOpenChange={ep}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Financial Terms</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {(!x?.unit?.property?.brand || x.unit.property.brand === "SWISS_PROPERTIES") && (
            <div className="space-y-1.5">
              <Label>VAT treatment</Label>
              <Select value={eg} onValueChange={ej}>
                <SelectTrigger aria-label="VAT treatment">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="EXEMPT">Exempt — residential</SelectItem>
                  <SelectItem value="STANDARD">5% — commercial / serviced</SelectItem>
                  <SelectItem value="ZERO_RATED">0% — first residential supply</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Open bills (nothing paid, no tax invoice yet) follow the new treatment. Issued tax invoices never change.
              </p>
            </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="edit-late-fee-pct">Late Fee (%)</Label>
                <Input
                  id="edit-late-fee-pct"
                  type="number"
                  min={0}
                  max={100}
                  step={0.1}
                  value={eN}
                  onChange={(e) => ef(e.target.value)}
                  placeholder="Optional"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-grace-days">Grace Period (days)</Label>
                <Input
                  id="edit-grace-days"
                  type="number"
                  min={0}
                  max={90}
                  step={1}
                  value={eb}
                  onChange={(e) => ev(e.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="edit-agent-name">
                  {"Agent Name "}
                  <span className="text-zinc-400 dark:text-zinc-500 font-normal">optional</span>
                </Label>
                <Input
                  id="edit-agent-name"
                  value={ey}
                  onChange={(e) => eA(e.target.value)}
                  placeholder="e.g. Ahmed Al Mansoori"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-commission-rate">
                  {"Commission Rate (%) "}
                  <span className="text-zinc-400 dark:text-zinc-500 font-normal">optional</span>
                </Label>
                <Input
                  id="edit-commission-rate"
                  type="number"
                  min={0}
                  max={100}
                  step={0.1}
                  value={eS}
                  onChange={(e) => eE(e.target.value)}
                  placeholder="e.g. 5"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-agent-contact">
                {"Agent Contact "}
                <span className="text-zinc-400 dark:text-zinc-500 font-normal">optional</span>
              </Label>
              <Input
                id="edit-agent-contact"
                value={eC}
                onChange={(e) => eL(e.target.value)}
                placeholder="Phone or email"
              />
            </div>
            {eZ && (
              <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-md px-3 py-2">
                {eZ}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => ep(false)} disabled={eD}>
              Cancel
            </Button>
            <Button onClick={e8} disabled={eD}>
              {eD ? (
                <>
                  <CircleNotch className="w-4 h-4 animate-spin" />
                  {" Saving..."}
                </>
              ) : (
                "Save Terms"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={eB} onOpenChange={e$}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Process Deposit Refund</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Refund Type</Label>
              <div className="grid grid-cols-3 gap-2">
                {["FULL", "PARTIAL", "WITHHELD"].map((e) => (
                  <Button
                    key={e}
                    type="button"
                    variant={eU === e ? "default" : "outline"}
                    size="sm"
                    onClick={() =>
                      ((e) => {
                        eG(e);
                        if (!x) {
                          return;
                        }
                        const a = x.depositAmount != null ? Number(x.depositAmount) : 0;
                        if (e === "FULL") {
                          eq(String(a));
                        } else {
                          if (e === "WITHHELD") {
                            eq("0");
                          } else {
                            eq(String(Math.round((a / 2) * 100) / 100));
                          }
                        }
                      })(e)
                    }
                    className={eU === e ? "bg-violet-600 hover:bg-violet-700 text-white" : ""}
                  >
                    {e === "FULL" ? "Full" : e === "PARTIAL" ? "Partial" : "Withheld"}
                  </Button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="refund-amount">Refund Amount (AED)</Label>
              <Input
                id="refund-amount"
                type="number"
                min={0}
                max={x.depositAmount != null ? Number(x.depositAmount) : undefined}
                step={0.01}
                value={eJ}
                onChange={(e) => eq(e.target.value)}
                disabled={eU !== "PARTIAL"}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="refund-notes">Reason / Notes</Label>
              <Textarea
                id="refund-notes"
                value={eX}
                onChange={(e) => eK(e.target.value)}
                placeholder="Optional"
                rows={3}
              />
            </div>
            {eQ && (
              <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-md px-3 py-2">
                {eQ}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => e$(false)} disabled={eW}>
              Cancel
            </Button>
            <Button
              onClick={e5}
              disabled={eW || eJ === ""}
              className="bg-violet-600 hover:bg-violet-700 text-white"
            >
              {eW ? (
                <>
                  <CircleNotch className="w-4 h-4 animate-spin" />
                  {" Processing..."}
                </>
              ) : (
                "Confirm Refund"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={eV} onOpenChange={ek}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Pay Agent Commission</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <p className="text-sm text-muted-foreground">
              Recording this creates an expense entry in Journal Entries under "Agent Commission"
              and marks the commission as paid for this lease.
            </p>
            <div className="space-y-1.5">
              <Label htmlFor="commission-amount">Commission Amount (AED)</Label>
              <Input
                id="commission-amount"
                type="number"
                min={0}
                step={0.01}
                value={eM}
                onChange={(e) => eF(e.target.value)}
              />
              {x && (
                <p className="text-xs text-muted-foreground">
                  {"Suggested: "}
                  {x.commissionRate ?? 5}% of annual rent (
                  {formatCurrency(12 * Number(x.rentAmount))})
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="commission-notes">
                {"Notes "}
                <span className="text-zinc-400 dark:text-zinc-500 font-normal">optional</span>
              </Label>
              <Textarea
                id="commission-notes"
                value={eP}
                onChange={(e) => eT(e.target.value)}
                placeholder="Payment method, reference, etc."
                rows={3}
              />
            </div>
            {ez && (
              <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-md px-3 py-2">
                {ez}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => ek(false)} disabled={eI}>
              Cancel
            </Button>
            <Button
              onClick={e9}
              disabled={eI || !eM}
              className="bg-amber-600 hover:bg-amber-700 text-white"
            >
              {eI ? (
                <>
                  <CircleNotch className="w-4 h-4 animate-spin" />
                  {" Recording..."}
                </>
              ) : (
                "Confirm Payment"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

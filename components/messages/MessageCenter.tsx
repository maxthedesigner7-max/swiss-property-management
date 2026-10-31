"use client";
// Reconstructed from the production build (module 203325).
import {
  CalendarBlank,
  Chat,
  CheckCircle,
  CircleNotch,
  Envelope,
  EnvelopeSimple,
  MagnifyingGlass,
  PaperPlaneTilt,
  Plus,
  Sparkle,
  Users,
  Warning,
  X,
} from "@phosphor-icons/react";
import { formatDistanceToNow } from "date-fns";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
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
const M = [
  {
    id: "property_offer",
    label: "Property Offer",
    subject: "Exclusive Property Offer from Swiss Properties",
    body: `Dear {firstName},

We are pleased to present you with an exclusive opportunity from Swiss Properties.

We have a selection of premium units currently available, with competitive rental rates and world-class amenities. Whether you are looking to upgrade your current residence or searching for a new home, we have options that may interest you.

Please contact us to arrange a viewing or for more information about our available properties.

We look forward to hearing from you.

Warm regards,
Swiss Properties Management Team`,
  },
  {
    id: "payment_reminder",
    label: "Payment Due Reminder",
    subject: "Friendly Reminder: Rent Payment Due",
    body: `Dear {firstName},

This is a friendly reminder that your monthly rent payment is due shortly.

Please ensure that your payment is made on time to avoid any late fees. You can view your payment details and make arrangements through the tenant portal.

If you have any questions or concerns regarding your payment, please do not hesitate to contact us.

Thank you for your cooperation.

Best regards,
Swiss Properties Management Team`,
  },
  {
    id: "lease_renewal",
    label: "Lease Renewal",
    subject: "Your Lease is Due for Renewal — Action Required",
    body: `Dear {firstName},

We hope this message finds you well. We are writing to inform you that your current lease is approaching its end date.

We would be delighted to have you continue as a valued tenant at Swiss Properties. To begin the renewal process, please contact our office at your earliest convenience so we can discuss your renewal terms and ensure a smooth transition.

Please reach out to us before your lease expiry date to avoid any disruption to your tenancy.

We look forward to continuing our relationship with you.

Kind regards,
Swiss Properties Management Team`,
  },
  {
    id: "maintenance_notice",
    label: "Maintenance Notice",
    subject: "Scheduled Maintenance Notice — Your Unit",
    body: `Dear {firstName},

We would like to inform you that scheduled maintenance work will be carried out in your building in the coming days.

Our maintenance team will ensure that all work is completed as efficiently as possible with minimal disruption. We apologise in advance for any inconvenience this may cause.

If you have any specific concerns or requirements, please contact our office and we will do our best to accommodate your needs.

Thank you for your understanding and cooperation.

Sincerely,
Swiss Properties Management Team`,
  },
  {
    id: "general",
    label: "General Notice",
    subject: "",
    body: `Dear {firstName},

`,
  },
];
const A = {
  all: {
    label: "All Tenants",
    sub: "Everyone with an email address",
    icon: Users,
    color: "border-blue-200 bg-blue-50 dark:bg-blue-950/30 hover:border-blue-400",
    countKey: "all",
  },
  overdue: {
    label: "Overdue Payments",
    sub: "Tenants with outstanding rent",
    icon: Warning,
    color: "border-red-200 bg-red-50 dark:bg-red-950/30 hover:border-red-400",
    countKey: "overdue",
  },
  expiring_30: {
    label: "Expiring in 30 Days",
    sub: "Leases ending within a month",
    icon: CalendarBlank,
    color: "border-amber-200 bg-amber-50 dark:bg-amber-950/30 hover:border-amber-400",
    countKey: "expiring30",
  },
  expiring_60: {
    label: "Expiring in 60 Days",
    sub: "Leases ending within 2 months",
    icon: CalendarBlank,
    color: "border-orange-200 bg-orange-50 dark:bg-orange-950/30 hover:border-orange-400",
    countKey: "expiring60",
  },
};
function L() {
  const [e, l] = useState(null);
  const [r, n] = useState("all");
  const [i, c] = useState("");
  const [d, o] = useState("");
  const [m, u] = useState(false);
  const [h, CP] = useState(null);
  const [b, v] = useState("");
  async function E() {
    if (!i.trim() || !d.trim()) {
      return void v("Subject and message are required.");
    }
    v("");
    u(true);
    CP(null);
    try {
      const e = await fetch("/api/tenants/email-campaign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ group: r, subject: i, body: d }),
      });
      const a = await e.json();
      if (e.ok) {
        CP(a);
        c("");
        o("");
      } else {
        v(a.error ?? "Send failed.");
      }
    } catch {
      v("Network error. Please try again.");
    } finally {
      u(false);
    }
  }
  useEffect(() => {
    fetch("/api/tenants/email-campaign")
      .then((e) => e.json())
      .then(l)
      .catch(() => {});
  }, []);
  const k = e ? e[A[r].countKey] : null;
  return (
    <div className="space-y-6">
      {h && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
          <CheckCircle
            className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0"
            weight="fill"
          />
          <div className="flex-1">
            <p className="font-medium text-emerald-800 dark:text-emerald-300 text-sm">
              {"Campaign sent — "}
              {h.sent}
              {" delivered"}
              {h.failed > 0 ? `, ${h.failed} failed` : ""}
            </p>
          </div>
          <button aria-label="Dismiss"
            onClick={() => CP(null)}
            className="text-emerald-500 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-5">
        <div className="flex items-center gap-2 mb-4">
          <span className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 text-xs font-bold flex items-center justify-center">
            1
          </span>
          <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">Choose Recipients</h3>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {Object.keys(A).map((t) => {
            const l = A[t];
            const CS = l.icon;
            const i = e ? e[l.countKey] : null;
            const c = r === t;
            return (
              <button
                key={t}
                onClick={() => n(t)}
                className={`flex flex-col items-start p-3 rounded-xl border-2 text-left transition-all ${c ? "border-blue-500 bg-blue-50 dark:bg-blue-950/40" : l.color}`}
              >
                <CS
                  className={`w-4 h-4 mb-1.5 ${c ? "text-blue-600 dark:text-blue-400" : "text-zinc-500"}`}
                  weight="duotone"
                />
                <p
                  className={`text-xs font-semibold leading-tight ${c ? "text-blue-800 dark:text-blue-300" : "text-zinc-800 dark:text-zinc-200"}`}
                >
                  {l.label}
                </p>
                <p className="text-[10px] text-zinc-400 mt-0.5 leading-tight">{l.sub}</p>
                {i !== null && (
                  <span
                    className={`mt-2 text-xs font-bold px-1.5 py-0.5 rounded-md ${c ? "bg-blue-200 dark:bg-blue-900/60 text-blue-800 dark:text-blue-300" : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"}`}
                  >
                    {i}
                    {" tenant"}
                    {i !== 1 ? "s" : ""}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-5">
        <div className="flex items-center gap-2 mb-4">
          <span className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 text-xs font-bold flex items-center justify-center">
            2
          </span>
          <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">Choose a Template</h3>
          <span className="ml-auto text-xs text-zinc-400">or compose from scratch below</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {M.map((e) => (
            <button
              key={e.id}
              onClick={() => {
                c(e.subject);
                o(e.body);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/30 transition-colors"
            >
              <Sparkle className="w-3 h-3 text-blue-500" />
              {e.label}
            </button>
          ))}
        </div>
      </div>
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-5 space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <span className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 text-xs font-bold flex items-center justify-center">
            3
          </span>
          <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">Compose Email</h3>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="message-center-subject">Subject *</Label>
          <Input id="message-center-subject"
            placeholder="e.g. Important Notice from Swiss Properties"
            value={i}
            onChange={(e) => c(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label>Message *</Label>
            <span className="text-[10px] text-zinc-400">
              {"Variables: "}
              <code className="bg-zinc-100 dark:bg-zinc-800 px-1 rounded">
                {"{firstName}"}
              </code>{" "}
              <code className="bg-zinc-100 dark:bg-zinc-800 px-1 rounded">{"{tenantName}"}</code>
            </span>
          </div>
          <Textarea
            rows={12}
            placeholder="Type your message here… Use {firstName} to personalise each email."
            value={d}
            onChange={(e) => o(e.target.value)}
            className="font-mono text-sm"
          />
          <p className="text-[10px] text-zinc-400">
            {d.length}
            {" / 10,000 characters"}
          </p>
        </div>
        {b && (
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-sm text-red-600 dark:text-red-400">
            {b}
          </div>
        )}
        <div className="flex items-center justify-between pt-1">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {k !== null ? (
              <>
                {"Will send to "}
                <strong className="text-zinc-800 dark:text-zinc-200">
                  {k}
                  {" recipient"}
                  {k !== 1 ? "s" : ""}
                </strong>
              </>
            ) : (
              "Loading recipient count…"
            )}
          </p>
          <Button
            onClick={E}
            disabled={m || !i.trim() || !d.trim() || k === 0}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {m ? (
              <>
                <CircleNotch className="w-4 h-4 animate-spin mr-2" />
                Sending…
              </>
            ) : (
              <>
                <EnvelopeSimple className="w-4 h-4 mr-2" />
                Send Campaign
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
export function MessageCenter() {
  const e = useRouter();
  const [o, m] = useState("conversations");
  const [u, h] = useState([]);
  const [CP, x] = useState(true);
  const [g, b] = useState("");
  const [f, v] = useState(false);
  const [y, M] = useState([]);
  const [A, Z] = useState({ tenantId: "", subject: "", body: "" });
  const [H, z] = useState(false);
  useEffect(() => {
    Promise.all([
      fetch("/api/messages").then((e) => e.json()),
      fetch("/api/tenants").then((e) => e.json()),
    ])
      .then(([e, a]) => {
        h(Array.isArray(e) ? e : (e?.data ?? []));
        M(Array.isArray(a) ? a : (a?.data ?? []));
        x(false);
      })
      .catch(() => x(false));
  }, []);
  const F = u.filter((e) => {
    if (!g) {
      return true;
    }
    const a = g.toLowerCase();
    return (
      e.subject.toLowerCase().includes(a) ||
      `${e.tenant.firstName} ${e.tenant.lastName}`.toLowerCase().includes(a)
    );
  });
  const C = async () => {
    z(true);
    const e = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(A),
    });
    if (e.ok) {
      const a = await e.json();
      h((e) => [a, ...e]);
      v(false);
      Z({ tenantId: "", subject: "", body: "" });
    }
    z(false);
  };
  return (
    <div className="flex-1 p-6 space-y-6">
      <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800 rounded-xl p-1 w-fit">
        <button
          onClick={() => m("conversations")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${o === "conversations" ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-sm" : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"}`}
        >
          <Chat className="w-4 h-4" />
          Conversations
        </button>
        <button
          onClick={() => m("bulk")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${o === "bulk" ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-sm" : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"}`}
        >
          <Envelope className="w-4 h-4" />
          Bulk Email
        </button>
      </div>
      {o === "bulk" ? (
        <L />
      ) : (
        <>
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <Input
                className="pl-9"
                placeholder="Search conversations…"
                value={g}
                onChange={(e) => b(e.target.value)}
              />
            </div>
            <Button onClick={() => v(!f)}>
              <Plus className="w-4 h-4 mr-2" />
              {" New Message"}
            </Button>
          </div>
          {f && (
            <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 space-y-4">
              <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">New Message Thread</h3>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Tenant *</Label>
                  <Select onValueChange={(e) => Z((a) => ({ ...a, tenantId: e }))}>
                    <SelectTrigger aria-label="Tenant">
                      <SelectValue placeholder="Select tenant" />
                    </SelectTrigger>
                    <SelectContent>
                      {y.map((e) => (
                        <SelectItem key={e.id} value={e.id}>
                          {e.firstName} {e.lastName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="message-center-subject-2">Subject *</Label>
                  <Input id="message-center-subject-2"
                    placeholder="e.g. Maintenance update, Lease renewal"
                    value={A.subject}
                    onChange={(e) => Z((a) => ({ ...a, subject: e.target.value }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="message-center-message">Message *</Label>
                  <Textarea id="message-center-message"
                    rows={4}
                    placeholder="Type your message here…"
                    value={A.body}
                    onChange={(e) => Z((a) => ({ ...a, body: e.target.value }))}
                  />
                </div>
              </div>
              <div className="flex gap-3">
                <Button onClick={C} disabled={H || !A.tenantId || !A.subject || !A.body}>
                  {H ? (
                    <CircleNotch className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <PaperPlaneTilt className="w-4 h-4 mr-2" />
                  )}
                  Send Message
                </Button>
                <Button variant="outline" onClick={() => v(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
          {CP ? (
            <div className="flex items-center justify-center h-48">
              <CircleNotch className="w-6 h-6 animate-spin text-zinc-400" />
            </div>
          ) : F.length === 0 ? (
            <div className="text-center py-16">
              <Chat className="w-12 h-12 text-zinc-300 mx-auto mb-4" />
              <p className="text-zinc-500">No message threads yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {F.map((t) => (
                <div
                  key={t.id}
                  className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 hover:border-blue-300 hover:shadow-sm transition-all cursor-pointer"
                  onClick={() => e.push(`/messages/${t.id}`)}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-zinc-900 dark:text-zinc-100 truncate">
                          {t.subject}
                        </span>
                        <span className="text-xs bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full flex-shrink-0">
                          {t._count.messages}
                          {" msg"}
                          {t._count.messages !== 1 ? "s" : ""}
                        </span>
                      </div>
                      <p className="text-sm text-zinc-500 truncate">
                        {t.tenant.firstName} {t.tenant.lastName}
                      </p>
                      {t.messages[0] && (
                        <p className="text-xs text-zinc-400 truncate mt-1">{t.messages[0].body}</p>
                      )}
                    </div>
                    <span className="text-xs text-zinc-400 flex-shrink-0">
                      {formatDistanceToNow(new Date(t.updatedAt), { addSuffix: true })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

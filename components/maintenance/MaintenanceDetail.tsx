"use client";
import {
  ArrowLeft,
  Buildings,
  CalendarBlank,
  CheckCircle,
  Clock,
  Envelope,
  FloppyDisk,
  Phone,
  Sparkle,
  Star,
  Trash,
  User,
  Wrench,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { DocumentsSection } from "@/components/documents/DocumentsSection";
import {
  MAINTENANCE_CATEGORIES,
  PRIORITY_ACCENT,
  PRIORITY_OPTIONS,
  STATUS_OPTIONS,
  daysSince,
  type MaintenancePriority,
  type MaintenanceStatus,
} from "@/components/maintenance/MaintenanceList";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatusBadge } from "@/components/ui/status-badge";
import { Textarea } from "@/components/ui/textarea";
import { formatDate } from "@/lib/utils";

interface MaintenanceRequestDetail {
  id: string;
  title: string;
  description: string | null;
  status: MaintenanceStatus;
  priority: MaintenancePriority;
  category: string;
  reportedDate: string;
  resolvedDate: string | null;
  assignedTo: string | null;
  notes: string | null;
  unit: {
    id: string;
    unitNumber: string;
    property: { id: string; name: string; street: string; city: string };
    leases: { id: string; tenant: { id: string; firstName: string; lastName: string; phone: string | null; email: string | null } }[];
  };
  vendor: { id: string; name: string; trade: string; phone: string | null; email: string | null } | null;
  survey: { rating: number; wouldRecommend: boolean | null; feedback: string | null; submittedAt: string } | null;
}

interface TriageSuggestion {
  suggestedPriority: MaintenancePriority;
  reason: string;
  signals: string[];
  suggestedVendors: { id: string; name: string; trade: string; phone: string | null; avgRating: number | null; isSpecialist: boolean }[];
}

export function MaintenanceDetail({ id }: { id: string }) {
  const router = useRouter();
  const [request, setRequest] = useState<MaintenanceRequestDetail | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [form, setForm] = useState({ status: "", priority: "", category: "", assignedTo: "", notes: "" });
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [error, setError] = useState("");
  const [triage, setTriage] = useState<TriageSuggestion | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const load = useCallback(async () => {
    const response = await fetch(`/api/maintenance/${id}`);
    if (!response.ok) {
      setNotFound(true);
      return;
    }
    const data: MaintenanceRequestDetail = await response.json();
    setRequest(data);
    setForm({
      status: data.status,
      priority: data.priority,
      category: data.category,
      assignedTo: data.assignedTo ?? "",
      notes: data.notes ?? "",
    });
    fetch("/api/maintenance/triage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: data.title, description: data.description, category: data.category }),
    })
      .then((triageResponse) => (triageResponse.ok ? triageResponse.json() : null))
      .then(setTriage)
      .catch(() => setTriage(null));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function save() {
    setSaving(true);
    setError("");
    try {
      const response = await fetch(`/api/maintenance/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: form.status,
          priority: form.priority,
          category: form.category,
          assignedTo: form.assignedTo.trim() || null,
          notes: form.notes.trim() || null,
        }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        setError(typeof body.error === "string" ? body.error : "Could not save the changes.");
        return;
      }
      setSavedAt(new Date());
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    const response = await fetch(`/api/maintenance/${id}`, { method: "DELETE" });
    if (response.ok) {
      router.push("/maintenance");
    }
  }

  if (notFound) {
    return (
      <div className="flex-1 p-6 text-center py-16">
        <Wrench className="w-12 h-12 text-zinc-300 dark:text-zinc-700 mx-auto mb-4" weight="duotone" />
        <p className="text-zinc-500 dark:text-zinc-400 mb-4">This maintenance request doesn't exist or belongs to another workspace.</p>
        <Link href="/maintenance" className="text-sm text-blue-600 dark:text-blue-400 font-medium">
          ← Back to Maintenance
        </Link>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="flex-1 p-6 space-y-4 animate-pulse">
        <div className="h-40 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
        <div className="h-64 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
      </div>
    );
  }

  const active = request.status === "OPEN" || request.status === "IN_PROGRESS";
  const age = daysSince(request.reportedDate);
  const tenant = request.unit.leases[0]?.tenant;
  const dirty =
    form.status !== request.status ||
    form.priority !== request.priority ||
    form.category !== request.category ||
    form.assignedTo !== (request.assignedTo ?? "") ||
    form.notes !== (request.notes ?? "");

  return (
    <div className="flex-1 p-6">
      <Link
        href="/maintenance"
        className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 mb-4"
      >
        <ArrowLeft className="w-4 h-4" />
        All requests
      </Link>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div
            className={`bg-white dark:bg-zinc-900 border border-l-4 ${PRIORITY_ACCENT[request.priority]} border-zinc-200 dark:border-zinc-700 rounded-xl p-5`}
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">{request.title}</h2>
              <div className="flex items-center gap-1.5 shrink-0">
                <StatusBadge status={request.priority} />
                <StatusBadge status={request.status} />
              </div>
            </div>
            <div className="flex items-center gap-1.5 mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              <Buildings className="w-3.5 h-3.5" weight="duotone" />
              <Link href={`/properties/${request.unit.property.id}`} className="hover:text-blue-600 dark:hover:text-blue-400">
                {request.unit.property.name}
              </Link>
              <span>·</span>
              <Link href={`/units/${request.unit.id}`} className="hover:text-blue-600 dark:hover:text-blue-400">
                Unit {request.unit.unitNumber}
              </Link>
            </div>
            {request.description && (
              <p className="mt-4 text-sm text-zinc-700 dark:text-zinc-300 whitespace-pre-line">{request.description}</p>
            )}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-5 pt-4 border-t border-zinc-100 dark:border-zinc-800 text-sm">
              <Fact label="Category" value={MAINTENANCE_CATEGORIES[request.category] ?? request.category} />
              <Fact
                label="Reported"
                value={
                  <span className="flex items-center gap-1">
                    <CalendarBlank className="w-3 h-3 text-zinc-400" />
                    {formatDate(request.reportedDate)}
                  </span>
                }
              />
              <Fact
                label={active ? "Open for" : "Resolved"}
                value={
                  active ? (
                    <span className={`flex items-center gap-1 ${age >= 7 ? "text-red-600 dark:text-red-400 font-medium" : ""}`}>
                      <Clock className="w-3 h-3" />
                      {age} day{age === 1 ? "" : "s"}
                    </span>
                  ) : request.resolvedDate ? (
                    <span className="flex items-center gap-1">
                      <CheckCircle className="w-3 h-3 text-emerald-500" />
                      {formatDate(request.resolvedDate)}
                    </span>
                  ) : (
                    "—"
                  )
                }
              />
              <Fact label="Assigned to" value={request.vendor?.name ?? request.assignedTo ?? <span className="text-zinc-400">Unassigned</span>} />
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Update request</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <LabeledSelect
                  label="Status"
                  value={form.status}
                  onChange={(status) => setForm((f) => ({ ...f, status }))}
                  options={STATUS_OPTIONS}
                />
                <LabeledSelect
                  label="Priority"
                  value={form.priority}
                  onChange={(priority) => setForm((f) => ({ ...f, priority }))}
                  options={PRIORITY_OPTIONS}
                />
                <LabeledSelect
                  label="Category"
                  value={form.category}
                  onChange={(category) => setForm((f) => ({ ...f, category }))}
                  options={Object.entries(MAINTENANCE_CATEGORIES).map(([value, label]) => ({ value, label }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="assigned-to">Assigned to</Label>
                <Input
                  id="assigned-to"
                  value={form.assignedTo}
                  onChange={(e) => setForm((f) => ({ ...f, assignedTo: e.target.value }))}
                  placeholder="Technician or company"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="notes">Internal notes</Label>
                <Textarea
                  id="notes"
                  rows={4}
                  value={form.notes}
                  onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                  placeholder="Visits, quotes, parts ordered… (not shown to the tenant)"
                />
              </div>
              {form.status !== request.status && (form.status === "RESOLVED" || form.status === "CLOSED") && (
                <p className="text-xs text-zinc-500">The tenant is notified on their devices when the status changes.</p>
              )}
              {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
              <div className="flex items-center gap-3">
                <Button onClick={save} disabled={saving || !dirty} className="gap-1.5">
                  <FloppyDisk className="w-4 h-4" />
                  {saving ? "Saving…" : "Save changes"}
                </Button>
                {savedAt && !dirty && <span className="text-xs text-emerald-600 dark:text-emerald-400">Saved</span>}
              </div>
            </CardContent>
          </Card>

          <DocumentsSection maintenanceId={request.id} />
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <User className="w-4 h-4" weight="duotone" />
                Current tenant
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-2">
              {tenant ? (
                <>
                  <Link href={`/tenants/${tenant.id}`} className="font-medium text-blue-600 dark:text-blue-400 hover:underline">
                    {tenant.firstName} {tenant.lastName}
                  </Link>
                  {tenant.phone && (
                    <a href={`tel:${tenant.phone}`} className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900">
                      <Phone className="w-3.5 h-3.5" />
                      {tenant.phone}
                    </a>
                  )}
                  {tenant.email && (
                    <a href={`mailto:${tenant.email}`} className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 break-all">
                      <Envelope className="w-3.5 h-3.5 shrink-0" />
                      {tenant.email}
                    </a>
                  )}
                </>
              ) : (
                <p className="text-zinc-500">The unit has no active lease.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Sparkle className="w-4 h-4" weight="duotone" />
                Triage
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-3">
              {!triage ? (
                <p className="text-zinc-500">Analysing the request…</p>
              ) : (
                <>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-zinc-500">Suggested priority</span>
                    <StatusBadge status={triage.suggestedPriority} />
                    {triage.suggestedPriority !== form.priority && (
                      <button
                        type="button"
                        className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                        onClick={() => setForm((f) => ({ ...f, priority: triage.suggestedPriority }))}
                      >
                        Use this
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-zinc-500">
                    {triage.reason}
                    {triage.signals.length > 0 && ` (${triage.signals.join(", ")})`}
                  </p>
                  <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800">
                    <p className="text-xs font-medium text-zinc-500 uppercase tracking-wide mb-2">Suggested vendors</p>
                    {triage.suggestedVendors.length === 0 ? (
                      <p className="text-xs text-zinc-400">No vendors are registered yet.</p>
                    ) : (
                      <ul className="space-y-2">
                        {triage.suggestedVendors.map((vendor) => (
                          <li key={vendor.id} className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-medium text-zinc-800 dark:text-zinc-200">{vendor.name}</p>
                              <p className="text-xs text-zinc-500">
                                {vendor.trade}
                                {vendor.isSpecialist ? " · specialist" : ""}
                              </p>
                            </div>
                            <div className="text-right text-xs text-zinc-500">
                              {vendor.avgRating !== null && (
                                <span className="flex items-center gap-0.5 justify-end">
                                  <Star className="w-3 h-3 text-amber-500" weight="fill" />
                                  {vendor.avgRating}
                                </span>
                              )}
                              {vendor.phone && <a href={`tel:${vendor.phone}`}>{vendor.phone}</a>}
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {!active && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Tenant feedback</CardTitle>
              </CardHeader>
              <CardContent className="text-sm space-y-2">
                {request.survey ? (
                  <>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`w-4 h-4 ${n <= request.survey!.rating ? "text-amber-500" : "text-zinc-300 dark:text-zinc-700"}`}
                          weight="fill"
                        />
                      ))}
                      <span className="ml-2 text-zinc-500">{request.survey.rating}/5</span>
                    </div>
                    {request.survey.wouldRecommend !== null && (
                      <p className="text-zinc-600 dark:text-zinc-400">
                        {request.survey.wouldRecommend ? "Would recommend the technician" : "Would not recommend the technician"}
                      </p>
                    )}
                    {request.survey.feedback && <p className="italic text-zinc-600 dark:text-zinc-400">“{request.survey.feedback}”</p>}
                  </>
                ) : (
                  <p className="text-zinc-500">The tenant hasn't rated this repair yet.</p>
                )}
              </CardContent>
            </Card>
          )}

          <Button
            variant="outline"
            className="w-full gap-1.5 text-red-600 border-red-200 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950/30"
            onClick={() => setConfirmDelete(true)}
          >
            <Trash className="w-4 h-4" />
            Delete request
          </Button>
        </div>
      </div>
      <ConfirmDialog
        open={confirmDelete}
        description="Delete this maintenance request and its attached documents? This can't be undone."
        onConfirm={() => {
          setConfirmDelete(false);
          remove();
        }}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
}

function Fact({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs text-zinc-400 dark:text-zinc-500 mb-0.5">{label}</p>
      <div className="text-zinc-800 dark:text-zinc-200">{value}</div>
    </div>
  );
}

function LabeledSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

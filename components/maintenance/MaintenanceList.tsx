"use client";
import {
  Buildings,
  CalendarBlank,
  CheckCircle,
  Clock,
  MagnifyingGlass,
  Plus,
  Sparkle,
  User,
  Warning,
  Wrench,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatusBadge } from "@/components/ui/status-badge";
import { Textarea } from "@/components/ui/textarea";
import { formatDate } from "@/lib/utils";

export type MaintenanceStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
export type MaintenancePriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export const MAINTENANCE_CATEGORIES: Record<string, string> = {
  PLUMBING: "Plumbing",
  ELECTRICAL: "Electrical",
  HVAC: "AC / HVAC",
  STRUCTURAL: "Structural",
  APPLIANCE: "Appliance",
  OTHER: "Other",
};

export const STATUS_OPTIONS: { value: MaintenanceStatus; label: string }[] = [
  { value: "OPEN", label: "Open" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "CLOSED", label: "Closed" },
];

export const PRIORITY_OPTIONS: { value: MaintenancePriority; label: string }[] = [
  { value: "URGENT", label: "Urgent" },
  { value: "HIGH", label: "High" },
  { value: "MEDIUM", label: "Medium" },
  { value: "LOW", label: "Low" },
];

export const PRIORITY_ACCENT: Record<MaintenancePriority, string> = {
  URGENT: "border-l-red-600",
  HIGH: "border-l-orange-500",
  MEDIUM: "border-l-amber-400",
  LOW: "border-l-zinc-300 dark:border-l-zinc-600",
};

const PRIORITY_RANK: Record<MaintenancePriority, number> = { URGENT: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };

interface MaintenanceRow {
  id: string;
  title: string;
  description: string | null;
  status: MaintenanceStatus;
  priority: MaintenancePriority;
  category: string;
  reportedDate: string;
  resolvedDate: string | null;
  assignedTo: string | null;
  unit: { id: string; unitNumber: string; property: { id: string; name: string } };
}

interface UnitOption {
  id: string;
  unitNumber: string;
  property: { name: string };
}

interface TriageSuggestion {
  suggestedPriority: MaintenancePriority;
  reason: string;
  signals: string[];
  suggestedVendors: { id: string; name: string; trade: string; phone: string | null; avgRating: number | null }[];
}

export const daysSince = (date: string) => Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 86_400_000));
const isActive = (status: MaintenanceStatus) => status === "OPEN" || status === "IN_PROGRESS";

export function MaintenanceList() {
  const router = useRouter();
  const [requests, setRequests] = useState<MaintenanceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ACTIVE");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [showNew, setShowNew] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/maintenance");
      const body = await response.json();
      setRequests(body.data ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function updateStatus(id: string, status: string) {
    setUpdatingId(id);
    try {
      const response = await fetch(`/api/maintenance/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (response.ok) {
        const updated = await response.json();
        setRequests((current) => current.map((r) => (r.id === id ? { ...r, ...updated, unit: r.unit } : r)));
      }
    } finally {
      setUpdatingId(null);
    }
  }

  const stats = useMemo(() => {
    const thirtyDaysAgo = Date.now() - 30 * 86_400_000;
    const resolvedRecently = requests.filter((r) => r.resolvedDate && new Date(r.resolvedDate).getTime() >= thirtyDaysAgo);
    const resolveDays = resolvedRecently.map(
      (r) => (new Date(r.resolvedDate!).getTime() - new Date(r.reportedDate).getTime()) / 86_400_000,
    );
    return {
      open: requests.filter((r) => r.status === "OPEN").length,
      inProgress: requests.filter((r) => r.status === "IN_PROGRESS").length,
      urgent: requests.filter((r) => isActive(r.status) && (r.priority === "URGENT" || r.priority === "HIGH")).length,
      resolvedRecently: resolvedRecently.length,
      avgDaysToResolve: resolveDays.length
        ? Math.round((resolveDays.reduce((sum, d) => sum + d, 0) / resolveDays.length) * 10) / 10
        : null,
    };
  }, [requests]);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return requests
      .filter((r) => (statusFilter === "ALL" ? true : statusFilter === "ACTIVE" ? isActive(r.status) : r.status === statusFilter))
      .filter((r) => priorityFilter === "ALL" || r.priority === priorityFilter)
      .filter(
        (r) =>
          !term ||
          [r.title, r.description, r.unit.property.name, r.unit.unitNumber, r.assignedTo]
            .filter(Boolean)
            .some((value) => value!.toLowerCase().includes(term)),
      )
      .sort((a, b) =>
        // Work queue first: active requests by urgency, oldest first; then the rest, newest first.
        isActive(a.status) !== isActive(b.status)
          ? isActive(a.status)
            ? -1
            : 1
          : isActive(a.status)
            ? PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] ||
              new Date(a.reportedDate).getTime() - new Date(b.reportedDate).getTime()
            : new Date(b.reportedDate).getTime() - new Date(a.reportedDate).getTime(),
      );
  }, [requests, statusFilter, priorityFilter, search]);

  const tiles = [
    { label: "Open", value: stats.open, color: "text-amber-700 dark:text-amber-400", icon: Wrench },
    { label: "In Progress", value: stats.inProgress, color: "text-blue-700 dark:text-blue-400", icon: Clock },
    { label: "Urgent / High", value: stats.urgent, color: "text-red-700 dark:text-red-400", icon: Warning },
    {
      label: "Resolved (30 days)",
      value: stats.resolvedRecently,
      color: "text-emerald-700 dark:text-emerald-400",
      icon: CheckCircle,
      hint: stats.avgDaysToResolve !== null ? `avg ${stats.avgDaysToResolve} days to resolve` : undefined,
    },
  ];

  return (
    <div className="flex-1 p-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {tiles.map((tile) => (
          <div key={tile.label} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <p className={`text-xl font-bold ${tile.color}`}>{tile.value}</p>
              <tile.icon className={`w-5 h-5 ${tile.color} opacity-70`} weight="duotone" />
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{tile.label}</p>
            {tile.hint && <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-1">{tile.hint}</p>}
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3 mb-6 flex-wrap justify-between">
        <div className="flex items-center gap-3 flex-wrap flex-1">
          <div className="flex items-center gap-2 px-3 h-10 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 flex-1 min-w-[220px] max-w-sm">
            <MagnifyingGlass className="w-4 h-4 text-zinc-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, property, unit, technician…"
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-zinc-400"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ACTIVE">Open & In Progress</SelectItem>
              <SelectItem value="ALL">All Requests</SelectItem>
              {STATUS_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Priorities</SelectItem>
              {PRIORITY_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button onClick={() => setShowNew(true)}>
          <Plus className="w-4 h-4" />
          New Request
        </Button>
      </div>

      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[0, 1, 2].map((key) => (
            <div key={key} className="h-36 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="text-center py-16">
          <Wrench className="w-12 h-12 text-zinc-300 dark:text-zinc-700 mx-auto mb-4" weight="duotone" />
          <p className="text-zinc-500 dark:text-zinc-400">
            {requests.length === 0 ? "No maintenance requests yet" : "No requests match these filters"}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((request) => {
            const age = daysSince(request.reportedDate);
            return (
              <div
                key={request.id}
                className={`bg-white dark:bg-zinc-900 border border-l-4 ${PRIORITY_ACCENT[request.priority]} border-zinc-200 dark:border-zinc-700 rounded-xl hover:shadow-md transition-shadow`}
              >
                <div className="flex items-start justify-between gap-3 px-5 pt-4 pb-2">
                  <div className="min-w-0">
                    <Link
                      href={`/maintenance/${request.id}`}
                      className="font-bold text-zinc-900 dark:text-zinc-100 text-base hover:text-blue-700 dark:hover:text-blue-400"
                    >
                      {request.title}
                    </Link>
                    <div className="flex items-center gap-1.5 mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                      <Buildings className="w-3.5 h-3.5" weight="duotone" />
                      <span>
                        {request.unit.property.name}
                        {" · Unit "}
                        {request.unit.unitNumber}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <StatusBadge status={request.priority} />
                    <StatusBadge status={request.status} />
                  </div>
                </div>
                {request.description && (
                  <p className="px-5 pb-3 text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2">{request.description}</p>
                )}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 px-5 py-3 border-t border-zinc-100 dark:border-zinc-800 text-sm">
                  <Field label="Category" value={MAINTENANCE_CATEGORIES[request.category] ?? request.category} />
                  <Field
                    label="Reported"
                    value={
                      <span className="flex items-center gap-1">
                        <CalendarBlank className="w-3 h-3 text-zinc-400" />
                        {formatDate(request.reportedDate)}
                      </span>
                    }
                  />
                  <Field
                    label="Assigned to"
                    value={
                      request.assignedTo ? (
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3 text-zinc-400" />
                          {request.assignedTo}
                        </span>
                      ) : (
                        <span className="text-zinc-400">Unassigned</span>
                      )
                    }
                  />
                  <Field
                    label={isActive(request.status) ? "Open for" : "Resolved"}
                    value={
                      isActive(request.status) ? (
                        <span className={age >= 7 ? "text-red-600 dark:text-red-400 font-medium" : undefined}>
                          {age} day{age === 1 ? "" : "s"}
                        </span>
                      ) : request.resolvedDate ? (
                        formatDate(request.resolvedDate)
                      ) : (
                        "—"
                      )
                    }
                  />
                </div>
                <div className="flex items-center justify-between px-5 py-3 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 rounded-b-xl">
                  <Link
                    href={`/maintenance/${request.id}`}
                    className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium"
                  >
                    View Request →
                  </Link>
                  <Select
                    value={request.status}
                    onValueChange={(status) => updateStatus(request.id, status)}
                    disabled={updatingId === request.id}
                  >
                    <SelectTrigger className="w-36 h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <NewRequestDialog
        open={showNew}
        onClose={() => setShowNew(false)}
        onCreated={(id) => {
          setShowNew(false);
          router.push(`/maintenance/${id}`);
        }}
      />
    </div>
  );
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs text-zinc-400 dark:text-zinc-500 mb-0.5">{label}</p>
      <div className="text-zinc-800 dark:text-zinc-200">{value}</div>
    </div>
  );
}

function NewRequestDialog({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (id: string) => void;
}) {
  const [units, setUnits] = useState<UnitOption[]>([]);
  const [unitId, setUnitId] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("PLUMBING");
  const [priority, setPriority] = useState<MaintenancePriority>("MEDIUM");
  const [description, setDescription] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [suggestion, setSuggestion] = useState<TriageSuggestion | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) {
      return;
    }
    setUnitId("");
    setTitle("");
    setCategory("PLUMBING");
    setPriority("MEDIUM");
    setDescription("");
    setAssignedTo("");
    setSuggestion(null);
    setError("");
    fetch("/api/units")
      .then((response) => response.json())
      .then((data) => setUnits(Array.isArray(data) ? data : []))
      .catch(() => setUnits([]));
  }, [open]);

  async function suggest() {
    if (!title.trim()) {
      return;
    }
    const response = await fetch("/api/maintenance/triage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description: description || null, category }),
    });
    if (response.ok) {
      setSuggestion(await response.json());
    }
  }

  async function create() {
    setError("");
    if (!unitId || !title.trim()) {
      setError("Choose a unit and enter a title.");
      return;
    }
    setSaving(true);
    try {
      const response = await fetch("/api/maintenance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          unitId,
          title: title.trim(),
          category,
          priority,
          description: description.trim() || null,
          assignedTo: assignedTo.trim() || null,
        }),
      });
      const body = await response.json();
      if (!response.ok) {
        setError(typeof body.error === "string" ? body.error : "Could not create the request.");
        return;
      }
      onCreated(body.id);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>New Maintenance Request</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label>Unit</Label>
            <Select value={unitId} onValueChange={setUnitId}>
              <SelectTrigger>
                <SelectValue placeholder="Select a unit" />
              </SelectTrigger>
              <SelectContent>
                {units.map((unit) => (
                  <SelectItem key={unit.id} value={unit.id}>
                    {unit.property.name}
                    {" · Unit "}
                    {unit.unitNumber}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="maintenance-title">Title</Label>
            <Input
              id="maintenance-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Kitchen sink leaking"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(MAINTENANCE_CATEGORIES).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Select value={priority} onValueChange={(value) => setPriority(value as MaintenancePriority)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRIORITY_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="maintenance-description">Description</Label>
            <Textarea
              id="maintenance-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="What's wrong, where, since when?"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="maintenance-assignee">Assigned to (optional)</Label>
            <Input
              id="maintenance-assignee"
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              placeholder="Technician or company"
            />
          </div>
          <div className="rounded-lg border border-dashed border-zinc-200 dark:border-zinc-700 p-3">
            <Button type="button" variant="outline" size="sm" className="gap-1.5" onClick={suggest} disabled={!title.trim()}>
              <Sparkle className="w-3.5 h-3.5" weight="duotone" />
              Suggest priority
            </Button>
            {suggestion && (
              <div className="mt-3 text-sm space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-zinc-500">Suggested:</span>
                  <StatusBadge status={suggestion.suggestedPriority} />
                  {suggestion.suggestedPriority !== priority && (
                    <button
                      type="button"
                      className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                      onClick={() => setPriority(suggestion.suggestedPriority)}
                    >
                      Use this
                    </button>
                  )}
                </div>
                <p className="text-xs text-zinc-500">
                  {suggestion.reason}
                  {suggestion.signals.length > 0 && ` (${suggestion.signals.join(", ")})`}
                </p>
              </div>
            )}
          </div>
          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={create} disabled={saving}>
            {saving ? "Creating…" : "Create Request"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

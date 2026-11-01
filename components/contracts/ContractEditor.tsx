"use client";

import {
  ArrowCounterClockwise,
  ArrowLeft,
  CalendarDots,
  Check,
  CheckCircle,
  CircleNotch,
  DownloadSimple,
  FileText,
  FloppyDisk,
  IdentificationBadge,
  NotePencil,
  Plus,
  Scales,
  Trash,
  User,
  Warning,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { ContractContent, ContractKind, ContractRow } from "@/lib/contracts/content";

interface ContractEditorProps {
  leaseId: string;
  kind: ContractKind;
}

interface ContractApiResponse {
  content: ContractContent;
  edited: boolean;
  updatedAt: string | null;
  updatedBy: string | null;
  error?: string;
  issues?: string[];
}

export function ContractEditor({ leaseId, kind }: ContractEditorProps) {
  const [content, setContent] = useState<ContractContent | null>(null);
  const [initialJson, setInitialJson] = useState<string>("");
  const [edited, setEdited] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [updatedBy, setUpdatedBy] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [validationIssues, setValidationIssues] = useState<string[]>([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<"general" | "parties" | "details" | "terms" | "clauses" | "notice" | "signatures">("general");

  const loadContract = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/contracts/${leaseId}/content?kind=${kind}`);
      if (!res.ok) {
        throw new Error(`Failed to load contract (${res.status})`);
      }
      const data: ContractApiResponse = await res.json();
      setContent(data.content);
      setInitialJson(JSON.stringify(data.content));
      setEdited(data.edited);
      setUpdatedAt(data.updatedAt);
      setUpdatedBy(data.updatedBy);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error loading contract");
    } finally {
      setLoading(false);
    }
  }, [leaseId, kind]);

  useEffect(() => {
    loadContract();
  }, [loadContract]);

  const hasUnsavedChanges = useMemo(() => {
    if (!content || !initialJson) return false;
    return JSON.stringify(content) !== initialJson;
  }, [content, initialJson]);

  const handleSave = async () => {
    if (!content) return;
    setSaving(true);
    setError(null);
    setValidationIssues([]);
    setSuccessMessage(null);
    try {
      const res = await fetch(`/api/contracts/${leaseId}/content?kind=${kind}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      const data: ContractApiResponse = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save contract");
        if (data.issues) setValidationIssues(data.issues);
        return;
      }
      setContent(data.content);
      setInitialJson(JSON.stringify(data.content));
      setEdited(data.edited);
      setUpdatedAt(data.updatedAt);
      setUpdatedBy(data.updatedBy);
      setSuccessMessage("Contract saved. Future PDF downloads will print this version.");
      setTimeout(() => setSuccessMessage(null), 5000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save contract");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setResetting(true);
    setError(null);
    setValidationIssues([]);
    setSuccessMessage(null);
    try {
      const res = await fetch(`/api/contracts/${leaseId}/content?kind=${kind}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to reset contract");
      }
      const data: ContractApiResponse = await res.json();
      setContent(data.content);
      setInitialJson(JSON.stringify(data.content));
      setEdited(data.edited);
      setUpdatedAt(data.updatedAt);
      setUpdatedBy(data.updatedBy);
      setResetDialogOpen(false);
      setSuccessMessage("Custom edits discarded. Reverted to default lease terms.");
      setTimeout(() => setSuccessMessage(null), 5000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reset contract");
    } finally {
      setResetting(false);
    }
  };

  const handleDownload = async () => {
    setDownloading(true);
    setError(null);
    try {
      const endpoint = kind === "hosting" ? "monthly" : "yearly";
      const res = await fetch(`/api/contracts/${leaseId}/${endpoint}`);
      if (!res.ok) {
        throw new Error(await res.text());
      }
      const blob = await res.blob();
      const disposition = res.headers.get("Content-Disposition");
      const match = disposition?.match(/filename="?([^";]+)"?/);
      const filename = match?.[1] || `${kind}-contract.pdf`;

      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(link.href);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to download contract PDF");
    } finally {
      setDownloading(false);
    }
  };

  // Row manipulation helpers
  const updateDetailRow = (index: number, key: keyof ContractRow, val: string) => {
    if (!content) return;
    const next = [...content.details];
    next[index] = { ...next[index], [key]: val };
    setContent({ ...content, details: next });
  };

  const addDetailRow = () => {
    if (!content) return;
    setContent({ ...content, details: [...content.details, { label: "Item", value: "" }] });
  };

  const removeDetailRow = (index: number) => {
    if (!content) return;
    setContent({ ...content, details: content.details.filter((_, i) => i !== index) });
  };

  const updatePartyRow = (party: "partyA" | "partyB", index: number, key: keyof ContractRow, val: string) => {
    if (!content) return;
    const target = content[party];
    const next = [...target.rows];
    next[index] = { ...next[index], [key]: val };
    setContent({ ...content, [party]: { ...target, rows: next } });
  };

  const addPartyRow = (party: "partyA" | "partyB") => {
    if (!content) return;
    const target = content[party];
    setContent({ ...content, [party]: { ...target, rows: [...target.rows, { label: "Field", value: "" }] } });
  };

  const removePartyRow = (party: "partyA" | "partyB", index: number) => {
    if (!content) return;
    const target = content[party];
    setContent({ ...content, [party]: { ...target, rows: target.rows.filter((_, i) => i !== index) } });
  };

  const updateTermRow = (index: number, key: keyof ContractRow, val: string) => {
    if (!content) return;
    const next = [...content.term];
    next[index] = { ...next[index], [key]: val };
    setContent({ ...content, term: next });
  };

  const addTermRow = () => {
    if (!content) return;
    setContent({ ...content, term: [...content.term, { label: "Term", value: "" }] });
  };

  const removeTermRow = (index: number) => {
    if (!content) return;
    setContent({ ...content, term: content.term.filter((_, i) => i !== index) });
  };

  const updateScheduleRow = (index: number, field: "dueDate" | "rent" | "vat", value: string | number) => {
    if (!content) return;
    const next = [...content.schedule];
    const current = next[index];
    if (field === "dueDate") {
      next[index] = { ...current, dueDate: String(value) };
    } else {
      const num = Number(value) || 0;
      next[index] = { ...current, [field]: num };
    }
    setContent({ ...content, schedule: next });
  };

  const addScheduleRow = () => {
    if (!content) return;
    const today = new Date().toISOString().slice(0, 10);
    setContent({ ...content, schedule: [...content.schedule, { dueDate: today, rent: 0, vat: 0 }] });
  };

  const removeScheduleRow = (index: number) => {
    if (!content) return;
    setContent({ ...content, schedule: content.schedule.filter((_, i) => i !== index) });
  };

  const updateClauseTitle = (index: number, title: string) => {
    if (!content) return;
    const next = [...content.clauses];
    next[index] = { ...next[index], title };
    setContent({ ...content, clauses: next });
  };

  const updateClausePoint = (clauseIndex: number, pointIndex: number, text: string, important?: boolean) => {
    if (!content) return;
    const nextClauses = [...content.clauses];
    const points = [...nextClauses[clauseIndex].points];
    points[pointIndex] = {
      text,
      important: important !== undefined ? important : points[pointIndex].important,
    };
    nextClauses[clauseIndex] = { ...nextClauses[clauseIndex], points };
    setContent({ ...content, clauses: nextClauses });
  };

  const addClausePoint = (clauseIndex: number) => {
    if (!content) return;
    const nextClauses = [...content.clauses];
    nextClauses[clauseIndex] = {
      ...nextClauses[clauseIndex],
      points: [...nextClauses[clauseIndex].points, { text: "" }],
    };
    setContent({ ...content, clauses: nextClauses });
  };

  const removeClausePoint = (clauseIndex: number, pointIndex: number) => {
    if (!content) return;
    const nextClauses = [...content.clauses];
    nextClauses[clauseIndex] = {
      ...nextClauses[clauseIndex],
      points: nextClauses[clauseIndex].points.filter((_, i) => i !== pointIndex),
    };
    setContent({ ...content, clauses: nextClauses });
  };

  const addClause = () => {
    if (!content) return;
    setContent({
      ...content,
      clauses: [...content.clauses, { title: "New Clause", points: [{ text: "" }] }],
    });
  };

  const removeClause = (index: number) => {
    if (!content) return;
    setContent({ ...content, clauses: content.clauses.filter((_, i) => i !== index) });
  };

  const updateSignatureRow = (index: number, key: keyof ContractRow, val: string) => {
    if (!content) return;
    const next = [...content.signatures];
    next[index] = { ...next[index], [key]: val };
    setContent({ ...content, signatures: next });
  };

  const addSignatureRow = () => {
    if (!content) return;
    setContent({ ...content, signatures: [...content.signatures, { label: "PARTY", value: "" }] });
  };

  const removeSignatureRow = (index: number) => {
    if (!content) return;
    setContent({ ...content, signatures: content.signatures.filter((_, i) => i !== index) });
  };

  if (loading) {
    return (
      <div className="p-8 max-w-6xl mx-auto space-y-6 animate-pulse">
        <div className="h-10 bg-zinc-200 dark:bg-zinc-800 rounded-lg w-1/3" />
        <div className="h-64 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
      </div>
    );
  }

  if (error && !content) {
    return (
      <div className="p-8 max-w-4xl mx-auto">
        <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 rounded-xl p-6 text-center">
          <Warning className="w-8 h-8 text-red-600 mx-auto mb-2" />
          <h2 className="text-lg font-semibold text-red-900 dark:text-red-200">Unable to load contract</h2>
          <p className="text-sm text-red-700 dark:text-red-400 mt-1 mb-4">{error}</p>
          <Button asChild variant="outline">
            <Link href="/contracts">Return to Contracts</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (!content) return null;

  const scheduleTotals = content.schedule.reduce(
    (acc, row) => ({ rent: acc.rent + Number(row.rent || 0), vat: acc.vat + Number(row.vat || 0) }),
    { rent: 0, vat: 0 },
  );

  return (
    <div className="min-h-full pb-16">
      {/* Action Header Banner */}
      <div className="border-b border-zinc-200 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/70 backdrop-blur-md sticky top-0 z-20 px-6 py-4">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button asChild variant="outline" size="sm" className="gap-1.5 h-8">
              <Link href="/contracts">
                <ArrowLeft className="w-3.5 h-3.5" />
                Contracts
              </Link>
            </Button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                  {kind === "hosting" ? "Monthly Hosting Contract" : "Annual Tenancy Agreement"}
                </h1>
                {edited ? (
                  <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-zinc-900 dark:text-zinc-100">
                    Customized
                  </span>
                ) : (
                  <span className="rounded-full bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                    Generated from lease
                  </span>
                )}
                {hasUnsavedChanges && (
                  <span className="rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400 px-2 py-0.5 text-[11px] font-semibold border border-amber-300 dark:border-amber-800">
                    Unsaved changes
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Ref: <span className="font-mono">{content.contractRef}</span>
                {updatedAt && (
                  <span>
                    {" · "}Last saved {new Date(updatedAt).toLocaleDateString("en-AE", { day: "2-digit", month: "short", year: "numeric" })}
                    {updatedBy ? ` by ${updatedBy}` : ""}
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {edited && (
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 text-zinc-700 dark:text-zinc-300"
                onClick={() => setResetDialogOpen(true)}
                disabled={saving || resetting}
              >
                <ArrowCounterClockwise className="w-3.5 h-3.5" />
                Revert to default
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={handleDownload}
              disabled={downloading}
            >
              {downloading ? <CircleNotch className="w-3.5 h-3.5 animate-spin" /> : <DownloadSimple className="w-3.5 h-3.5" />}
              Download PDF
            </Button>
            <Button
              size="sm"
              className="gap-1.5 bg-brand-500 hover:bg-brand-600 text-white"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? <CircleNotch className="w-3.5 h-3.5 animate-spin" /> : <FloppyDisk className="w-3.5 h-3.5" />}
              Save changes
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-6 space-y-6">
        {/* Success Alert */}
        {successMessage && (
          <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40 rounded-xl p-4 flex items-center gap-2.5 text-sm text-emerald-800 dark:text-emerald-300">
            <CheckCircle className="w-4 h-4 flex-shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 rounded-xl p-4 text-sm text-red-800 dark:text-red-300 space-y-1">
            <div className="flex items-center gap-2 font-medium">
              <Warning className="w-4 h-4 flex-shrink-0 text-red-600 dark:text-red-400" />
              <span>{error}</span>
            </div>
            {validationIssues.length > 0 && (
              <ul className="list-disc pl-6 text-xs text-red-700 dark:text-red-400 space-y-0.5">
                {validationIssues.map((issue, idx) => (
                  <li key={idx}>{issue}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Tabs Navigation */}
        <div className="flex border-b border-zinc-200 dark:border-zinc-800 gap-1 overflow-x-auto pb-px">
          {[
            { id: "general", label: "General", icon: FileText },
            { id: "parties", label: "Parties", icon: User },
            { id: "details", label: kind === "hosting" ? "Stay Details" : "Premises", icon: IdentificationBadge },
            ...(kind === "tenancy" ? [{ id: "terms", label: "Term & Schedule", icon: CalendarDots }] : []),
            { id: "clauses", label: "Clauses", icon: Scales },
            ...(kind === "hosting" ? [{ id: "notice", label: "Notice Box", icon: Warning }] : []),
            { id: "signatures", label: "Signatures", icon: NotePencil },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  isActive
                    ? "border-brand-500 text-brand-600 dark:text-brand-400"
                    : "border-transparent text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab 1: General Info */}
        {activeTab === "general" && (
          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 space-y-5">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <FileText className="w-4 h-4 text-brand-600" />
              Contract Header & Document Info
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1 block">Contract Title</label>
                <Input
                  value={content.title}
                  onChange={(e) => setContent({ ...content, title: e.target.value })}
                  placeholder="e.g. TENANCY CONTRACT"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1 block">Subtitle</label>
                <Input
                  value={content.subtitle}
                  onChange={(e) => setContent({ ...content, subtitle: e.target.value })}
                  placeholder="e.g. Residential lease agreement"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1 block">Contract Number / Reference</label>
                <Input
                  value={content.contractRef}
                  onChange={(e) => setContent({ ...content, contractRef: e.target.value })}
                  placeholder="e.g. CTR-ABC12345"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1 block">Contract Date (YYYY-MM-DD)</label>
                <Input
                  type="date"
                  value={content.contractDate}
                  onChange={(e) => setContent({ ...content, contractDate: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1 block">
                Introductory Paragraph (Optional)
              </label>
              <Textarea
                rows={3}
                value={content.intro}
                onChange={(e) => setContent({ ...content, intro: e.target.value })}
                placeholder="Opening preamble before terms..."
              />
            </div>
          </div>
        )}

        {/* Tab 2: Parties */}
        {activeTab === "parties" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Party A */}
            <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Party A (Landlord / Host)</h2>
                  <p className="text-xs text-zinc-500">First party to the contract</p>
                </div>
                <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={() => addPartyRow("partyA")}>
                  <Plus className="w-3 h-3" />
                  Add field
                </Button>
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1 block">Section Heading</label>
                <Input
                  value={content.partyA.heading}
                  onChange={(e) => setContent({ ...content, partyA: { ...content.partyA, heading: e.target.value } })}
                  placeholder="e.g. LANDLORD / LESSOR"
                />
              </div>
              <div className="space-y-2.5">
                {content.partyA.rows.map((row, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <Input
                      className="w-1/3 text-xs"
                      value={row.label}
                      onChange={(e) => updatePartyRow("partyA", idx, "label", e.target.value)}
                      placeholder="Label"
                    />
                    <Input
                      className="flex-1 text-xs"
                      value={row.value}
                      onChange={(e) => updatePartyRow("partyA", idx, "value", e.target.value)}
                      placeholder="Value"
                    />
                    <button
                      type="button"
                      onClick={() => removePartyRow("partyA", idx)}
                      className="text-zinc-400 hover:text-red-600 p-1 rounded"
                      title="Remove field"
                    >
                      <Trash className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Party B */}
            <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Party B (Tenant / Guest)</h2>
                  <p className="text-xs text-zinc-500">Second party to the contract</p>
                </div>
                <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={() => addPartyRow("partyB")}>
                  <Plus className="w-3 h-3" />
                  Add field
                </Button>
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1 block">Section Heading</label>
                <Input
                  value={content.partyB.heading}
                  onChange={(e) => setContent({ ...content, partyB: { ...content.partyB, heading: e.target.value } })}
                  placeholder="e.g. TENANT / LESSEE"
                />
              </div>
              <div className="space-y-2.5">
                {content.partyB.rows.map((row, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <Input
                      className="w-1/3 text-xs"
                      value={row.label}
                      onChange={(e) => updatePartyRow("partyB", idx, "label", e.target.value)}
                      placeholder="Label"
                    />
                    <Input
                      className="flex-1 text-xs"
                      value={row.value}
                      onChange={(e) => updatePartyRow("partyB", idx, "value", e.target.value)}
                      placeholder="Value"
                    />
                    <button
                      type="button"
                      onClick={() => removePartyRow("partyB", idx)}
                      className="text-zinc-400 hover:text-red-600 p-1 rounded"
                      title="Remove field"
                    >
                      <Trash className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Premises / Details */}
        {activeTab === "details" && (
          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {kind === "hosting" ? "Stay & Unit Details" : "Premises Details"}
                </h2>
                <p className="text-xs text-zinc-500">
                  {kind === "hosting"
                    ? "Top information table (period, apartment, etc.)"
                    : "Premises grid (property, unit number, floor, size, address)"}
                </p>
              </div>
              <Button size="sm" variant="outline" className="h-8 text-xs gap-1.5" onClick={addDetailRow}>
                <Plus className="w-3.5 h-3.5" />
                Add Row
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {content.details.map((row, idx) => (
                <div key={idx} className="flex items-center gap-2 p-2 rounded-lg bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800">
                  <Input
                    className="w-1/3 text-xs"
                    value={row.label}
                    onChange={(e) => updateDetailRow(idx, "label", e.target.value)}
                    placeholder="Label"
                  />
                  <Input
                    className="flex-1 text-xs"
                    value={row.value}
                    onChange={(e) => updateDetailRow(idx, "value", e.target.value)}
                    placeholder="Value"
                  />
                  <button
                    type="button"
                    onClick={() => removeDetailRow(idx)}
                    className="text-zinc-400 hover:text-red-600 p-1"
                    title="Remove item"
                  >
                    <Trash className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: Term & Schedule (Tenancy) */}
        {activeTab === "terms" && kind === "tenancy" && (
          <div className="space-y-6">
            {/* Term Highlights */}
            <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Term & Rent Overview</h2>
                  <p className="text-xs text-zinc-500">Featured summary boxes (the final box is highlighted with brand accent)</p>
                </div>
                <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={addTermRow}>
                  <Plus className="w-3 h-3" />
                  Add box
                </Button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {content.term.map((row, idx) => (
                  <div key={idx} className="p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/40 space-y-2">
                    <div className="flex items-center justify-between">
                      <Input
                        className="text-xs font-semibold h-7"
                        value={row.label}
                        onChange={(e) => updateTermRow(idx, "label", e.target.value)}
                        placeholder="Label"
                      />
                      <button
                        type="button"
                        onClick={() => removeTermRow(idx)}
                        className="text-zinc-400 hover:text-red-600 ml-1"
                      >
                        <Trash className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <Input
                      className="text-sm font-bold"
                      value={row.value}
                      onChange={(e) => updateTermRow(idx, "value", e.target.value)}
                      placeholder="Value (e.g. AED 120,000)"
                    />
                  </div>
                ))}
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1 block">
                  Rent Note (Amount in words and payment terms)
                </label>
                <Textarea
                  rows={2}
                  value={content.rentNote}
                  onChange={(e) => setContent({ ...content, rentNote: e.target.value })}
                  placeholder="e.g. (One Hundred Twenty Thousand Dirhams)..."
                />
              </div>
            </div>

            {/* Payment Schedule Table */}
            <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Payment Schedule</h2>
                  <p className="text-xs text-zinc-500">Breakdown of planned installment bills</p>
                </div>
                <Button size="sm" variant="outline" className="h-8 text-xs gap-1.5" onClick={addScheduleRow}>
                  <Plus className="w-3.5 h-3.5" />
                  Add Installment
                </Button>
              </div>

              <div className="border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-semibold border-b border-zinc-200 dark:border-zinc-700">
                    <tr>
                      <th className="py-2 px-3 w-10 text-center">#</th>
                      <th className="py-2 px-3 w-40">Due Date</th>
                      <th className="py-2 px-3">Rent (AED)</th>
                      <th className="py-2 px-3">VAT (AED)</th>
                      <th className="py-2 px-3 text-right">Total (AED)</th>
                      <th className="py-2 px-3 w-10"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                    {content.schedule.map((row, idx) => (
                      <tr key={idx} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30">
                        <td className="py-2 px-3 text-center text-zinc-400 font-mono">{idx + 1}</td>
                        <td className="py-2 px-3">
                          <Input
                            type="date"
                            className="h-8 text-xs font-mono"
                            value={row.dueDate}
                            onChange={(e) => updateScheduleRow(idx, "dueDate", e.target.value)}
                          />
                        </td>
                        <td className="py-2 px-3">
                          <Input
                            type="number"
                            step="any"
                            className="h-8 text-xs"
                            value={row.rent}
                            onChange={(e) => updateScheduleRow(idx, "rent", e.target.value)}
                          />
                        </td>
                        <td className="py-2 px-3">
                          <Input
                            type="number"
                            step="any"
                            className="h-8 text-xs"
                            value={row.vat}
                            onChange={(e) => updateScheduleRow(idx, "vat", e.target.value)}
                          />
                        </td>
                        <td className="py-2 px-3 text-right font-medium text-zinc-800 dark:text-zinc-200">
                          {(Number(row.rent || 0) + Number(row.vat || 0)).toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                        <td className="py-2 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => removeScheduleRow(idx)}
                            className="text-zinc-400 hover:text-red-600"
                          >
                            <Trash className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-zinc-50 dark:bg-zinc-800/60 font-semibold text-zinc-900 dark:text-zinc-100 border-t border-zinc-200 dark:border-zinc-700">
                    <tr>
                      <td colSpan={2} className="py-2.5 px-3 text-right">Totals:</td>
                      <td className="py-2.5 px-3">AED {scheduleTotals.rent.toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                      <td className="py-2.5 px-3">AED {scheduleTotals.vat.toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                      <td className="py-2.5 px-3 text-right text-brand-600 dark:text-brand-400">
                        AED {(scheduleTotals.rent + scheduleTotals.vat).toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: Clauses */}
        {activeTab === "clauses" && (
          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Terms & Conditions (Clauses)</h2>
                <p className="text-xs text-zinc-500">Numbered clauses and bullet points printed in the contract</p>
              </div>
              <Button size="sm" variant="outline" className="h-8 text-xs gap-1.5" onClick={addClause}>
                <Plus className="w-3.5 h-3.5" />
                Add Clause
              </Button>
            </div>

            <div className="space-y-4">
              {content.clauses.map((clause, cIdx) => (
                <div key={cIdx} className="border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 bg-zinc-50/50 dark:bg-zinc-800/30 space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-brand-soft text-zinc-900 dark:text-zinc-100 text-xs font-bold flex items-center justify-center flex-shrink-0">
                      {cIdx + 1}
                    </span>
                    <Input
                      className="font-semibold text-sm flex-1"
                      value={clause.title}
                      onChange={(e) => updateClauseTitle(cIdx, e.target.value)}
                      placeholder="Clause Title (e.g. Use of Premises)"
                    />
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 gap-1"
                      onClick={() => removeClause(cIdx)}
                    >
                      <Trash className="w-3.5 h-3.5" />
                      Delete
                    </Button>
                  </div>

                  <div className="pl-9 space-y-2">
                    {clause.points.map((pt, pIdx) => (
                      <div key={pIdx} className="space-y-1.5">
                        <div className="flex items-start gap-2">
                          <Textarea
                            rows={2}
                            className="text-xs flex-1"
                            value={pt.text}
                            onChange={(e) => updateClausePoint(cIdx, pIdx, e.target.value)}
                            placeholder="Clause text..."
                          />
                          <button
                            type="button"
                            onClick={() => removeClausePoint(cIdx, pIdx)}
                            className="text-zinc-400 hover:text-red-600 p-1.5 mt-1"
                            title="Remove bullet point"
                          >
                            <Trash className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <label className="flex items-center gap-1.5 text-xs text-zinc-500 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(pt.important)}
                            onChange={(e) => updateClausePoint(cIdx, pIdx, pt.text, e.target.checked)}
                            className="rounded border-zinc-300 text-red-600 focus:ring-red-500"
                          />
                          <span className={pt.important ? "text-red-600 font-medium" : ""}>
                            Highlight in red (Warning)
                          </span>
                        </label>
                      </div>
                    ))}
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs gap-1 mt-1"
                      onClick={() => addClausePoint(cIdx)}
                    >
                      <Plus className="w-3 h-3" />
                      Add bullet point
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 6: Notice Box (Hosting) */}
        {activeTab === "notice" && kind === "hosting" && (
          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                  <Warning className="w-4 h-4 text-red-600" />
                  Important Notice Box
                </h2>
                <p className="text-xs text-zinc-500">Prominent red-bordered warning box following the terms</p>
              </div>
              <Button
                size="sm"
                variant="outline"
                className="h-8 text-xs gap-1.5"
                onClick={() => setContent({ ...content, notice: { ...content.notice, points: [...content.notice.points, ""] } })}
              >
                <Plus className="w-3.5 h-3.5" />
                Add Notice Point
              </Button>
            </div>

            <div>
              <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1 block">Notice Heading</label>
              <Input
                value={content.notice.heading}
                onChange={(e) => setContent({ ...content, notice: { ...content.notice, heading: e.target.value } })}
                placeholder="e.g. IMPORTANT NOTICE"
              />
            </div>

            <div className="space-y-2">
              {content.notice.points.map((pointText, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <Input
                    className="text-xs flex-1"
                    value={pointText}
                    onChange={(e) => {
                      const next = [...content.notice.points];
                      next[idx] = e.target.value;
                      setContent({ ...content, notice: { ...content.notice, points: next } });
                    }}
                    placeholder="Notice warning point..."
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const next = content.notice.points.filter((_, i) => i !== idx);
                      setContent({ ...content, notice: { ...content.notice, points: next } });
                    }}
                    className="text-zinc-400 hover:text-red-600 p-1"
                  >
                    <Trash className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 7: Signatures */}
        {activeTab === "signatures" && (
          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                  <NotePencil className="w-4 h-4 text-brand-600" />
                  Signature Blocks
                </h2>
                <p className="text-xs text-zinc-500">Signoff boxes at the bottom of the contract</p>
              </div>
              <Button size="sm" variant="outline" className="h-8 text-xs gap-1.5" onClick={addSignatureRow}>
                <Plus className="w-3.5 h-3.5" />
                Add Signature Box
              </Button>
            </div>

            <div>
              <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1 block">Signature Note / Statement</label>
              <Textarea
                rows={2}
                value={content.signatureNote}
                onChange={(e) => setContent({ ...content, signatureNote: e.target.value })}
                placeholder="The parties have read and understood this contract..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {content.signatures.map((sig, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/30 space-y-3">
                  <div className="flex items-center justify-between">
                    <Input
                      className="font-bold text-xs"
                      value={sig.label}
                      onChange={(e) => updateSignatureRow(idx, "label", e.target.value)}
                      placeholder="Role (e.g. LANDLORD)"
                    />
                    <button
                      type="button"
                      onClick={() => removeSignatureRow(idx)}
                      className="text-zinc-400 hover:text-red-600 ml-1"
                    >
                      <Trash className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div>
                    <label className="text-[11px] text-zinc-500 block mb-1">Printed Name</label>
                    <Input
                      className="text-xs"
                      value={sig.value}
                      onChange={(e) => updateSignatureRow(idx, "value", e.target.value)}
                      placeholder="Leave blank for manual entry"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Dialog for Resetting to Default */}
      <Dialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Revert to Lease Defaults?</DialogTitle>
            <DialogDescription>
              This will discard all hand-made customizations and delete the saved contract record. Future PDFs will be generated dynamically from current lease and company settings.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setResetDialogOpen(false)} disabled={resetting}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              className="gap-1.5"
              onClick={handleReset}
              disabled={resetting}
            >
              {resetting ? <CircleNotch className="w-3.5 h-3.5 animate-spin" /> : <ArrowCounterClockwise className="w-3.5 h-3.5" />}
              Revert to default
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

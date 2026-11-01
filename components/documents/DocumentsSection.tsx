// Reconstructed from the production build (module 751227).
import {
  ArrowSquareOut,
  CheckSquare,
  File,
  FileText,
  Image,
  Paperclip,
  Plus,
  Receipt,
  Trash,
  UploadSimple,
} from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatDate } from "@/lib/utils";
const Z = {
  LEASE: "Lease",
  RECEIPT: "Receipt",
  PHOTO: "Photo",
  INSPECTION: "Inspection",
  CONTRACT: "Contract",
  OTHER: "Other",
};
function A({ type }) {
  const t = "w-4 h-4";
  switch (type) {
    case "LEASE":
    case "CONTRACT":
      return <FileText className={t} />;
    case "RECEIPT":
      return <Receipt className={t} />;
    case "PHOTO":
      return <Image className={t} aria-hidden="true" />;
    case "INSPECTION":
      return <CheckSquare className={t} />;
    default:
      return <File className={t} />;
  }
}
function M({ onSubmit, onCancel, saving }) {
  const [n, i] = useState("");
  const [s, c] = useState("");
  const [d, m] = useState(null);
  const [o, u] = useState(false);
  const [CP, h] = useState("");
  const x = async (a) => {
    a.preventDefault();
    if (!n.trim()) {
      return void h("Name is required.");
    }
    if (!s) {
      return void h("Type is required.");
    }
    if (!d) {
      return void h("Please select a file to upload.");
    }
    h("");
    u(true);
    try {
      const a = new FormData();
      a.append("file", d);
      const t = await fetch("/api/upload", { method: "POST", body: a });
      if (!t.ok) {
        const e = await t.json();
        h(e.error ?? "Upload failed. Please try again.");
        return;
      }
      const { url } = await t.json();
      await onSubmit({ name: n.trim(), url: url, type: s, size: d.size });
    } catch {
      h("Upload failed. Please check your connection and try again.");
    } finally {
      u(false);
    }
  };
  const H = saving || o;
  return (
    <form onSubmit={x} className="border rounded-lg p-4 bg-zinc-50 dark:bg-zinc-800 space-y-4">
      <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Upload Document</p>
      {CP && (
        <p className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded px-3 py-2">
          {CP}
        </p>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="doc-name" className="text-xs">
            {"Name "}
            <span className="text-red-500">*</span>
          </Label>
          <Input
            id="doc-name"
            value={n}
            onChange={(e) => i(e.target.value)}
            placeholder="e.g. Tenancy Contract 2025"
            className="text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="doc-type" className="text-xs">
            {"Type "}
            <span className="text-red-500">*</span>
          </Label>
          <Select value={s} onValueChange={(e) => c(e)}>
            <SelectTrigger id="doc-type" className="text-sm">
              <SelectValue placeholder="Select type…" />
            </SelectTrigger>
            <SelectContent>
              {Object.keys(Z).map((e) => (
                <SelectItem key={e} value={e}>
                  {Z[e]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="doc-file" className="text-xs">
          {"File "}
          <span className="text-red-500">*</span>
        </Label>
        <label
          htmlFor="doc-file"
          className={`flex flex-col items-center justify-center gap-2 border-2 border-dashed rounded-lg p-6 cursor-pointer transition-colors ${d ? "border-emerald-400 dark:border-emerald-600 bg-emerald-50 dark:bg-emerald-950/20" : "border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-brand-400 hover:bg-brand-50 dark:hover:bg-brand-950/20"}`}
        >
          <UploadSimple
            className={`w-6 h-6 ${d ? "text-emerald-500 dark:text-emerald-400" : "text-zinc-400"}`}
          />
          {d ? (
            <div className="text-center">
              <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400 truncate max-w-xs">
                {d.name}
              </p>
              <p className="text-xs text-emerald-600 dark:text-emerald-400">
                {(d.size / 1024).toFixed(0)}
                {" KB — click to change"}
              </p>
            </div>
          ) : (
            <div className="text-center">
              <p className="text-sm text-zinc-600 dark:text-zinc-400">Click to select a file</p>
              <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
                PDF, Word, images — max 10 MB
              </p>
            </div>
          )}
          <input
            id="doc-file"
            type="file"
            className="hidden"
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp,.gif,.txt"
            onChange={(e) => {
              const a = e.target.files?.[0] ?? null;
              m(a);
              if (a && !n.trim()) {
                i(a.name.replace(/\.[^.]+$/, ""));
              }
            }}
            disabled={H}
          />
        </label>
      </div>
      <div className="flex gap-2 justify-end">
        <Button type="button" variant="outline" size="sm" onClick={onCancel} disabled={H}>
          Cancel
        </Button>
        <Button type="submit" size="sm" disabled={H}>
          {o ? "Uploading…" : saving ? "Saving…" : "Upload Document"}
        </Button>
      </div>
    </form>
  );
}
/** Lists, uploads and deletes the documents attached to one record (pass exactly one id). */
export function DocumentsSection({
  tenantId,
  leaseId,
  propertyId,
  paymentId,
  maintenanceId,
}: {
  tenantId?: string;
  leaseId?: string;
  propertyId?: string;
  paymentId?: string;
  maintenanceId?: string;
}) {
  const [m, o] = useState([]);
  const [u, CP] = useState(true);
  const [g, E] = useState(false);
  const [V, v] = useState(false);
  const [L, y] = useState({ open: false, message: "", onConfirm: () => {} });
  const N = async () => {
    CP(true);
    try {
      let a;
      const t = await fetch(
        `/api/documents?${((a = new URLSearchParams()), tenantId && a.set("tenantId", tenantId), leaseId && a.set("leaseId", leaseId), propertyId && a.set("propertyId", propertyId), paymentId && a.set("paymentId", paymentId), maintenanceId && a.set("maintenanceId", maintenanceId), a.toString())}`,
      );
      if (t.ok) {
        const e = await t.json();
        o(e);
      }
    } finally {
      CP(false);
    }
  };
  useEffect(() => {
    !(async function () {
      CP(true);
      try {
        const a = new URLSearchParams();
        if (tenantId) {
          a.set("tenantId", tenantId);
        }
        if (leaseId) {
          a.set("leaseId", leaseId);
        }
        if (propertyId) {
          a.set("propertyId", propertyId);
        }
        if (paymentId) {
          a.set("paymentId", paymentId);
        }
        if (maintenanceId) {
          a.set("maintenanceId", maintenanceId);
        }
        const t = await fetch(`/api/documents?${a.toString()}`);
        if (t.ok) {
          const e = await t.json();
          o(e);
        }
      } finally {
        CP(false);
      }
    })();
  }, [tenantId, leaseId, propertyId, paymentId, maintenanceId]);
  const w = async (a) => {
    v(true);
    try {
      if (
        (
          await fetch("/api/documents", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...a,
              tenantId: tenantId ?? null,
              leaseId: leaseId ?? null,
              propertyId: propertyId ?? null,
              paymentId: paymentId ?? null,
              maintenanceId: maintenanceId ?? null,
            }),
          })
        ).ok
      ) {
        E(false);
        await N();
      }
    } finally {
      v(false);
    }
  };
  const j = async (e) => {
    y({
      open: true,
      message: "Delete this document?",
      onConfirm: async () => {
        await fetch(`/api/documents/${e}`, { method: "DELETE" });
        o((a) => a.filter((a) => a.id !== e));
      },
    });
  };
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base flex items-center gap-2">
          <Paperclip className="w-4 h-4" />
          {" Documents"}
        </CardTitle>
        {!g && (
          <Button size="sm" variant="outline" onClick={() => E(true)}>
            <Plus className="w-4 h-4" />
            Add Document
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        {g && <M onSubmit={w} onCancel={() => E(false)} saving={V} />}
        {u ? (
          <div className="space-y-2 animate-pulse">
            {[1, 2].map((e) => (
              <div key={e} className="h-12 bg-zinc-100 dark:bg-zinc-800 rounded-lg" />
            ))}
          </div>
        ) : m.length === 0 ? (
          <div className="text-center py-8 text-sm text-muted-foreground">
            <Paperclip className="w-8 h-8 text-zinc-200 dark:text-zinc-700 mx-auto mb-2" />
            No documents attached
          </div>
        ) : (
          <div className="space-y-2">
            {m.map((e) => (
              <div
                key={e.id}
                className="flex items-center gap-3 p-3 rounded-lg border dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-500 dark:text-zinc-400 flex-shrink-0">
                  <A type={e.type} />
                </div>
                <div className="flex-1 min-w-0">
                  <a
                    href={e.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1 truncate"
                  >
                    {e.name}
                    <ArrowSquareOut className="w-3 h-3 flex-shrink-0" />
                  </a>
                  <p className="text-xs text-muted-foreground">{formatDate(e.createdAt)}</p>
                </div>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${(function (
                    e,
                  ) {
                    switch (e) {
                      case "LEASE":
                        return "bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300";
                      case "RECEIPT":
                        return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300";
                      case "PHOTO":
                        return "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300";
                      case "INSPECTION":
                        return "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300";
                      case "CONTRACT":
                        return "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300";
                      default:
                        return "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400";
                    }
                  })(e.type)}`}
                >
                  {Z[e.type]}
                </span>
                <button
                  onClick={() => j(e.id)}
                  className="text-zinc-400 dark:text-zinc-500 hover:text-red-500 dark:hover:text-red-400 transition-colors flex-shrink-0 p-1"
                  aria-label="Delete document"
                >
                  <Trash className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
        <ConfirmDialog
          open={L.open}
          description={L.message}
          onConfirm={() => {
            y((e) => ({ ...e, open: false }));
            L.onConfirm();
          }}
          onCancel={() => y((e) => ({ ...e, open: false }))}
        />
      </CardContent>
    </Card>
  );
}

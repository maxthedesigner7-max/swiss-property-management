"use client";
// Reconstructed from the production build (module 71730).
import { ArrowLeft, CircleNotch, PaperPlaneTilt } from "@phosphor-icons/react";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
export function ThreadView({ threadId }) {
  const [o, m] = useState(null);
  const [u, h] = useState(true);
  const [CP, x] = useState("");
  const [f, g] = useState(false);
  useEffect(() => {
    fetch(`/api/messages/${threadId}`)
      .then((e) => (e.ok ? e.json() : null))
      .then((e) => {
        m(e);
        h(false);
      })
      .catch(() => h(false));
  }, [threadId]);
  const b = async () => {
    if (!CP.trim()) {
      return;
    }
    g(true);
    const t = await fetch(`/api/messages/${threadId}/reply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: CP }),
    });
    if (t.ok) {
      const e = await t.json();
      m((t) => (t ? { ...t, messages: [...t.messages, e] } : null));
      x("");
    }
    g(false);
  };
  return u ? (
    <div className="flex items-center justify-center h-64">
      <CircleNotch className="w-6 h-6 animate-spin text-zinc-400" />
    </div>
  ) : o ? (
    <div className="flex-1 flex flex-col p-6 max-w-3xl">
      <div className="mb-4">
        <Link
          href="/messages"
          className="flex items-center gap-1 text-sm text-brand-600 dark:text-brand-400 hover:underline mb-3"
        >
          <ArrowLeft className="w-4 h-4" />
          {" Back to messages"}
        </Link>
        <h2 className="font-semibold text-lg text-zinc-900 dark:text-zinc-100">{o.subject}</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          {o.tenant.firstName} {o.tenant.lastName}
        </p>
      </div>
      <div className="flex-1 space-y-4 mb-6 max-h-[60vh] overflow-y-auto pr-2">
        {o.messages.map((e) => (
          <div
            key={e.id}
            className={`flex ${e.senderType === "ADMIN" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[70%] rounded-2xl px-4 py-3 ${e.senderType === "ADMIN" ? "bg-brand-500 text-zinc-950 rounded-br-sm" : "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-bl-sm"}`}
            >
              <p className="text-sm">{e.body}</p>
              <p
                className={`text-xs mt-1 ${e.senderType === "ADMIN" ? "text-zinc-900/75" : "text-zinc-400 dark:text-zinc-500"}`}
              >
                {formatDistanceToNow(new Date(e.createdAt), { addSuffix: true })}
              </p>
            </div>
          </div>
        ))}
      </div>
      <div className="flex gap-3">
        <Textarea
          rows={3}
          placeholder="Type your reply…"
          value={CP}
          onChange={(e) => x(e.target.value)}
          className="flex-1"
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
              b();
            }
          }}
        />
        <Button aria-label="Send reply" onClick={b} disabled={f || !CP.trim()} className="self-end">
          {f ? (
            <CircleNotch className="w-4 h-4 animate-spin" />
          ) : (
            <PaperPlaneTilt className="w-4 h-4" />
          )}
        </Button>
      </div>
      <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">Ctrl+Enter to send</p>
    </div>
  ) : (
    <div className="flex-1 p-6">
      <Link href="/messages" className="mb-4 flex items-center gap-1 text-sm font-semibold text-brand-ink hover:underline">
        <ArrowLeft className="h-4 w-4" />
        {" Back to messages"}
      </Link>
      <div className="dash-card max-w-lg p-6">
        <h2 className="font-display text-lg font-bold text-zinc-950 dark:text-zinc-50">Conversation not found</h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">It may have been deleted, or the link is out of date.</p>
      </div>
    </div>
  );
}

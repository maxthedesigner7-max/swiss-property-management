"use client";
// Reconstructed from the production build (module 453303).
import {
  Buildings,
  CircleNotch,
  CreditCard,
  FileText,
  MagnifyingGlass,
  Users,
  Wrench,
} from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
function CU({ icon: Icon, primary, secondary, onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors text-left group"
    >
      <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center shrink-0 group-hover:bg-blue-50 dark:group-hover:bg-blue-950/40 transition-colors">
        <Icon className="w-4 h-4 text-zinc-500 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">{primary}</p>
        {secondary && (
          <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">{secondary}</p>
        )}
      </div>
    </button>
  );
}
function CM({ label, children }) {
  return (
    <div>
      <div className="px-4 py-1.5 bg-zinc-50 dark:bg-zinc-800/60 border-y border-zinc-100 dark:border-zinc-800">
        <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
          {label}
        </span>
      </div>
      {children}
    </div>
  );
}
function CH({ onClose }) {
  const CCP = useRouter();
  const x = useRef(null);
  const [f, g] = useState("");
  const [b, v] = useState(null);
  const [k, A] = useState(false);
  const w = (function (e) {
    const [t, r] = useState(e);
    useEffect(() => {
      const t = setTimeout(() => r(e), 300);
      return () => clearTimeout(t);
    }, [e, 300]);
    return t;
  })(f);
  useEffect(() => {
    x.current?.focus();
  }, []);
  useEffect(() => {
    function t(t) {
      if (t.key === "Escape") {
        onClose();
      }
    }
    document.addEventListener("keydown", t);
    return () => document.removeEventListener("keydown", t);
  }, [onClose]);
  useEffect(() => {
    const e = w.trim();
    if (e.length < 2) {
      return void v(null);
    }
    let t = false;
    A(true);
    (async function () {
      try {
        const a = await fetch(`/api/search?q=${encodeURIComponent(e)}`);
        const r = a.ok ? await a.json() : null;
        if (!t) {
          v(r);
          A(false);
        }
      } catch {
        if (!t) {
          A(false);
        }
      }
    })();
    return () => {
      t = true;
    };
  }, [w]);
  const Z = useCallback(
    (t) => {
      CCP.push(t);
      onClose();
    },
    [CCP, onClose],
  );
  const j =
    b &&
    (b.tenants.length > 0 ||
      b.properties.length > 0 ||
      b.leases.length > 0 ||
      b.payments.length > 0 ||
      b.maintenance.length > 0);
  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4"
      style={{ backgroundColor: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)" }}
      onClick={(t) => {
        if (t.target === t.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-xl bg-white dark:bg-zinc-900 rounded-xl shadow-2xl flex flex-col overflow-hidden max-h-[500px]">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
          <MagnifyingGlass className="w-5 h-5 text-zinc-400 shrink-0" />
          <input
            ref={x}
            value={f}
            onChange={(e) => g(e.target.value)}
            placeholder="Search tenants, properties, leases\u2026"
            className="flex-1 text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 outline-none bg-transparent"
          />
          {k && <CircleNotch className="w-4 h-4 text-zinc-400 animate-spin shrink-0" />}
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-400 dark:text-zinc-500 font-mono">
            ESC
          </kbd>
        </div>
        <div className="flex-1 overflow-y-auto">
          {!k && w.trim().length < 2 && f.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-2 py-10 text-zinc-400 dark:text-zinc-500">
              <MagnifyingGlass className="w-8 h-8" />
              <p className="text-sm">Start typing to search…</p>
            </div>
          )}
          {!k && w.trim().length >= 2 && b && !j && (
            <div className="flex flex-col items-center justify-center gap-2 py-10 text-zinc-400 dark:text-zinc-500">
              <MagnifyingGlass className="w-8 h-8" />
              <p className="text-sm">No results for “{w}”</p>
            </div>
          )}
          {b && j && (
            <div>
              {b.tenants.length > 0 && (
                <CM label="Tenants">
                  {b.tenants.map((e) => (
                    <CU
                      key={e.id}
                      icon={Users}
                      primary={`${e.firstName} ${e.lastName}`}
                      secondary={e.email ?? e.phone ?? undefined}
                      onClick={() => Z(`/tenants/${e.id}`)}
                    />
                  ))}
                </CM>
              )}
              {b.properties.length > 0 && (
                <CM label="Properties">
                  {b.properties.map((e) => (
                    <CU
                      key={e.id}
                      icon={Buildings}
                      primary={e.name}
                      secondary={`${e.street}, ${e.city}`}
                      onClick={() => Z(`/properties/${e.id}`)}
                    />
                  ))}
                </CM>
              )}
              {b.leases.length > 0 && (
                <CM label="Leases">
                  {b.leases.map((e) => (
                    <CU
                      key={e.id}
                      icon={FileText}
                      primary={`${e.tenant.firstName} ${e.tenant.lastName}`}
                      secondary={`Unit ${e.unit.unitNumber} \xb7 ${e.unit.property.name}`}
                      onClick={() => Z(`/leases/${e.id}`)}
                    />
                  ))}
                </CM>
              )}
              {b.payments.length > 0 && (
                <CM label="Payments">
                  {b.payments.map((e) => (
                    <CU
                      key={e.id}
                      icon={CreditCard}
                      primary={`${e.lease.tenant.firstName} ${e.lease.tenant.lastName}`}
                      secondary={`Unit ${e.lease.unit.unitNumber} \xb7 ${e.lease.unit.property.name}`}
                      onClick={() => Z(`/payments/${e.id}`)}
                    />
                  ))}
                </CM>
              )}
              {b.maintenance.length > 0 && (
                <CM label="Maintenance">
                  {b.maintenance.map((e) => (
                    <CU
                      key={e.id}
                      icon={Wrench}
                      primary={e.title}
                      secondary={`Unit ${e.unit.unitNumber} \xb7 ${e.unit.property.name}`}
                      onClick={() => Z(`/maintenance/${e.id}`)}
                    />
                  ))}
                </CM>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
const CP = createContext({ open: false, openSearch: () => {}, closeSearch: () => {} });
export function SearchProvider({ children }) {
  const [r, n] = useState(false);
  const l = useCallback(() => n(true), []);
  const i = useCallback(() => n(false), []);
  return (
    <CP.Provider value={{ open: r, openSearch: l, closeSearch: i }}>
      {children}
      {r && <CH onClose={i} />}
    </CP.Provider>
  );
}
export function useSearch() {
  return useContext(CP);
}

"use client";
// Reconstructed from the production build (module 602302).
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { formatCurrency } from "@/lib/utils";
function i(e, t) {
  return (
    e.getFullYear() === t.getFullYear() &&
    e.getMonth() === t.getMonth() &&
    e.getDate() === t.getDate()
  );
}
function c(e, t, a) {
  return e.getFullYear() === t && e.getMonth() === a;
}
const d = [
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
const o = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
function CM({ event, onClick }) {
  return (
    <button
      onClick={onClick}
      title={event.label}
      className={`w-full text-left text-xs px-1.5 py-0.5 rounded-full truncate leading-tight transition-colors cursor-pointer ${{ payment: "bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900/40 dark:text-red-300 dark:hover:bg-red-900/60", lease: "bg-orange-100 text-orange-700 hover:bg-orange-200 dark:bg-orange-900/40 dark:text-orange-300 dark:hover:bg-orange-900/60" }[event.type]}`}
    >
      {event.label}
    </button>
  );
}
export function CalendarView() {
  const e = useRouter();
  const u = new Date();
  const [h, x] = useState(u.getFullYear());
  const [p, g] = useState(u.getMonth());
  const [f, b] = useState([]);
  const [k, j] = useState(true);
  useEffect(() => {
    let e = false;
    j(true);
    (async function () {
      try {
        const [t, a] = await Promise.all([fetch("/api/payments"), fetch("/api/leases")]);
        if (e) {
          return;
        }
        const [r, n] = await Promise.all([t.ok ? t.json() : [], a.ok ? a.json() : []]);
        const l = Array.isArray(r) ? r : (r?.data ?? []);
        const i = Array.isArray(n) ? n : (n?.data ?? []);
        if (e) {
          return;
        }
        const d = [];
        l.forEach((e) => {
          const t = new Date(e.dueDate);
          if (c(t, h, p)) {
            const a = e.lease?.tenant;
            const r = a ? `${a.firstName} ${a.lastName}` : "Unknown";
            d.push({
              type: "payment",
              label: `${formatCurrency(Number(e.amount))} — ${r}`,
              href: `/payments/${e.id}`,
              date: t,
            });
          }
        });
        i.forEach((e) => {
          if (!e.endDate) {
            return;
          }
          const t = new Date(e.endDate);
          if (c(t, h, p)) {
            const a = `${e.tenant.firstName} ${e.tenant.lastName}`;
            const r = e.unit?.unitNumber ?? "";
            const n = e.unit?.property?.name ?? "";
            d.push({
              type: "lease",
              label: `Lease expires — ${a}${r ? `, Unit ${r}` : ""}${n ? `, ${n}` : ""}`,
              href: `/leases/${e.id}`,
              date: t,
            });
          }
        });
        b(d);
      } catch {
      } finally {
        if (!e) {
          j(false);
        }
      }
    })();
    return () => {
      e = true;
    };
  }, [h, p]);
  const N = (function (e, t) {
    const a = (new Date(e, t, 1).getDay() + 6) % 7;
    const r = new Date(e, t + 1, 0).getDate();
    const n = [];
    for (let e = 0; e < a; e++) {
      n.push(null);
    }
    for (let a = 1; a <= r; a++) {
      n.push(new Date(e, t, a));
    }
    for (; n.length % 7 != 0; ) {
      n.push(null);
    }
    const l = [];
    for (let e = 0; e < n.length; e += 7) {
      l.push(n.slice(e, e + 7));
    }
    return l;
  })(h, p);
  return (
    <div className="p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
          {d[p]} {h}
        </h2>
        <div className="flex items-center gap-1">
          <button
            onClick={function () {
              if (p === 0) {
                x((e) => e - 1);
                g(11);
              } else {
                g((e) => e - 1);
              }
            }}
            className="p-2 rounded-lg text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            aria-label="Previous month"
          >
            <CaretLeft className="w-5 h-5" />
          </button>
          <button
            onClick={function () {
              if (p === 11) {
                x((e) => e + 1);
                g(0);
              } else {
                g((e) => e + 1);
              }
            }}
            className="p-2 rounded-lg text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            aria-label="Next month"
          >
            <CaretRight className="w-5 h-5" />
          </button>
        </div>
      </div>
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
        <div className="grid grid-cols-7 border-b border-zinc-200 dark:border-zinc-800">
          {o.map((e) => (
            <div
              key={e}
              className="py-2 text-center text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide"
            >
              {e}
            </div>
          ))}
        </div>
        {k ? (
          <div className="flex items-center justify-center h-64 text-zinc-400 dark:text-zinc-500 text-sm">
            Loading events…
          </div>
        ) : (
          N.map((a, r) => (
            <div
              key={r}
              className="grid grid-cols-7 border-b border-zinc-100 dark:border-zinc-800 last:border-b-0"
            >
              {a.map((a, r) => {
                if (!a) {
                  return (
                    <div
                      key={r}
                      className="min-h-28 bg-zinc-50 dark:bg-zinc-800/40 border-r border-zinc-100 dark:border-zinc-800 last:border-r-0"
                    />
                  );
                }
                const n = i(a, u);
                const l = f.filter((e) => i(e.date, a));
                return (
                  <div
                    key={r}
                    className="min-h-28 p-1.5 border-r border-zinc-100 dark:border-zinc-800 last:border-r-0 flex flex-col gap-1"
                  >
                    <div className="flex items-center justify-start mb-0.5">
                      <span
                        className={`w-7 h-7 flex items-center justify-center rounded-full text-sm font-medium ${n ? "bg-blue-600 text-white" : "text-zinc-700 dark:text-zinc-300"}`}
                      >
                        {a.getDate()}
                      </span>
                    </div>
                    <div className="flex flex-col gap-0.5 overflow-hidden">
                      {l.slice(0, 4).map((a, r) => (
                        <CM key={r} event={a} onClick={() => e.push(a.href)} />
                      ))}
                      {l.length > 4 && (
                        <span className="text-xs text-zinc-400 dark:text-zinc-500 px-1">
                          +{l.length - 4}
                          {" more"}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ))
        )}
      </div>
      <div className="flex items-center gap-6 text-sm text-zinc-600 dark:text-zinc-400">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-red-400 inline-block" />
          Payment Due
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-orange-400 inline-block" />
          Lease Expiry
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-amber-400 inline-block" />
          Maintenance
        </div>
      </div>
    </div>
  );
}

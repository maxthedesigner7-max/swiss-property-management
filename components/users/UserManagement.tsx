"use client";
// Reconstructed from the production build (module 657654).
import { Plus, Trash, UserGear } from "@phosphor-icons/react";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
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
import { formatDate, getInitials } from "@/lib/utils";
function CX({ name, role }) {
  return (
    <div
      className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${role === "ADMIN" ? "bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300" : "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"}`}
    >
      {getInitials(name)}
    </div>
  );
}
function CH({ role }) {
  return role === "ADMIN" ? (
    <span className="text-xs px-2 py-0.5 rounded-full bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300 font-medium">
      Admin
    </span>
  ) : (
    <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 font-medium">
      Manager
    </span>
  );
}
function CP({ onClose, onSuccess }) {
  const [r, n] = useState("");
  const [s, m] = useState("");
  const [u, x] = useState("");
  const [h, f] = useState("MANAGER");
  const [g, b] = useState(false);
  const [v, j] = useState("");
  const N = async (a) => {
    a.preventDefault();
    if (!r.trim() || !s.trim() || !u.trim()) {
      return void j("All fields are required.");
    }
    if (u.length < 6) {
      return void j("Password must be at least 6 characters.");
    }
    j("");
    b(true);
    try {
      const a = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: r.trim(), email: s.trim(), password: u, role: h }),
      });
      if (!a.ok) {
        const e = await a.json();
        j(e.error ?? "Failed to create user.");
        return;
      }
      onSuccess();
      onClose();
    } finally {
      b(false);
    }
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-2xl w-full max-w-md mx-4 p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">Add New User</h2>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors text-xl leading-none"
            aria-label="Close"
          >
            ×
          </button>
        </div>
        {v && (
          <p className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded px-3 py-2">
            {v}
          </p>
        )}
        <form onSubmit={N} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="add-name" className="text-xs">
              {"Full Name "}
              <span className="text-red-500">*</span>
            </Label>
            <Input
              id="add-name"
              value={r}
              onChange={(e) => n(e.target.value)}
              placeholder="John Doe"
              className="text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="add-email" className="text-xs">
              {"Email "}
              <span className="text-red-500">*</span>
            </Label>
            <Input
              id="add-email"
              type="email"
              value={s}
              onChange={(e) => m(e.target.value)}
              placeholder="john@example.com"
              className="text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="add-password" className="text-xs">
              {"Password "}
              <span className="text-red-500">*</span>
            </Label>
            <Input
              id="add-password"
              type="password"
              value={u}
              onChange={(e) => x(e.target.value)}
              placeholder="Min. 6 characters"
              className="text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="add-role" className="text-xs">
              {"Role "}
              <span className="text-red-500">*</span>
            </Label>
            <Select value={h} onValueChange={(e) => f(e)}>
              <SelectTrigger id="add-role" className="text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ADMIN">Admin</SelectItem>
                <SelectItem value="MANAGER">Manager</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={g}>
              Cancel
            </Button>
            <Button type="submit" disabled={g}>
              {g ? "Creating…" : "Create User"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
function CF({ userId, currentRole, isSelf, onUpdated }) {
  const [s, i] = useState(false);
  const d = async (a) => {
    if (a !== currentRole) {
      i(true);
      try {
        if (
          (
            await fetch(`/api/users/${userId}`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ role: a }),
            })
          ).ok
        ) {
          onUpdated(a);
        }
      } finally {
        i(false);
      }
    }
  };
  return (
    <Select value={currentRole} onValueChange={d} disabled={s || isSelf}>
      <SelectTrigger aria-label="Role" className="w-32 h-8 text-xs">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="ADMIN">Admin</SelectItem>
        <SelectItem value="MANAGER">Manager</SelectItem>
      </SelectContent>
    </Select>
  );
}
export function UserManagement() {
  const { data } = useSession();
  const d = data?.user?.role === "ADMIN";
  const c = data?.user?.id;
  const [o, g] = useState([]);
  const [b, v] = useState(true);
  const [j, N] = useState(false);
  const [y, w] = useState({ open: false, message: "", onConfirm: () => {} });
  const E = async () => {
    v(true);
    try {
      const e = await fetch("/api/users");
      if (e.ok) {
        const a = await e.json();
        g(a);
      }
    } finally {
      v(false);
    }
  };
  useEffect(() => {
    !(async function () {
      v(true);
      try {
        const e = await fetch("/api/users");
        if (e.ok) {
          const a = await e.json();
          g(a);
        }
      } finally {
        v(false);
      }
    })();
  }, []);
  return (
    <div className="flex-1 p-6 space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-brand-100 dark:bg-brand-900/40 flex items-center justify-center">
            <UserGear className="w-5 h-5 text-brand-600 dark:text-brand-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">User Management</h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              {o.length}
              {" user"}
              {o.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>
        {d && (
          <Button onClick={() => N(true)}>
            <Plus className="w-4 h-4" />
            Add User
          </Button>
        )}
      </div>
      {b ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3].map((e) => (
            <div key={e} className="h-20 bg-zinc-100 dark:bg-zinc-800 rounded-xl" />
          ))}
        </div>
      ) : o.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 shadow-sm">
          <UserGear className="w-10 h-10 text-zinc-200 dark:text-zinc-700 mx-auto mb-3" />
          <p className="text-zinc-500 dark:text-zinc-400 font-medium">No users found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {o.map((e) => {
            const t = e.id === c;
            return (
              <div
                key={e.id}
                className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 shadow-sm px-5 py-4 flex items-center gap-4"
              >
                <CX name={e.name} role={e.role} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm truncate">
                      {e.name}
                    </p>
                    {t && (
                      <span className="text-xs bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 px-1.5 py-0.5 rounded-full">
                        You
                      </span>
                    )}
                    <CH role={e.role} />
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">{e.email}</p>
                  <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
                    {"Joined "}
                    {formatDate(e.createdAt)}
                  </p>
                </div>
                {d && (
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <CF
                      userId={e.id}
                      currentRole={e.role}
                      isSelf={t}
                      onUpdated={(a) => {
                        var t;
                        t = e.id;
                        return void g((e) => e.map((e) => (e.id === t ? { ...e, role: a } : e)));
                      }}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:border-red-300 dark:hover:border-red-700"
                      onClick={() => {
                        var a;
                        var t;
                        a = e.id;
                        t = e.name;
                        return void w({
                          open: true,
                          message: `Delete user "${t}"? This cannot be undone.`,
                          onConfirm: async () => {
                            if ((await fetch(`/api/users/${a}`, { method: "DELETE" })).ok) {
                              g((e) => e.filter((e) => e.id !== a));
                            }
                          },
                        });
                      }}
                      disabled={t}
                      aria-label={`Delete user ${e.name}`}
                      title={t ? "Cannot delete your own account" : undefined}
                    >
                      <Trash className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      {j && <CP onClose={() => N(false)} onSuccess={E} />}
      <ConfirmDialog
        open={y.open}
        description={y.message}
        onConfirm={() => {
          w((e) => ({ ...e, open: false }));
          y.onConfirm();
        }}
        onCancel={() => w((e) => ({ ...e, open: false }))}
      />
    </div>
  );
}

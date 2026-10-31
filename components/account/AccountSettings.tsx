"use client";
// Reconstructed from the production build (module 420308).
import {
  Bell,
  Buildings,
  Check,
  CheckCircle,
  Copy,
  Eye,
  EyeSlash,
  Monitor,
  Moon,
  Palette,
  Shield,
  ShieldCheck,
  ShieldSlash,
  Sun,
  User,
  Warning,
} from "@phosphor-icons/react";
import { useSession } from "next-auth/react";
import { useTheme } from "next-themes";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
const _ = { maintenanceRequest: true, overduePayment: true, leaseExpiring: true, newMessage: true };
const P = "admin_notif_prefs";
const M = [
  { id: "profile", label: "Profile", icon: User, description: "Your name and password" },
  { id: "company", label: "Company", icon: Buildings, description: "Branding used in contracts" },
  {
    id: "notifications",
    label: "Notifications",
    icon: Bell,
    description: "Email alert preferences",
  },
  { id: "appearance", label: "Appearance", icon: Palette, description: "Theme and display" },
  { id: "security", label: "Security", icon: Shield, description: "2FA and account protection" },
];
function O({ checked, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${checked ? "bg-blue-600" : "bg-zinc-200 dark:bg-zinc-700"}`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${checked ? "translate-x-6" : "translate-x-1"}`}
      />
    </button>
  );
}
function Z() {
  const { data, update } = useSession();
  const [s, i] = useState(data?.user?.name ?? "");
  const [l, c] = useState(false);
  const [d, o] = useState(null);
  const [u, m] = useState("");
  const [x, h] = useState("");
  const [p, f] = useState("");
  const [j, v] = useState(false);
  const [w, N] = useState(false);
  const [z, S] = useState(null);
  useEffect(() => {
    if (data?.user?.name) {
      i(data.user.name);
    }
  }, [data]);
  const _ = async () => {
    if (s.trim()) {
      c(true);
      o(null);
      if (
        (
          await fetch("/api/users/me", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: s.trim() }),
          })
        ).ok
      ) {
        await update({ name: s.trim() });
        o({ ok: true, text: "Name updated successfully" });
      } else {
        o({ ok: false, text: "Failed to update name" });
      }
      c(false);
    }
  };
  const P = async () => {
    if (x !== p) {
      return void S({ ok: false, text: "Passwords do not match" });
    }
    if (x.length < 8) {
      return void S({ ok: false, text: "Password must be at least 8 characters" });
    }
    N(true);
    S(null);
    const e = await fetch("/api/users/me/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword: u, newPassword: x }),
    });
    if (e.ok) {
      S({ ok: true, text: "Password changed successfully" });
      m("");
      h("");
      f("");
    } else {
      S({ ok: false, text: (await e.json()).error ?? "Failed to change password" });
    }
    N(false);
  };
  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 p-6">
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-4">
          Display Name
        </h3>
        <div className="space-y-3 max-w-sm">
          <div className="space-y-1.5">
            <Label htmlFor="acc-name">Full Name</Label>
            <Input
              id="acc-name"
              value={s}
              onChange={(e) => i(e.target.value)}
              placeholder="Your name"
            />
          </div>
          <div className="flex items-center gap-3">
            <Button size="sm" onClick={_} disabled={l || !s.trim()}>
              {l ? "Saving…" : "Save Name"}
            </Button>
            {d && (
              <span
                className={`text-xs flex items-center gap-1 ${d.ok ? "text-emerald-600 dark:text-emerald-400" : "text-red-500 dark:text-red-400"}`}
              >
                {d.ok ? (
                  <CheckCircle className="w-3.5 h-3.5" />
                ) : (
                  <Warning className="w-3.5 h-3.5" />
                )}
                {d.text}
              </span>
            )}
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800 space-y-1 text-sm">
          <div className="flex gap-2">
            <span className="text-zinc-400 w-16">Email</span>
            <span className="text-zinc-700 dark:text-zinc-300">{data?.user?.email ?? "—"}</span>
          </div>
          <div className="flex gap-2">
            <span className="text-zinc-400 w-16">Role</span>
            <span className="text-zinc-700 dark:text-zinc-300 capitalize">
              {data?.user?.role?.toLowerCase() ?? "—"}
            </span>
          </div>
        </div>
      </div>
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 p-6">
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-4">
          Change Password
        </h3>
        <div className="space-y-3 max-w-sm">
          <div className="space-y-1.5">
            <Label htmlFor="acc-current-pw">Current Password</Label>
            <div className="relative">
              <Input
                id="acc-current-pw"
                type={j ? "text" : "password"}
                value={u}
                onChange={(e) => m(e.target.value)}
                placeholder="••••••••"
              />
              <button aria-label={j ? "Hide password" : "Show password"}
                type="button"
                onClick={() => v((e) => !e)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
              >
                {j ? <EyeSlash className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="acc-new-pw">New Password</Label>
            <Input
              id="acc-new-pw"
              type={j ? "text" : "password"}
              value={x}
              onChange={(e) => h(e.target.value)}
              placeholder="Min. 8 characters"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="acc-confirm-pw">Confirm New Password</Label>
            <Input
              id="acc-confirm-pw"
              type={j ? "text" : "password"}
              value={p}
              onChange={(e) => f(e.target.value)}
              placeholder="Repeat new password"
            />
          </div>
          <div className="flex items-center gap-3">
            <Button size="sm" onClick={P} disabled={w || !u || !x || !p}>
              {w ? "Changing…" : "Change Password"}
            </Button>
            {z && (
              <span
                className={`text-xs flex items-center gap-1 ${z.ok ? "text-emerald-600 dark:text-emerald-400" : "text-red-500 dark:text-red-400"}`}
              >
                {z.ok ? (
                  <CheckCircle className="w-3.5 h-3.5" />
                ) : (
                  <Warning className="w-3.5 h-3.5" />
                )}
                {z.text}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
function R() {
  const e = process.env.NEXT_PUBLIC_COMPANY_NAME ?? "Swiss Property Management LLC";
  const r =
    process.env.NEXT_PUBLIC_COMPANY_ADDRESS ??
    "Al Ammar bin Yasir St, Al Rashidiya 1, Ajman, United Arab Emirates";
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 p-6 space-y-5">
      <div>
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Company Information
        </h3>
        <p className="text-xs text-zinc-400 mt-0.5">
          This information appears on all generated PDF contracts.
        </p>
      </div>
      <div className="space-y-4 max-w-sm">
        <div className="space-y-1.5">
          <Label htmlFor="account-settings-company-name">Company Name</Label>
          <Input id="account-settings-company-name"
            value={e}
            readOnly={true}
            className="bg-zinc-50 dark:bg-zinc-950 text-zinc-600 dark:text-zinc-400 cursor-not-allowed"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="account-settings-company-address">Company Address</Label>
          <Input id="account-settings-company-address"
            value={r}
            readOnly={true}
            className="bg-zinc-50 dark:bg-zinc-950 text-zinc-600 dark:text-zinc-400 cursor-not-allowed"
          />
        </div>
      </div>
      <div className="flex items-start gap-2.5 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/30 rounded-lg p-3">
        <Warning className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-amber-700 dark:text-amber-400">
          {"To update company details, edit the "}
          <code className="font-mono bg-amber-100 dark:bg-amber-900/30 px-1 rounded">
            COMPANY_NAME
          </code>
          {" and "}
          <code className="font-mono bg-amber-100 dark:bg-amber-900/30 px-1 rounded">
            COMPANY_ADDRESS
          </code>
          {" environment variables and redeploy."}
        </p>
      </div>
    </div>
  );
}
function H() {
  const [e, t] = useState(_);
  const [n, s] = useState(false);
  useEffect(() => {
    t(
      (function () {
        try {
          const e = localStorage.getItem(P);
          return e ? { ..._, ...JSON.parse(e) } : _;
        } catch {
          return _;
        }
      })(),
    );
  }, []);
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Email Notifications
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5">
            Choose which events trigger an email alert to you.
          </p>
        </div>
        {n && (
          <span className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
            <CheckCircle className="w-3.5 h-3.5" />
            {" Saved"}
          </span>
        )}
      </div>
      <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
        {[
          {
            key: "maintenanceRequest",
            label: "New Maintenance Request",
            desc: "When a tenant submits a maintenance request via the portal",
          },
          {
            key: "overduePayment",
            label: "Overdue Payment",
            desc: "When a payment passes its due date without being marked paid",
          },
          {
            key: "leaseExpiring",
            label: "Lease Expiring Soon",
            desc: "60 days before a lease end date",
          },
          {
            key: "newMessage",
            label: "New Tenant Message",
            desc: "When a tenant sends you a message via the portal",
          },
        ].map(({ key, label, desc }) => (
          <div key={key} className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0">
            <div>
              <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">{label}</p>
              <p className="text-xs text-zinc-400 mt-0.5">{desc}</p>
            </div>
            <O
              checked={e[key]}
              onChange={(a) => {
                let n;
                t((n = { ...e, [key]: a }));
                localStorage.setItem(P, JSON.stringify(n));
                s(true);
                setTimeout(() => s(false), 2e3);
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
function F() {
  const { theme, setTheme } = useTheme();
  const [n, i] = useState(false);
  useEffect(() => i(true), []);
  const l = [
    { value: "light", label: "Light", icon: Sun, desc: "Always use light mode" },
    { value: "dark", label: "Dark", icon: Moon, desc: "Always use dark mode" },
    { value: "system", label: "System", icon: Monitor, desc: "Follow your OS setting" },
  ];
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 p-6 space-y-5">
      <div>
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Theme</h3>
        <p className="text-xs text-zinc-400 mt-0.5">Choose how the admin portal looks.</p>
      </div>
      {n && (
        <div className="grid grid-cols-3 gap-3">
          {l.map(({ value, label, icon: Icon, desc }) => (
            <button
              key={value}
              type="button"
              onClick={() => setTheme(value)}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all text-center ${theme === value ? "border-blue-500 bg-blue-50 dark:bg-blue-950/20" : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"}`}
            >
              <Icon
                className={`w-6 h-6 ${theme === value ? "text-blue-600 dark:text-blue-400" : "text-zinc-400"}`}
              />
              <div>
                <p
                  className={`text-sm font-semibold ${theme === value ? "text-blue-700 dark:text-blue-400" : "text-zinc-700 dark:text-zinc-300"}`}
                >
                  {label}
                </p>
                <p className="text-xs text-zinc-400 mt-0.5 leading-tight">{desc}</p>
              </div>
              {theme === value && (
                <span className="text-xs bg-blue-600 text-white px-2 py-0.5 rounded-full font-medium">
                  Active
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
function I() {
  const [e, t] = useState(false);
  const [n, s] = useState("idle");
  const [i, l] = useState("");
  const [c, d] = useState("");
  const [o, u] = useState(false);
  const [j, v] = useState("");
  const [w, N] = useState([]);
  const [z, k] = useState(null);
  const [C, E] = useState("");
  const [_, P] = useState(false);
  const [M, O] = useState("");
  useEffect(() => {
    fetch("/api/users/me")
      .then((e) => e.json())
      .then((e) => {
        if (e?.twoFactorEnabled != null) {
          t(e.twoFactorEnabled);
        }
      })
      .catch(() => {});
  }, []);
  const Z = async () => {
    P(true);
    O("");
    const e = await fetch("/api/auth/2fa/setup");
    const t = await e.json();
    l(t.qrCode);
    d(t.secret);
    s("setup-qr");
    P(false);
  };
  const R = async () => {
    if (j.length < 6) {
      return;
    }
    P(true);
    O("");
    const e = await fetch("/api/auth/2fa/setup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret: c, code: j }),
    });
    if (!e.ok) {
      O((await e.json()).error ?? "Verification failed");
      P(false);
      return;
    }
    N((await e.json()).backupCodes);
    t(true);
    s("setup-done");
    P(false);
  };
  const H = async () => {
    P(true);
    O("");
    const e = await fetch("/api/auth/2fa/disable", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: C }),
    });
    if (!e.ok) {
      O((await e.json()).error ?? "Failed to disable 2FA");
      P(false);
      return;
    }
    t(false);
    s("idle");
    E("");
    P(false);
  };
  const F = async (e, t) => {
    await navigator.clipboard.writeText(e);
    k(t);
    setTimeout(() => k(null), 2e3);
  };
  const I = async () => {
    await navigator.clipboard.writeText(w.join("\n"));
    k(-1);
    setTimeout(() => k(null), 2e3);
  };
  return (
    <div className="space-y-4">
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 p-6">
        <div className="flex items-start gap-3 mb-5">
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${e ? "bg-emerald-50 dark:bg-emerald-900/20" : "bg-zinc-50 dark:bg-zinc-800"}`}
          >
            {e ? (
              <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Shield className="w-5 h-5 text-zinc-400" />
            )}
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Two-Factor Authentication
              </h3>
              {e ? (
                <span className="text-xs bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full font-medium dark:bg-emerald-900/30 dark:text-emerald-400">
                  Enabled
                </span>
              ) : (
                <span className="text-xs bg-zinc-100 text-zinc-500 px-2.5 py-1 rounded-full font-medium dark:bg-zinc-800 dark:text-zinc-400">
                  Disabled
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              {e
                ? "Your account is protected by an authenticator app."
                : "Add an extra layer of security to your account."}
            </p>
          </div>
        </div>
        {n === "idle" &&
          (e ? (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                s("disable");
                O("");
              }}
              className="text-red-600 border-red-200 hover:bg-red-50"
            >
              <ShieldSlash className="w-4 h-4" />
              Disable 2FA
            </Button>
          ) : (
            <Button size="sm" onClick={Z} disabled={_}>
              <Shield className="w-4 h-4" />
              {_ ? "Setting up…" : "Enable 2FA"}
            </Button>
          ))}
        {n === "setup-qr" && (
          <div className="space-y-4">
            <div className="bg-blue-50 dark:bg-blue-950/20 rounded-xl p-4 text-sm text-blue-800 dark:text-blue-300">
              <p className="font-medium mb-1">Scan with your authenticator app</p>
              <p className="text-blue-600 dark:text-blue-400 text-xs">
                Use Google Authenticator, Authy, or any TOTP app.
              </p>
            </div>
            {i && (
              <div className="flex flex-col items-center gap-3">
                <Image
                  src={i}
                  alt="QR Code"
                  width={180}
                  height={180}
                  className="rounded-xl border border-zinc-200"
                />
                <div className="flex items-center gap-2 w-full max-w-sm">
                  <div className="flex-1 bg-zinc-50 dark:bg-zinc-950 rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-2 font-mono text-xs text-zinc-700 dark:text-zinc-300 break-all">
                    {o ? c : "•".repeat(c.length)}
                  </div>
                  <button aria-label={o ? "Hide password" : "Show password"}
                    onClick={() => u((e) => !e)}
                    className="p-2 text-zinc-400 hover:text-zinc-600"
                  >
                    {o ? <EyeSlash className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}
            <Button size="sm" onClick={() => s("setup-verify")}>
              Next: Verify Code →
            </Button>
          </div>
        )}
        {n === "setup-verify" && (
          <div className="space-y-3">
            <p className="text-sm text-zinc-600 dark:text-zinc-300">
              Enter the 6-digit code from your authenticator app:
            </p>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={j}
              onChange={(e) => {
                v(e.target.value.replace(/\D/g, ""));
                O("");
              }}
              placeholder="000000"
              autoFocus={true}
              onKeyDown={(e) => e.key === "Enter" && R()}
              className="w-36 text-center text-xl tracking-[0.4em] border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono bg-white dark:bg-zinc-950 text-zinc-800 dark:text-zinc-100"
            />
            {M && (
              <p className="text-sm text-red-600 dark:text-red-400 flex items-center gap-1.5">
                <Warning className="w-4 h-4" />
                {M}
              </p>
            )}
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => s("setup-qr")}>
                ← Back
              </Button>
              <Button size="sm" onClick={R} disabled={j.length < 6 || _}>
                {_ ? "Verifying…" : "Verify & Enable"}
              </Button>
            </div>
          </div>
        )}
        {n === "setup-done" && (
          <div className="space-y-4">
            <div className="bg-amber-50 dark:bg-amber-950/20 rounded-xl p-4 border border-amber-200 dark:border-amber-800/30">
              <p className="text-sm font-semibold text-amber-800 dark:text-amber-400 mb-1 flex items-center gap-1.5">
                <Warning className="w-4 h-4" />
                Save your backup codes
              </p>
              <p className="text-xs text-amber-700 dark:text-amber-500">
                Storefront these safely. Each code can only be used once.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {w.map((e, t) => (
                <button
                  key={t}
                  onClick={() => F(e, t)}
                  className="flex items-center justify-between bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-2 text-sm font-mono text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
                >
                  {e}
                  {z === t ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-zinc-400" />
                  )}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={I} className="gap-2">
                {-1 === z ? (
                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                {-1 === z ? "Copied!" : "Copy All"}
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  s("idle");
                  v("");
                  d("");
                  l("");
                }}
              >
                Done
              </Button>
            </div>
          </div>
        )}
        {n === "disable" && (
          <div className="space-y-3">
            <p className="text-sm text-zinc-600 dark:text-zinc-300">
              Enter your current 2FA code to disable:
            </p>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={C}
              onChange={(e) => {
                E(e.target.value.replace(/\D/g, ""));
                O("");
              }}
              placeholder="000000"
              autoFocus={true}
              onKeyDown={(e) => e.key === "Enter" && H()}
              className="w-36 text-center text-xl tracking-[0.4em] border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-red-500 font-mono bg-white dark:bg-zinc-950 text-zinc-800 dark:text-zinc-100"
            />
            {M && (
              <p className="text-sm text-red-600 dark:text-red-400 flex items-center gap-1.5">
                <Warning className="w-4 h-4" />
                {M}
              </p>
            )}
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => s("idle")}>
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={H}
                disabled={C.length < 6 || _}
                className="bg-red-600 hover:bg-red-700"
              >
                {_ ? "Disabling…" : "Disable 2FA"}
              </Button>
            </div>
          </div>
        )}
      </div>
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 p-5">
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-3">Session</h3>
        <p className="text-xs text-zinc-400">
          You are currently signed in. To sign out of all devices, use the Sign Out button in the
          sidebar.
        </p>
      </div>
    </div>
  );
}
export function AccountSettings() {
  const [e, t] = useState("profile");
  const n = {
    profile: <Z />,
    company: <R />,
    notifications: <H />,
    appearance: <F />,
    security: <I />,
  };
  const s = M.find((t) => t.id === e);
  return (
    <div className="flex-1 p-4 md:p-6 max-w-5xl">
      {/* Phones: the section menu becomes a scrollable row above the form (side by side it
          squeezed the form to a sliver). */}
      <div className="flex flex-col gap-5 md:flex-row md:gap-8">
        <div className="-mx-4 overflow-x-auto px-4 md:mx-0 md:w-52 md:flex-shrink-0 md:overflow-visible md:px-0">
          <nav aria-label="Account sections" className="flex gap-1 md:block md:space-y-1">
            {M.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => t(id)}
                aria-current={e === id ? "page" : undefined}
                className={`flex shrink-0 items-center gap-2.5 whitespace-nowrap px-3 py-2.5 rounded-lg text-sm font-medium text-left transition-colors md:w-full ${e === id ? "bg-blue-50 text-blue-700 dark:bg-blue-950/20 dark:text-blue-400" : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900"}`}
              >
                <Icon
                  className={`w-4 h-4 flex-shrink-0 ${e === id ? "text-blue-600 dark:text-blue-400" : "text-zinc-400"}`}
                />
                {label}
              </button>
            ))}
          </nav>
        </div>
        <div className="flex-1 min-w-0">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">{s.label}</h2>
            <p className="text-xs text-zinc-400 mt-0.5">{s.description}</p>
          </div>
          {n[e]}
        </div>
      </div>
    </div>
  );
}

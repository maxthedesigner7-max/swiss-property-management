"use client";
// Reconstructed from the production build (module 627423).
import { Buildings, CircleNotch, Eye, EyeSlash } from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
export function OwnerLoginForm() {
  const e = useRouter();
  const [f, m] = useState("");
  const [CP, h] = useState("");
  const [g, y] = useState(false);
  const [v, b] = useState("");
  const [A, Z] = useState(false);
  async function x(t) {
    t.preventDefault();
    b("");
    y(true);
    try {
      const t = await fetch("/api/owner/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: f, password: CP }),
      });
      const r = await t.json();
      if (!t.ok) {
        return void b(r.error ?? "Login failed");
      }
      e.push("/owner/dashboard");
    } catch {
      b("Network error. Please try again.");
    } finally {
      y(false);
    }
  }
  return (
    <div className="w-full max-w-sm">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-600 mb-4">
          <Buildings className="w-7 h-7 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Investor Portal</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Swiss Properties Management</p>
      </div>
      <form
        onSubmit={x}
        className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-6 space-y-4"
      >
        <div>
          <Label htmlFor="email">Email address</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            className="mt-1"
            value={f}
            onChange={(e) => m(e.target.value)}
            required={true}
          />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <div className="relative mt-1">
            <Input
              id="password"
              type={A ? "text" : "password"}
              autoComplete="current-password"
              className="pr-10"
              value={CP}
              onChange={(e) => h(e.target.value)}
              required={true}
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              onClick={() => Z((e) => !e)}
              tabIndex={-1}
              aria-label={A ? "Hide password" : "Show password"}
            >
              {A ? <EyeSlash className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>
        {v && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{v}</p>}
        <Button type="submit" className="w-full" disabled={g}>
          {g ? <CircleNotch className="w-4 h-4 animate-spin mr-2" /> : null}
          {g ? "Signing in…" : "Sign In"}
        </Button>
      </form>
      <div className="flex items-center justify-between mt-4 px-1">
        <Link href="/owner/forgot-password" className="text-sm text-blue-600 hover:underline">
          Forgot password?
        </Link>
        <p className="text-xs text-gray-400">Contact your manager for access.</p>
      </div>
    </div>
  );
}

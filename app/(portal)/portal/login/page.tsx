"use client";
// Reconstructed from the production build (module 621197).
import { CircleNotch, Eye, EyeSlash } from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
export default function LoginPage() {
  const e = useRouter();
  const [d, f] = useState("");
  const [CP, m] = useState("");
  const [h, g] = useState(null);
  const [y, v] = useState(false);
  const [b, x] = useState(false);
  const C = async (t) => {
    t.preventDefault();
    g(null);
    v(true);
    try {
      const t = await fetch("/api/portal/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: d, password: CP }),
      });
      if (t.ok) {
        e.push("/portal/dashboard");
      } else {
        const e = await t.json();
        g(e.error ?? "Invalid credentials");
      }
    } catch {
      g("An unexpected error occurred");
    } finally {
      v(false);
    }
  };
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
          <div
            style={{
              height: 140,
              backgroundImage: "url('/logo.png')",
              backgroundSize: "50%",
              backgroundRepeat: "no-repeat",
              backgroundPosition: "center",
              borderBottom: "1px solid #f3f4f6",
            }}
            role="img"
            aria-label="Swiss Properties"
          />
          <div className="px-8 py-6">
            <h2 className="text-xl font-bold text-gray-900 mb-1">Tenant Portal</h2>
            <p className="text-sm text-gray-500 mb-6">Sign in to view your lease and payments</p>
            <form onSubmit={C} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={d}
                  onChange={(e) => f(e.target.value)}
                  required={true}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={b ? "text" : "password"}
                    placeholder="\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022"
                    className="pr-10"
                    value={CP}
                    onChange={(e) => m(e.target.value)}
                    required={true}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    onClick={() => x((e) => !e)}
                    tabIndex={-1}
                    aria-label={b ? "Hide password" : "Show password"}
                  >
                    {b ? <EyeSlash className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              {h && (
                <div className="p-3 rounded-md bg-red-50 border border-red-200">
                  <p className="text-sm text-red-600">{h}</p>
                </div>
              )}
              <Button type="submit" className="w-full" disabled={y}>
                {y ? (
                  <>
                    <CircleNotch className="w-4 h-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>
            <div className="mt-4">
              <Link
                href="/portal/forgot-password"
                className="text-sm text-blue-600 hover:underline"
              >
                Forgot password?
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

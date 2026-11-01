"use client";
// Reconstructed from the production build (module 380176).
import { CheckCircle, CircleNotch } from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthBackdrop } from "@/components/layout/AuthBackdrop";
function CC() {
  const e = useRouter();
  const c = useSearchParams().get("token") ?? "";
  const [d, f] = useState("");
  const [CP, m] = useState("");
  const [h, g] = useState(false);
  const [y, v] = useState(false);
  const [b, x] = useState(null);
  const w = async (t) => {
    t.preventDefault();
    x(null);
    if (d !== CP) {
      return void x("Passwords do not match");
    }
    if (d.length < 8) {
      return void x("Password must be at least 8 characters");
    }
    g(true);
    try {
      const t = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: c, password: d, portal: "ADMIN" }),
      });
      if (t.ok) {
        v(true);
        setTimeout(() => e.push("/login"), 2500);
      } else {
        const e = await t.json();
        x(e.error ?? "Reset failed");
      }
    } catch {
      x("Something went wrong.");
    } finally {
      g(false);
    }
  };
  return (
    <AuthBackdrop>
      <div className="w-full">
        <div>
          <div>
            {y ? (
              <div className="text-center py-4">
                <CheckCircle className="w-14 h-14 text-green-500 mx-auto mb-4" />
                <h1 className="font-display text-[28px] font-bold leading-tight tracking-[-0.02em] text-zinc-950 dark:text-zinc-50 mb-2">Password reset!</h1>
                <p className="text-sm text-gray-500">Redirecting you to login…</p>
              </div>
            ) : (
              <>
                <h1 className="font-display text-[28px] font-bold leading-tight tracking-[-0.02em] text-zinc-950 dark:text-zinc-50 mb-2">Set new password</h1>
                <p className="text-[15px] text-zinc-600 dark:text-zinc-400 mb-8">
                  Choose a new password for your admin account.
                </p>
                {!c && (
                  <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 dark:border-red-500/30 dark:bg-red-500/10">
                    <p className="text-sm text-red-700 dark:text-red-300">
                      {"Invalid or missing reset link. "}
                      <Link href="/forgot-password" className="underline">
                        Request a new one.
                      </Link>
                    </p>
                  </div>
                )}
                <form onSubmit={w} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="password">New password</Label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      value={d}
                      onChange={(e) => f(e.target.value)}
                      required={true}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm">Confirm password</Label>
                    <Input
                      id="confirm"
                      type="password"
                      placeholder="••••••••"
                      value={CP}
                      onChange={(e) => m(e.target.value)}
                      required={true}
                    />
                  </div>
                  {b && <p className="text-sm text-red-600 dark:text-red-400">{b}</p>}
                  <Button type="submit" className="w-full" disabled={h || !c}>
                    {h ? (
                      <>
                        <CircleNotch className="w-4 h-4 animate-spin" />
                        {" Resetting..."}
                      </>
                    ) : (
                      "Reset password"
                    )}
                  </Button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </AuthBackdrop>
  );
}
export default function ResetPasswordPage() {
  return (
    <Suspense>
      <CC />
    </Suspense>
  );
}

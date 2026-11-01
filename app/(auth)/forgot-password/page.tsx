"use client";
// Reconstructed from the production build (module 735803).
import { ArrowLeft, CircleNotch, Envelope } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthBackdrop } from "@/components/layout/AuthBackdrop";
export default function ForgotPasswordPage() {
  const [e, c] = useState("");
  const [d, f] = useState(false);
  const [CP, m] = useState(false);
  const [h, g] = useState(null);
  const y = async (t) => {
    t.preventDefault();
    g(null);
    f(true);
    try {
      await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: e, portal: "ADMIN" }),
      });
      m(true);
    } catch {
      g("Something went wrong. Please try again.");
    } finally {
      f(false);
    }
  };
  return (
    <AuthBackdrop>
      <div className="w-full">
        <div>
          <div>
            {CP ? (
              <div className="text-center py-4">
                <div className="w-14 h-14 bg-brand-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Envelope className="w-7 h-7 text-brand-600" />
                </div>
                <h1 className="font-display text-[28px] font-bold leading-tight tracking-[-0.02em] text-zinc-950 dark:text-zinc-50 mb-2">Check your email</h1>
                <p className="text-[15px] text-zinc-600 dark:text-zinc-400 mb-8">
                  {"If an account with "}
                  <strong>{e}</strong>exists, we've sent a reset link. It expires in 1 hour.
                </p>
                <Link
                  href="/login"
                  className="text-sm font-semibold text-brand-ink hover:underline flex items-center justify-center gap-1"
                >
                  <ArrowLeft className="w-4 h-4" />
                  {" Back to login"}
                </Link>
              </div>
            ) : (
              <>
                <h1 className="font-display text-[28px] font-bold leading-tight tracking-[-0.02em] text-zinc-950 dark:text-zinc-50 mb-2">Forgot password?</h1>
                <p className="text-[15px] text-zinc-600 dark:text-zinc-400 mb-8">
                  Enter your email and we'll send a reset link.
                </p>
                <form onSubmit={y} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="admin@example.com"
                      value={e}
                      onChange={(e) => c(e.target.value)}
                      required={true}
                    />
                  </div>
                  {h && <p className="text-sm text-red-600 dark:text-red-400">{h}</p>}
                  <Button type="submit" className="w-full" disabled={d}>
                    {d ? (
                      <>
                        <CircleNotch className="w-4 h-4 animate-spin" />
                        {" Sending..."}
                      </>
                    ) : (
                      "Send reset link"
                    )}
                  </Button>
                </form>
                <div className="mt-4 text-center">
                  <Link
                    href="/login"
                    className="text-sm font-semibold text-brand-ink hover:underline flex items-center justify-center gap-1"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    {" Back to login"}
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </AuthBackdrop>
  );
}

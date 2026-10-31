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
      <div className="dash-enter w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-2xl shadow-black/40 ring-1 ring-white/10 overflow-hidden">
          <div
            style={{
              height: 140,
              backgroundImage: "url('/logo.png')",
              backgroundSize: "50%",
              backgroundRepeat: "no-repeat",
              backgroundPosition: "center",
            }}
            className="logo-plate"
            role="img"
            aria-label="Swiss Properties"
          />
          <div className="px-8 py-6">
            {CP ? (
              <div className="text-center py-4">
                <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Envelope className="w-7 h-7 text-blue-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">Check your email</h2>
                <p className="text-sm text-gray-500 mb-6">
                  {"If an account with "}
                  <strong>{e}</strong>exists, we've sent a reset link. It expires in 1 hour.
                </p>
                <Link
                  href="/login"
                  className="text-sm text-blue-600 hover:underline flex items-center justify-center gap-1"
                >
                  <ArrowLeft className="w-4 h-4" />
                  {" Back to login"}
                </Link>
              </div>
            ) : (
              <>
                <h2 className="text-xl font-bold text-gray-900 mb-1">Forgot password?</h2>
                <p className="text-sm text-gray-500 mb-6">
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
                  {h && <p className="text-sm text-red-500">{h}</p>}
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
                    className="text-sm text-blue-600 hover:underline flex items-center justify-center gap-1"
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

"use client";
// Reconstructed from the production build (module 21507).
import { ArrowLeft, CircleNotch, Envelope } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
        body: JSON.stringify({ email: e, portal: "TENANT" }),
      });
      m(true);
    } catch {
      g("Something went wrong. Please try again.");
    } finally {
      f(false);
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
            {CP ? (
              <div className="text-center py-4">
                <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Envelope className="w-7 h-7 text-blue-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">Check your email</h2>
                <p className="text-sm text-gray-500 mb-6">
                  {"If "}
                  <strong>{e}</strong>is registered as a tenant, you'll receive a reset link
                  shortly.
                </p>
                <Link
                  href="/portal/login"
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
                  Enter your registered email to receive a reset link.
                </p>
                <form onSubmit={y} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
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
                    href="/portal/login"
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
    </div>
  );
}

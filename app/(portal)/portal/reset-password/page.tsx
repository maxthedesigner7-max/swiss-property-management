"use client";
// Reconstructed from the production build (module 827084).
import { CheckCircle, CircleNotch } from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
        body: JSON.stringify({ token: c, password: d, portal: "TENANT" }),
      });
      if (t.ok) {
        v(true);
        setTimeout(() => e.push("/portal/login"), 2500);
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
            {y ? (
              <div className="text-center py-4">
                <CheckCircle className="w-14 h-14 text-green-500 mx-auto mb-4" />
                <h2 className="text-xl font-bold text-gray-900 mb-2">Password updated!</h2>
                <p className="text-sm text-gray-500">Redirecting to login…</p>
              </div>
            ) : (
              <>
                <h2 className="text-xl font-bold text-gray-900 mb-1">Set new password</h2>
                <p className="text-sm text-gray-500 mb-6">
                  Choose a new password for your tenant account.
                </p>
                {!c && (
                  <div className="p-3 rounded-md bg-red-50 border border-red-200 mb-4">
                    <p className="text-sm text-red-600">
                      {"Invalid reset link. "}
                      <Link href="/portal/forgot-password" className="underline">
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
                      placeholder="\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022"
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
                      placeholder="\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022"
                      value={CP}
                      onChange={(e) => m(e.target.value)}
                      required={true}
                    />
                  </div>
                  {b && <p className="text-sm text-red-500">{b}</p>}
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
    </div>
  );
}
export default function ResetPasswordPage() {
  return (
    <Suspense>
      <CC />
    </Suspense>
  );
}

// Reconstructed from the production build (module 409223).
import bcrypt from "bcryptjs";
import CredentialsProvider from "next-auth/providers/credentials";
import { authenticator } from "otplib";
import { prisma } from "@/lib/prisma";
const j = new Map();
function i(a) {
  const b = Date.now();
  const c = j.get(a);
  return !c || b > c.resetAt
    ? (j.set(a, { count: 1, resetAt: b + 9e5 }), true)
    : !(c.count >= 5) && (c.count++, true);
}
export const authOptions = {
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        twoFactorToken: { label: "2FA Code", type: "text" },
      },
      async authorize(a, b) {
        if (!a?.email || !a?.password) {
          return null;
        }
        const c = a.email.toLowerCase();
        const d =
          b?.headers?.["x-forwarded-for"]?.split(",")[0]?.trim() ??
          b?.headers?.["x-real-ip"] ??
          "unknown";
        if (!i(c) || !i(`ip:${d}`)) {
          throw Error("TOO_MANY_ATTEMPTS");
        }
        const h = await prisma.user.findUnique({ where: { email: a.email } });
        if (!h || !(await bcrypt.compare(a.password, h.password))) {
          return null;
        }
        if (h.twoFactorEnabled) {
          const b = a.twoFactorToken?.trim();
          if (!b) {
            throw Error("2FA_REQUIRED");
          }
          const c = !!h.twoFactorSecret && authenticator.check(b, h.twoFactorSecret);
          const d = b.replace(/\s/g, "").toUpperCase();
          const e = h.twoFactorBackupCodes.indexOf(d);
          const i = -1 !== e;
          if (!c && !i) {
            return null;
          }
          if (i) {
            const a = [...h.twoFactorBackupCodes];
            a.splice(e, 1);
            await prisma.user.update({ where: { id: h.id }, data: { twoFactorBackupCodes: a } });
          }
        }
        return { id: h.id, email: h.email, name: h.name, role: h.role };
      },
    }),
  ],
  callbacks: {
    jwt: async ({ token, user }) => (
      user && ((token.id = user.id), (token.name = user.name), (token.role = user.role)), token
    ),
    session: async ({ session, token }) => (
      token &&
        ((session.user.id = token.id),
        (session.user.name = token.name),
        (session.user.role = token.role)),
      session
    ),
  },
};

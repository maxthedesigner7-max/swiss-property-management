import bcrypt from "bcryptjs";
import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { authenticator } from "otplib";
import { prisma } from "@/lib/prisma";

// Brute-force protection: after 5 failed logins for an email, or from one IP, within
// 15 minutes, further attempts are refused until the window ends. Only failures count,
// so colleagues sharing an office IP aren't locked out by each other's normal logins.
const MAX_FAILED_LOGINS = 5;
const LOGIN_WINDOW_MS = 15 * 60_000;
const failedLogins = new Map<string, { count: number; resetAt: number }>();

function isLoginBlocked(key: string) {
  const entry = failedLogins.get(key);
  return !!entry && Date.now() <= entry.resetAt && entry.count >= MAX_FAILED_LOGINS;
}

function recordFailedLogin(key: string) {
  const now = Date.now();
  const entry = failedLogins.get(key);
  if (!entry || now > entry.resetAt) {
    failedLogins.set(key, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
  } else {
    entry.count++;
  }
  if (failedLogins.size > 10_000) {
    for (const [staleKey, stale] of failedLogins) {
      if (now > stale.resetAt) failedLogins.delete(staleKey);
    }
  }
}

export const authOptions: NextAuthOptions = {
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
      async authorize(credentials, request) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }
        const email = credentials.email.toLowerCase();
        const clientIp =
          request?.headers?.["x-forwarded-for"]?.split(",")[0]?.trim() ?? request?.headers?.["x-real-ip"] ?? "unknown";
        const ipKey = `ip:${clientIp}`;
        if (isLoginBlocked(email) || isLoginBlocked(ipKey)) {
          throw Error("TOO_MANY_ATTEMPTS");
        }
        const fail = () => {
          recordFailedLogin(email);
          recordFailedLogin(ipKey);
          return null;
        };
        const user = await prisma.user.findUnique({ where: { email: credentials.email } });
        if (!user || !(await bcrypt.compare(credentials.password, user.password))) {
          return fail();
        }
        if (user.twoFactorEnabled) {
          // Accepts either a current authenticator code or an unused backup code (which is then consumed).
          const token = credentials.twoFactorToken?.trim();
          if (!token) {
            throw Error("2FA_REQUIRED");
          }
          const validTotp = !!user.twoFactorSecret && authenticator.check(token, user.twoFactorSecret);
          const backupCode = token.replace(/\s/g, "").toUpperCase();
          const backupIndex = user.twoFactorBackupCodes.indexOf(backupCode);
          const usedBackupCode = -1 !== backupIndex;
          if (!validTotp && !usedBackupCode) {
            return fail();
          }
          if (usedBackupCode) {
            const remainingCodes = [...user.twoFactorBackupCodes];
            remainingCodes.splice(backupIndex, 1);
            await prisma.user.update({ where: { id: user.id }, data: { twoFactorBackupCodes: remainingCodes } });
          }
        }
        failedLogins.delete(email);
        return { id: user.id, email: user.email, name: user.name, role: user.role };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.name = user.name;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.name = token.name;
        session.user.role = token.role;
      }
      return session;
    },
  },
};

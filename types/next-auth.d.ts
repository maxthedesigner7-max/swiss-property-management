import type { Role } from "@prisma/client";
import type { DefaultSession } from "next-auth";

// Fields lib/auth.ts copies onto the token and session in its jwt/session callbacks.
declare module "next-auth" {
  interface Session {
    user: { id: string; role: Role } & DefaultSession["user"];
  }

  interface User {
    role: Role;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: Role;
    /** Set when the account no longer exists; the session is then treated as signed out. */
    revoked?: boolean;
  }
}

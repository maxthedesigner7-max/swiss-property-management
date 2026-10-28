// Reconstructed from the production build (module 15270).
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
let i;
const o = process.env.DATABASE_URL;
if (!o) {
  throw Error("DATABASE_URL environment variable is required");
}
export const prisma =
  globalThis.prisma ??
  ((i = new PrismaPg({ connectionString: o })), new PrismaClient({ adapter: i, log: ["error"] }));

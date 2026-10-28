// Reconstructed from the production build (module 510839).
import { prisma } from "@/lib/prisma";
export async function logAudit(e, t, r, n, s, i) {
  try {
    await prisma.auditLog.create({
      data: {
        action: e,
        entity: t,
        entityId: r,
        userId: n ?? null,
        userName: s ?? null,
        details: i ? JSON.parse(JSON.stringify(i)) : undefined,
      },
    });
  } catch {}
}

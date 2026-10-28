import { prisma } from "@/lib/prisma";

/** Records an audit-log entry. Never throws: a failed audit write must not break the action itself. */
export async function logAudit(
  action: string,
  entity: string,
  entityId: string,
  userId?: string | null,
  userName?: string | null,
  details?: unknown,
) {
  try {
    await prisma.auditLog.create({
      data: {
        action,
        entity,
        entityId,
        userId: userId ?? null,
        userName: userName ?? null,
        details: details ? JSON.parse(JSON.stringify(details)) : undefined,
      },
    });
  } catch {}
}

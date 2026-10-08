import { prisma } from "./prisma";

export async function logAction(params: {
  userId?: string | null;
  action: string;
  entity: string;
  entityId?: string;
  details?: unknown;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: params.userId ?? null,
        action: params.action,
        entity: params.entity,
        entityId: params.entityId,
        details: params.details ? JSON.stringify(params.details) : null,
      },
    });
  } catch (err) {
    // Auditing must never break the primary request.
    console.error("Failed to write audit log:", err);
  }
}

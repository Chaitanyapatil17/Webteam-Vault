import { Request } from 'express';
import { AuditAction, Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';

const SENSITIVE_KEYS = new Set([
  'password',
  'masterpassword',
  'vaultkey',
  'token',
  'secret',
  'encrypteddata',
  'privatekey',
  'encryptedprivatekey',
  'cvv',
  'cardnumber',
  'cookie',
  'auth_token',
]);

/**
 * Sanitize metadata to guarantee zero plaintext passwords, tokens, or private keys in audit logs
 */
export function sanitizeMetadata(metadata?: Record<string, unknown> | null): Record<string, unknown> | null {
  if (!metadata || typeof metadata !== 'object') return null;

  const sanitized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(metadata)) {
    const lowerKey = key.toLowerCase();
    if (SENSITIVE_KEYS.has(lowerKey)) {
      continue; // Strip sensitive key
    }
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      sanitized[key] = sanitizeMetadata(value as Record<string, unknown>);
    } else {
      sanitized[key] = value;
    }
  }
  return sanitized;
}

export interface RecordAuditParams {
  userId: string;
  action: AuditAction;
  resourceType?: string;
  resourceId?: string;
  metadata?: Record<string, unknown>;
  req?: Request;
}

export async function recordAuditLog(params: RecordAuditParams): Promise<void> {
  try {
    const sanitizedMeta = sanitizeMetadata(params.metadata);
    const ipAddress = params.req?.ip || params.req?.socket?.remoteAddress || null;
    const userAgent = (params.req?.headers['user-agent'] as string) || null;

    await prisma.auditLog.create({
      data: {
        userId: params.userId,
        action: params.action,
        resourceType: params.resourceType || null,
        resourceId: params.resourceId || null,
        metadata: sanitizedMeta ? (sanitizedMeta as Prisma.InputJsonValue) : Prisma.JsonNull,
        ipAddress,
        userAgent,
      },
    });
  } catch (err) {
    // Non-blocking: audit log failure should not crash core user operations
    console.error('Failed to record audit log:', err);
  }
}

export interface GetAuditLogsQuery {
  page?: number;
  limit?: number;
  action?: AuditAction;
}

export async function getUserAuditLogs(userId: string, query: GetAuditLogsQuery) {
  const page = Math.max(1, query.page || 1);
  const limit = Math.min(100, Math.max(1, query.limit || 20));
  const skip = (page - 1) * limit;

  const whereClause: Prisma.AuditLogWhereInput = {
    userId,
    ...(query.action ? { action: query.action } : {}),
  };

  const [total, items] = await Promise.all([
    prisma.auditLog.count({ where: whereClause }),
    prisma.auditLog.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
  ]);

  const totalPages = Math.ceil(total / limit) || 1;

  return {
    items,
    total,
    page,
    limit,
    totalPages,
  };
}

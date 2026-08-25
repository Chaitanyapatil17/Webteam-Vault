import { apiClient } from '../../../services/api';
import { AuditLog, AuditAction } from '../../../types';
import { ApiResponse, PaginatedResponse } from '@vault/shared';

export interface AuditLogQueryParams {
  page?: number;
  limit?: number;
  action?: AuditAction;
}

export async function fetchAuditLogsApi(
  params?: AuditLogQueryParams
): Promise<PaginatedResponse<AuditLog>> {
  const res = await apiClient.get<ApiResponse<PaginatedResponse<AuditLog>>>('/audit-logs', {
    params,
  });
  if (!res.data.data) {
    return {
      items: [],
      total: 0,
      page: 1,
      limit: 20,
      totalPages: 1,
    };
  }
  return res.data.data;
}

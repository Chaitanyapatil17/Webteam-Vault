import { apiClient } from '../../../services/api';
import { VaultItem, VaultItemType } from '../../../types';
import { ApiResponse } from '@vault/shared';

export interface VaultQueryParams {
  search?: string;
  folderId?: string;
  favorite?: boolean;
  type?: VaultItemType;
}

export interface CreateVaultItemPayload {
  type: VaultItemType;
  title: string;
  username?: string | null;
  websiteUrl?: string | null;
  encryptedData: string;
  folderId?: string | null;
  favorite?: boolean;
}

export interface UpdateVaultItemPayload {
  type?: VaultItemType;
  title?: string;
  username?: string | null;
  websiteUrl?: string | null;
  encryptedData?: string;
  folderId?: string | null;
  favorite?: boolean;
}

export async function fetchVaultItems(params?: VaultQueryParams): Promise<VaultItem[]> {
  const res = await apiClient.get<ApiResponse<{ items: VaultItem[] }>>('/vault/items', {
    params,
  });
  return res.data.data?.items || [];
}

export async function fetchVaultItemById(id: string): Promise<VaultItem> {
  const res = await apiClient.get<ApiResponse<{ item: VaultItem }>>(`/vault/items/${id}`);
  if (!res.data.data?.item) {
    throw new Error('Failed to retrieve vault item');
  }
  return res.data.data.item;
}

export async function createVaultItemApi(payload: CreateVaultItemPayload): Promise<VaultItem> {
  const res = await apiClient.post<ApiResponse<{ item: VaultItem }>>('/vault/items', payload);
  if (!res.data.data?.item) {
    throw new Error('Failed to create vault item');
  }
  return res.data.data.item;
}

export async function updateVaultItemApi(
  id: string,
  payload: UpdateVaultItemPayload
): Promise<VaultItem> {
  const res = await apiClient.put<ApiResponse<{ item: VaultItem }>>(`/vault/items/${id}`, payload);
  if (!res.data.data?.item) {
    throw new Error('Failed to update vault item');
  }
  return res.data.data.item;
}

export async function deleteVaultItemApi(id: string): Promise<void> {
  await apiClient.delete<ApiResponse<{ message: string }>>(`/vault/items/${id}`);
}

export async function addFavoriteApi(id: string): Promise<VaultItem> {
  const res = await apiClient.post<ApiResponse<{ item: VaultItem }>>(`/vault/items/${id}/favorite`);
  if (!res.data.data?.item) {
    throw new Error('Failed to favorite item');
  }
  return res.data.data.item;
}

export async function removeFavoriteApi(id: string): Promise<VaultItem> {
  const res = await apiClient.delete<ApiResponse<{ item: VaultItem }>>(`/vault/items/${id}/favorite`);
  if (!res.data.data?.item) {
    throw new Error('Failed to remove favorite');
  }
  return res.data.data.item;
}

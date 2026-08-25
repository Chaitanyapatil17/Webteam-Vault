import { apiClient } from '../../../services/api';
import { Share, SharePermission, User } from '../../../types';
import { ApiResponse } from '@vault/shared';

export interface CreateSharePayload {
  vaultItemId: string;
  recipientEmail: string;
  permission?: SharePermission;
  encryptedData: string;
}

export async function fetchRecipientPublicKey(
  email: string
): Promise<{ id: string; name: string; email: string; publicKey: string | null }> {
  const res = await apiClient.get<ApiResponse<{ user: { id: string; name: string; email: string; publicKey: string | null } }>>(
    '/users/public-key',
    { params: { email } }
  );
  if (!res.data.data?.user) {
    throw new Error('Recipient not found');
  }
  return res.data.data.user;
}

export async function storeUserKeypairApi(
  publicKey: string,
  encryptedPrivateKey: string
): Promise<User> {
  const res = await apiClient.put<ApiResponse<{ user: User }>>('/users/keypair', {
    publicKey,
    encryptedPrivateKey,
  });
  if (!res.data.data?.user) {
    throw new Error('Failed to store user keypair');
  }
  return res.data.data.user;
}

export async function createShareApi(payload: CreateSharePayload): Promise<Share> {
  const res = await apiClient.post<ApiResponse<{ share: Share }>>('/shares', payload);
  if (!res.data.data?.share) {
    throw new Error('Failed to create share');
  }
  return res.data.data.share;
}

export async function fetchReceivedSharesApi(): Promise<Share[]> {
  const res = await apiClient.get<ApiResponse<{ shares: Share[] }>>('/shares/received');
  return res.data.data?.shares || [];
}

export async function fetchSentSharesApi(): Promise<Share[]> {
  const res = await apiClient.get<ApiResponse<{ shares: Share[] }>>('/shares/sent');
  return res.data.data?.shares || [];
}

export async function fetchItemSharesApi(vaultItemId: string): Promise<Share[]> {
  const res = await apiClient.get<ApiResponse<{ shares: Share[] }>>(`/shares/item/${vaultItemId}`);
  return res.data.data?.shares || [];
}

export async function revokeShareApi(shareId: string): Promise<void> {
  await apiClient.delete(`/shares/${shareId}`);
}

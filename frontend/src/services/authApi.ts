import { apiClient } from './api';
import { User } from '../types';
import { ApiResponse } from '@vault/shared';

export interface AuthResponseData {
  user: User;
}

export interface MessageResponseData {
  message: string;
}

export interface PreloginResponseData {
  vaultSalt: string;
}

export async function preloginUser(email: string): Promise<PreloginResponseData> {
  const res = await apiClient.post<ApiResponse<PreloginResponseData>>('/auth/prelogin', {
    email: email.trim().toLowerCase(),
  });
  if (!res.data.data?.vaultSalt) {
    throw new Error('Failed to retrieve authentication parameters');
  }
  return res.data.data;
}

export async function loginUser(data: { email: string; authHash: string }): Promise<User> {
  const res = await apiClient.post<ApiResponse<AuthResponseData>>('/auth/login', data);
  if (!res.data.data?.user) {
    throw new Error('Malformed response from server');
  }
  return res.data.data.user;
}

export async function registerUser(data: {
  name: string;
  email: string;
  authHash: string;
  vaultSalt: string;
}): Promise<User> {
  const res = await apiClient.post<ApiResponse<AuthResponseData>>('/auth/register', data);
  if (!res.data.data?.user) {
    throw new Error('Malformed response from server');
  }
  return res.data.data.user;
}

export async function logoutUser(): Promise<void> {
  await apiClient.post<ApiResponse<MessageResponseData>>('/auth/logout');
}

export async function getCurrentUser(): Promise<User> {
  const res = await apiClient.get<ApiResponse<AuthResponseData>>('/auth/me');
  if (!res.data.data?.user) {
    throw new Error('Failed to fetch user profile');
  }
  return res.data.data.user;
}

export async function updateUserProfile(data: { name: string }): Promise<User> {
  const res = await apiClient.put<ApiResponse<AuthResponseData>>('/users/me', data);
  if (!res.data.data?.user) {
    throw new Error('Failed to update user profile');
  }
  return res.data.data.user;
}

import { apiClient } from '../../../services/api';
import { Folder } from '../../../types';
import { ApiResponse } from '@vault/shared';

export async function fetchFolders(): Promise<Folder[]> {
  const res = await apiClient.get<ApiResponse<{ folders: Folder[] }>>('/folders');
  return res.data.data?.folders || [];
}

export async function createFolderApi(data: { name: string }): Promise<Folder> {
  const res = await apiClient.post<ApiResponse<{ folder: Folder }>>('/folders', data);
  if (!res.data.data?.folder) {
    throw new Error('Failed to create folder');
  }
  return res.data.data.folder;
}

export async function updateFolderApi(id: string, data: { name: string }): Promise<Folder> {
  const res = await apiClient.put<ApiResponse<{ folder: Folder }>>(`/folders/${id}`, data);
  if (!res.data.data?.folder) {
    throw new Error('Failed to update folder');
  }
  return res.data.data.folder;
}

export async function deleteFolderApi(id: string): Promise<void> {
  await apiClient.delete<ApiResponse<{ message: string }>>(`/folders/${id}`);
}

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchVaultItems,
  createVaultItemApi,
  updateVaultItemApi,
  deleteVaultItemApi,
  addFavoriteApi,
  removeFavoriteApi,
  VaultQueryParams,
  CreateVaultItemPayload,
  UpdateVaultItemPayload,
} from '../services/vaultApi';
import {
  fetchFolders,
  createFolderApi,
  updateFolderApi,
  deleteFolderApi,
} from '../services/folderApi';
import { useAuthStore } from '../../../stores/authStore';
import { useVaultStore } from '../stores/useVaultStore';

export const VAULT_ITEMS_QUERY_KEY = ['vault_items'];
export const FOLDERS_QUERY_KEY = ['folders'];

export function useVaultData(params?: VaultQueryParams) {
  const { user } = useAuthStore();
  const setFolders = useVaultStore((state) => state.setFolders);

  const itemsQuery = useQuery({
    queryKey: [...VAULT_ITEMS_QUERY_KEY, user?.id, params],
    queryFn: () => fetchVaultItems(params),
    enabled: !!user?.id,
  });

  const foldersQuery = useQuery({
    queryKey: [...FOLDERS_QUERY_KEY, user?.id],
    queryFn: async () => {
      const data = await fetchFolders();
      setFolders(data);
      return data;
    },
    enabled: !!user?.id,
  });

  return {
    items: itemsQuery.data || [],
    folders: foldersQuery.data || [],
    isLoadingItems: itemsQuery.isLoading,
    isLoadingFolders: foldersQuery.isLoading,
    error: itemsQuery.error || foldersQuery.error,
    refetchItems: itemsQuery.refetch,
    refetchFolders: foldersQuery.refetch,
  };
}

export function useVaultMutations() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  const invalidateVault = () => {
    queryClient.invalidateQueries({ queryKey: [...VAULT_ITEMS_QUERY_KEY, user?.id] });
    queryClient.invalidateQueries({ queryKey: [...FOLDERS_QUERY_KEY, user?.id] });
    queryClient.invalidateQueries({ queryKey: VAULT_ITEMS_QUERY_KEY });
    queryClient.invalidateQueries({ queryKey: FOLDERS_QUERY_KEY });
  };

  const createItemMutation = useMutation({
    mutationFn: (payload: CreateVaultItemPayload) => createVaultItemApi(payload),
    onSuccess: invalidateVault,
  });

  const updateItemMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateVaultItemPayload }) =>
      updateVaultItemApi(id, payload),
    onSuccess: invalidateVault,
  });

  const deleteItemMutation = useMutation({
    mutationFn: (id: string) => deleteVaultItemApi(id),
    onSuccess: invalidateVault,
  });

  const toggleFavoriteMutation = useMutation({
    mutationFn: ({ id, favorite }: { id: string; favorite: boolean }) =>
      favorite ? addFavoriteApi(id) : removeFavoriteApi(id),
    onSuccess: invalidateVault,
  });

  const createFolderMutation = useMutation({
    mutationFn: (data: { name: string }) => createFolderApi(data),
    onSuccess: invalidateVault,
  });

  const updateFolderMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: { name: string } }) =>
      updateFolderApi(id, data),
    onSuccess: invalidateVault,
  });

  const deleteFolderMutation = useMutation({
    mutationFn: (id: string) => deleteFolderApi(id),
    onSuccess: invalidateVault,
  });

  return {
    createItem: createItemMutation.mutateAsync,
    isCreatingItem: createItemMutation.isPending,
    updateItem: updateItemMutation.mutateAsync,
    isUpdatingItem: updateItemMutation.isPending,
    deleteItem: deleteItemMutation.mutateAsync,
    isDeletingItem: deleteItemMutation.isPending,
    toggleFavorite: toggleFavoriteMutation.mutateAsync,
    createFolder: createFolderMutation.mutateAsync,
    isCreatingFolder: createFolderMutation.isPending,
    updateFolder: updateFolderMutation.mutateAsync,
    isUpdatingFolder: updateFolderMutation.isPending,
    deleteFolder: deleteFolderMutation.mutateAsync,
    isDeletingFolder: deleteFolderMutation.isPending,
  };
}

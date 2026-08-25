import React, { useMemo } from 'react';
import { KeyRound, FolderLock, Share2, ShieldCheck } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { VaultHeader } from '../features/vault/components/VaultHeader';
import { VaultItemList } from '../features/vault/components/VaultItemList';
import { VaultItemModal } from '../features/vault/components/VaultItemModal';
import { VaultUnlockModal } from '../features/vault/components/VaultUnlockModal';
import { FolderManagerModal } from '../features/vault/components/FolderManagerModal';
import { ShareModal } from '../features/sharing/components/ShareModal';
import { useVaultStore } from '../features/vault/stores/useVaultStore';
import { useVaultData } from '../features/vault/hooks/useVaultData';

export const VaultPage: React.FC = () => {
  const { searchQuery, activeFolderId, isFavoriteOnly, activeType } = useVaultStore();

  // Server-side search and filters query
  const queryParams = useMemo(() => {
    return {
      search: searchQuery.trim() || undefined,
      folderId: activeFolderId || undefined,
      favorite: isFavoriteOnly ? true : undefined,
      type: activeType !== 'ALL' ? activeType : undefined,
    };
  }, [searchQuery, activeFolderId, isFavoriteOnly, activeType]);

  const { items, folders, isLoadingItems, refetchItems } = useVaultData(queryParams);

  const totalCount = items.length;
  const favoriteCount = useMemo(() => items.filter((i) => i.favorite).length, [items]);

  const stats = [
    { title: 'Total Items', count: totalCount.toString(), icon: KeyRound, change: 'In active view' },
    { title: 'Folders', count: folders.length.toString(), icon: FolderLock, change: 'Organized folders' },
    { title: 'Favorites', count: favoriteCount.toString(), icon: Share2, change: 'Starred items' },
    { title: 'Security', count: 'AES-256', icon: ShieldCheck, change: 'GCM Authenticated' },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {stat.title}
                </CardTitle>
                <Icon className="w-4 h-4 text-slate-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-900">{stat.count}</div>
                <p className="text-xs text-slate-500 mt-1">{stat.change}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Vault Header with Live Server Search & Filters */}
      <VaultHeader itemCount={totalCount} />

      {/* Vault Items Table */}
      <VaultItemList
        items={items}
        isLoading={isLoadingItems}
        onRefresh={() => refetchItems()}
      />

      {/* Modals */}
      <VaultItemModal />
      <VaultUnlockModal />
      <FolderManagerModal />
      <ShareModal />
    </div>
  );
};

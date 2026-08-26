import React, { useState, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { VaultHeader, SortOption } from '../features/vault/components/VaultHeader';
import { VaultItemList } from '../features/vault/components/VaultItemList';
import { DashboardView } from '../features/vault/components/DashboardView';
import { VaultItemModal } from '../features/vault/components/VaultItemModal';
import { VaultUnlockModal } from '../features/vault/components/VaultUnlockModal';
import { FolderManagerModal } from '../features/vault/components/FolderManagerModal';
import { ShareModal } from '../features/sharing/components/ShareModal';
import { useVaultStore } from '../features/vault/stores/useVaultStore';
import { useVaultData } from '../features/vault/hooks/useVaultData';

export const VaultPage: React.FC = () => {
  const location = useLocation();
  const isDashboardView = location.search.includes('view=dashboard');

  const {
    searchQuery,
    activeFolderId,
    isFavoriteOnly,
    activeType,
  } = useVaultStore();

  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [sortBy, setSortBy] = useState<SortOption>('UPDATED_DESC');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Server-side search and filters query
  const queryParams = useMemo(() => {
    return {
      search: searchQuery.trim() || undefined,
      folderId: activeFolderId || undefined,
      favorite: isFavoriteOnly ? true : undefined,
      type: activeType !== 'ALL' ? activeType : undefined,
    };
  }, [searchQuery, activeFolderId, isFavoriteOnly, activeType]);

  const { items: rawItems, isLoadingItems, refetchItems } = useVaultData(queryParams);

  // Client-side sorting
  const items = useMemo(() => {
    const list = [...rawItems];
    switch (sortBy) {
      case 'TITLE_ASC':
        return list.sort((a, b) => a.title.localeCompare(b.title));
      case 'TITLE_DESC':
        return list.sort((a, b) => b.title.localeCompare(a.title));
      case 'CREATED_DESC':
        return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      case 'UPDATED_DESC':
      default:
        return list.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    }
  }, [rawItems, sortBy]);

  const totalCount = rawItems.length;

  const handleSelectToggle = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSelectAllToggle = () => {
    if (selectedIds.length === items.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(items.map((i) => i.id));
    }
  };

  return (
    <div className="h-full flex flex-col bg-white select-none min-w-0">
      {/* ========================================================================= */}
      {/* 1. DASHBOARD VIEW (When ?view=dashboard) */}
      {/* ========================================================================= */}
      {isDashboardView ? (
        <div className="flex-1 overflow-y-auto">
          <DashboardView />
        </div>
      ) : (
        /* ========================================================================= */
        /* 2. ALL PASSWORDS / ALL ITEMS DENSE LIST VIEW */
        /* ========================================================================= */
        <div className="flex-1 flex flex-col min-h-0">
          {/* Compact Toolbar Header */}
          <div className="px-4 pt-4 bg-white">
            <VaultHeader
              itemCount={totalCount}
              viewMode={viewMode}
              onToggleViewMode={setViewMode}
              sortBy={sortBy}
              onSortChange={setSortBy}
              onSelectAllToggle={handleSelectAllToggle}
              isAllSelected={selectedIds.length > 0 && selectedIds.length === items.length}
              selectedCount={selectedIds.length}
            />
          </div>

          {/* Scrollable Item Rows */}
          <div className="flex-1 overflow-y-auto">
            <VaultItemList
              items={items}
              isLoading={isLoadingItems}
              onRefresh={() => refetchItems()}
              viewMode={viewMode}
              selectedIds={selectedIds}
              onSelectToggle={handleSelectToggle}
            />
          </div>
        </div>
      )}

      {/* Persistent Modals */}
      <VaultItemModal />
      <VaultUnlockModal />
      <FolderManagerModal />
      <ShareModal />
    </div>
  );
};

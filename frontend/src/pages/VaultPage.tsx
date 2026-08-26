import React, { useState, useMemo } from 'react';
import { useLocation, Link } from 'react-router-dom';
import {
  KeyRound,
  FolderLock,
  ShieldCheck,
  Lock,
  Star,
  Plus,
  ArrowRight,
  Folder as FolderIcon,
} from 'lucide-react';
import { VaultHeader, SortOption } from '../features/vault/components/VaultHeader';
import { VaultItemList } from '../features/vault/components/VaultItemList';
import { VaultItemModal } from '../features/vault/components/VaultItemModal';
import { VaultUnlockModal } from '../features/vault/components/VaultUnlockModal';
import { FolderManagerModal } from '../features/vault/components/FolderManagerModal';
import { ShareModal } from '../features/sharing/components/ShareModal';
import { useVaultStore } from '../features/vault/stores/useVaultStore';
import { useVaultData } from '../features/vault/hooks/useVaultData';
import { usePasswordHealth } from '../features/security/hooks/usePasswordHealth';

export const VaultPage: React.FC = () => {
  const location = useLocation();
  const isDashboardView = location.search.includes('view=dashboard');

  const {
    searchQuery,
    activeFolderId,
    isFavoriteOnly,
    activeType,
    isUnlocked,
    openItemModal,
    openFolderModal,
    openUnlockModal,
    setActiveFolderId,
    setIsFavoriteOnly,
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

  const { items: rawItems, folders, isLoadingItems, refetchItems } = useVaultData(queryParams);
  const { summary: healthSummary } = usePasswordHealth();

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
  const loginCount = useMemo(() => rawItems.filter((i) => i.type === 'LOGIN').length, [rawItems]);
  const favoriteCount = useMemo(() => rawItems.filter((i) => i.favorite).length, [rawItems]);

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

  // Top Dashboard Summary Cards
  const stats = [
    {
      title: 'Total Items',
      count: totalCount.toString(),
      icon: KeyRound,
      change: 'Stored in vault',
    },
    {
      title: 'Passwords',
      count: loginCount.toString(),
      icon: Lock,
      change: 'Active credentials',
    },
    {
      title: 'Favorites',
      count: favoriteCount.toString(),
      icon: Star,
      change: 'Starred items',
    },
    {
      title: 'Security Score',
      count: isUnlocked ? `${healthSummary.overallScore}%` : 'Locked',
      icon: ShieldCheck,
      change: isUnlocked ? `${healthSummary.scoreStatus} health` : 'Unlock to view',
    },
  ];

  return (
    <div className="h-full flex flex-col bg-white select-none">
      {/* ========================================================================= */}
      {/* 1. DASHBOARD VIEW (When ?view=dashboard) */}
      {/* ========================================================================= */}
      {isDashboardView ? (
        <div className="p-4 sm:p-6 space-y-5 max-w-6xl mx-auto w-full">
          {/* Dashboard Header */}
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h1 className="text-base font-bold text-slate-800">
                Dashboard Overview
              </h1>
              <p className="text-xs text-slate-500">
                Vault security metrics, categorized credentials, and quick access.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={openFolderModal}
                className="h-7 px-2.5 bg-white hover:bg-slate-50 border border-slate-300 rounded text-xs font-medium text-slate-700 inline-flex items-center gap-1.5"
              >
                <FolderLock className="w-3.5 h-3.5 text-amber-500" />
                <span>Folders</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!isUnlocked) {
                    openUnlockModal();
                  } else {
                    openItemModal(null, 'create');
                  }
                }}
                className="h-7 px-3 bg-[#1a4fd4] hover:bg-blue-700 text-white rounded text-xs font-semibold inline-flex items-center gap-1 shadow-xs"
              >
                <Plus className="w-3.5 h-3.5 font-bold" />
                <span>New Item</span>
              </button>
            </div>
          </div>

          {/* Metric Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.title}
                  className="p-3.5 bg-slate-50/70 border border-slate-200 rounded-lg space-y-1"
                >
                  <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                    <span>{stat.title}</span>
                    <Icon className="w-4 h-4 text-slate-400" />
                  </div>
                  <div className="text-xl font-bold text-slate-900">{stat.count}</div>
                  <p className="text-[11px] text-slate-400">{stat.change}</p>
                </div>
              );
            })}
          </div>

          {/* 2-Column Section */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2">
            {/* Recent Items List */}
            <div className="lg:col-span-8 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">
                  Recent Credentials
                </span>
                <Link
                  to="/vault"
                  className="text-xs text-[#1a4fd4] hover:underline font-medium flex items-center gap-1"
                >
                  <span>View all</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <VaultItemList
                  items={items.slice(0, 6)}
                  isLoading={isLoadingItems}
                  onRefresh={() => refetchItems()}
                  viewMode="list"
                />
              </div>
            </div>

            {/* Folder & Security Summary */}
            <div className="lg:col-span-4 space-y-4">
              {/* Folder Summary */}
              <div className="p-3.5 bg-slate-50/70 border border-slate-200 rounded-lg space-y-2">
                <div className="flex items-center justify-between pb-1.5 border-b border-slate-200">
                  <span className="text-xs font-bold text-slate-800">Folders</span>
                  <button
                    type="button"
                    onClick={openFolderModal}
                    className="text-xs text-[#1a4fd4] hover:underline font-medium"
                  >
                    Manage
                  </button>
                </div>

                {folders.length === 0 ? (
                  <p className="text-xs text-slate-400 py-1">No folders created yet.</p>
                ) : (
                  <div className="space-y-1">
                    {folders.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          setIsFavoriteOnly(false);
                          setActiveFolderId(f.id);
                        }}
                        className="w-full flex items-center justify-between py-1 px-1.5 rounded text-xs text-slate-700 hover:bg-slate-200/50 text-left transition-colors"
                      >
                        <div className="flex items-center gap-1.5 truncate">
                          <FolderIcon className="w-3 h-3 text-blue-500 shrink-0" />
                          <span className="truncate">{f.name}</span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {f.itemCount}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Password Health Card */}
              <div className="p-3.5 bg-blue-50/50 border border-blue-200 rounded-lg space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#1a4fd4]">
                  <ShieldCheck className="w-4 h-4 text-[#1a4fd4]" />
                  <span>Password Health Status</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {isUnlocked
                    ? `Vault health score is ${healthSummary.overallScore}%. Evaluate weak and reused passwords.`
                    : 'Unlock your vault to perform zero-knowledge password health analysis.'}
                </p>
                <Link to="/security">
                  <button
                    type="button"
                    className="h-7 px-3 bg-[#1a4fd4] hover:bg-blue-700 text-white rounded text-xs font-medium w-full flex items-center justify-center gap-1 transition-colors mt-1"
                  >
                    <span>Open Health Report</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ========================================================================= */
        /* 2. ALL PASSWORDS / ALL ITEMS DENSE LIST VIEW */
        /* ========================================================================= */
        <div className="flex-1 flex flex-col min-h-0">
          {/* Compact Toolbar Header */}
          <div className="px-3 pt-3 bg-white">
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

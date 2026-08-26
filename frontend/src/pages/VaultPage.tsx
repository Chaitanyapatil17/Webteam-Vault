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
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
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

  // Top Dashboard Summary Cards
  const stats = [
    {
      title: 'Total Items',
      count: totalCount.toString(),
      icon: KeyRound,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      change: 'Encrypted in vault',
    },
    {
      title: 'Passwords',
      count: loginCount.toString(),
      icon: Lock,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
      change: 'Login credentials',
    },
    {
      title: 'Favorites',
      count: favoriteCount.toString(),
      icon: Star,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
      change: 'Quick access items',
    },
    {
      title: 'Security Score',
      count: isUnlocked ? `${healthSummary.overallScore}%` : 'Locked',
      icon: ShieldCheck,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
      change: isUnlocked ? `${healthSummary.scoreStatus} health` : 'Unlock to view',
    },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* ========================================================================= */}
      {/* 1. DASHBOARD VIEW (When ?view=dashboard) */}
      {/* ========================================================================= */}
      {isDashboardView ? (
        <div className="space-y-6">
          {/* Dashboard Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                Dashboard
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Overview of your vault security, categorized credentials, and quick actions.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={openFolderModal}
                className="gap-1.5 text-xs font-semibold"
              >
                <FolderLock className="w-4 h-4 text-amber-500" />
                <span>Manage Folders</span>
              </Button>

              <Button
                size="sm"
                onClick={() => {
                  if (!isUnlocked) {
                    openUnlockModal();
                  } else {
                    openItemModal(null, 'create');
                  }
                }}
                className="gap-1.5 shadow-sm bg-blue-600 hover:bg-blue-700 text-xs font-semibold px-3.5"
              >
                <Plus className="w-4 h-4" />
                <span>New Credential</span>
              </Button>
            </div>
          </div>

          {/* Metric Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <Card key={stat.title} className="border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                  <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                    <CardTitle className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      {stat.title}
                    </CardTitle>
                    <div className={`p-2 rounded-xl ${stat.bgColor} ${stat.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-extrabold text-slate-900">{stat.count}</div>
                    <p className="text-xs text-slate-500 mt-1">{stat.change}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* 2-Column Dashboard Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Quick Access & Recent Items */}
            <div className="lg:col-span-8 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">
                  Recent Credentials ({items.slice(0, 5).length})
                </h3>
                <Link
                  to="/vault"
                  className="text-xs text-blue-600 hover:underline font-semibold flex items-center gap-1"
                >
                  <span>View All Items</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <VaultItemList
                items={items.slice(0, 5)}
                isLoading={isLoadingItems}
                onRefresh={() => refetchItems()}
                viewMode="list"
              />
            </div>

            {/* Side Organization & Security Widgets */}
            <div className="lg:col-span-4 space-y-6">
              {/* Folders Summary Widget */}
              <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <span className="text-xs font-bold text-slate-900">Folders</span>
                  <button
                    type="button"
                    onClick={openFolderModal}
                    className="text-xs text-blue-600 hover:underline font-semibold"
                  >
                    Manage
                  </button>
                </div>

                {folders.length === 0 ? (
                  <p className="text-xs text-slate-400 py-2">No folders created yet.</p>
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
                        className="w-full flex items-center justify-between p-2 rounded-xl text-xs text-slate-700 hover:bg-slate-50 transition-colors text-left"
                      >
                        <div className="flex items-center gap-2 truncate">
                          <FolderIcon className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                          <span className="truncate font-medium">{f.name}</span>
                        </div>
                        <span className="text-[11px] font-mono text-slate-400">
                          {f.itemCount}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Security Health Shortcut Widget */}
              <div className="p-5 bg-gradient-to-br from-blue-50/80 to-indigo-50/50 rounded-2xl border border-blue-200/70 space-y-3">
                <div className="flex items-center gap-2 text-blue-800 font-bold text-xs">
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  <span>Password Health Status</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {isUnlocked
                    ? `Your current vault health score is ${healthSummary.overallScore}%. Evaluate weak and duplicate passwords.`
                    : 'Unlock your vault to perform client-side password entropy and health audits.'}
                </p>
                <Link to="/security">
                  <Button size="sm" className="w-full gap-1.5 bg-blue-600 hover:bg-blue-700 text-xs font-semibold mt-1">
                    <span>Open Health Dashboard</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ========================================================================= */
        /* 2. ALL ITEMS / FOLDERS / FAVORITES LIST VIEW */
        /* ========================================================================= */
        <div className="space-y-6">
          {/* Summary Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <Card key={stat.title} className="border-slate-200 shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                    <CardTitle className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      {stat.title}
                    </CardTitle>
                    <div className={`p-2 rounded-xl ${stat.bgColor} ${stat.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-extrabold text-slate-900">{stat.count}</div>
                    <p className="text-xs text-slate-500 mt-1">{stat.change}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Vault Action Header & Filter Controls */}
          <VaultHeader
            itemCount={totalCount}
            viewMode={viewMode}
            onToggleViewMode={setViewMode}
            sortBy={sortBy}
            onSortChange={setSortBy}
          />

          {/* Items Display (List or Grid) */}
          <VaultItemList
            items={items}
            isLoading={isLoadingItems}
            onRefresh={() => refetchItems()}
            viewMode={viewMode}
          />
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

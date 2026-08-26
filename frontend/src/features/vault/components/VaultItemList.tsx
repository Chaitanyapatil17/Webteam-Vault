import React, { useState } from 'react';
import {
  KeyRound,
  Plus,
  SearchX,
  RotateCcw,
  Star,
  Copy,
  Check,
  ExternalLink,
  Share2,
  Folder as FolderIcon,
} from 'lucide-react';
import { VaultItem } from '../../../types';
import { VaultItemRow } from './VaultItemRow';
import { useVaultStore } from '../stores/useVaultStore';
import { useVaultMutations } from '../hooks/useVaultData';

interface VaultItemListProps {
  items: VaultItem[];
  isLoading: boolean;
  onRefresh: () => void;
  viewMode?: 'list' | 'grid';
  selectedIds?: string[];
  onSelectToggle?: (id: string) => void;
}

export const VaultItemList: React.FC<VaultItemListProps> = ({
  items,
  isLoading,
  viewMode = 'list',
  selectedIds = [],
  onSelectToggle,
}) => {
  const {
    searchQuery,
    activeFolderId,
    isFavoriteOnly,
    activeType,
    isUnlocked,
    openItemModal,
    openShareModal,
    openUnlockModal,
    clearFilters,
  } = useVaultStore();

  const { toggleFavorite } = useVaultMutations();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const isFiltered = !!searchQuery.trim() || !!activeFolderId || isFavoriteOnly || activeType !== 'ALL';

  const handleCopyUser = async (e: React.MouseEvent, item: VaultItem) => {
    e.stopPropagation();
    if (!item.username) return;
    await navigator.clipboard.writeText(item.username);
    setCopiedId(`user-${item.id}`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getAvatarBg = (title: string) => {
    const colors = [
      'bg-emerald-600',
      'bg-blue-600',
      'bg-indigo-600',
      'bg-purple-600',
      'bg-teal-600',
      'bg-amber-600',
    ];
    let hash = 0;
    for (let i = 0; i < title.length; i++) {
      hash = title.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  if (isLoading) {
    return (
      <div className="bg-white border-t border-slate-100 p-16 text-center">
        <div className="w-8 h-8 border-2 border-[#1a4fd4] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm text-slate-500 font-medium">Loading credentials...</p>
      </div>
    );
  }

  // Filtered Empty State
  if (items.length === 0 && isFiltered) {
    return (
      <div className="bg-white border-t border-slate-100 p-16 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
          <SearchX className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h3 className="text-base font-bold text-slate-900">No matching credentials found</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto">
            No vault items match your current search query or active filter criteria.
          </p>
        </div>
        <button
          type="button"
          onClick={clearFilters}
          className="h-8.5 px-4 bg-white hover:bg-slate-50 border border-slate-300 rounded text-sm font-medium text-slate-700 inline-flex items-center gap-2 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Clear Filters</span>
        </button>
      </div>
    );
  }

  // Vault Empty State (Brand New User)
  if (items.length === 0) {
    return (
      <div className="bg-white border-t border-slate-100 p-16 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#1a4fd4] flex items-center justify-center mx-auto">
          <KeyRound className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h3 className="text-base font-bold text-slate-900">No passwords yet</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto">
            Add your first password to securely store your credentials in your Webteam Vault.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (!isUnlocked) {
              openUnlockModal();
            } else {
              openItemModal(null, 'create');
            }
          }}
          className="h-9 px-4 bg-[#1a4fd4] hover:bg-blue-700 text-white rounded text-sm font-semibold inline-flex items-center gap-2 shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4 font-bold" />
          <span>+ Add Password</span>
        </button>
      </div>
    );
  }

  // GRID CARDS VIEW
  if (viewMode === 'grid') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
        {items.map((item) => (
          <div
            key={item.id}
            onClick={() => openItemModal(item, 'view')}
            className={`p-4 bg-white rounded-lg border border-slate-200 hover:border-blue-300 hover:shadow-xs transition-all cursor-pointer space-y-3 group border-l-2 ${
              selectedIds.includes(item.id)
                ? 'border-l-[#1a4fd4] bg-blue-50/30'
                : 'border-l-transparent hover:border-l-[#1a4fd4]'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-full text-white font-bold text-sm flex items-center justify-center shrink-0 ${getAvatarBg(
                    item.title
                  )}`}
                >
                  {item.title.trim().charAt(0).toUpperCase() || 'V'}
                </div>
                <div className="min-w-0">
                  <h4 className="font-semibold text-sm sm:text-base text-slate-900 truncate">
                    {item.title}
                  </h4>
                  <span className="text-xs sm:text-sm text-slate-400 truncate block font-mono mt-0.5">
                    {item.username || item.websiteUrl || 'No username'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFavorite({ id: item.id, favorite: !item.favorite });
                }}
                className="p-1 text-slate-300 hover:text-amber-400 transition-colors"
              >
                <Star
                  className={`w-4 h-4 ${
                    item.favorite ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                  }`}
                />
              </button>
            </div>

            {/* Card Footer */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-400">
              {item.folder ? (
                <span className="flex items-center gap-1.5 text-slate-600 truncate max-w-[140px]">
                  <FolderIcon className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                  <span className="truncate">{item.folder.name}</span>
                </span>
              ) : (
                <span>Unfiled</span>
              )}

              <div className="flex items-center gap-1.5">
                {item.username && (
                  <button
                    type="button"
                    onClick={(e) => handleCopyUser(e, item)}
                    className="p-1.5 text-slate-400 hover:text-blue-600 rounded transition-colors"
                    title="Copy username"
                  >
                    {copiedId === `user-${item.id}` ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    openShareModal(item);
                  }}
                  className="p-1.5 text-slate-400 hover:text-indigo-600 rounded transition-colors"
                  title="Share item"
                >
                  <Share2 className="w-3.5 h-3.5" />
                </button>
                {item.websiteUrl && (
                  <a
                    href={item.websiteUrl.startsWith('http') ? item.websiteUrl : `https://${item.websiteUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="p-1.5 text-slate-400 hover:text-blue-600 rounded transition-colors"
                    title="Launch website"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // DENSE LIST VIEW (Default)
  return (
    <div className="divide-y divide-slate-100 bg-white">
      {items.map((item) => (
        <VaultItemRow
          key={item.id}
          item={item}
          isSelected={selectedIds.includes(item.id)}
          onSelectToggle={onSelectToggle}
        />
      ))}
    </div>
  );
};

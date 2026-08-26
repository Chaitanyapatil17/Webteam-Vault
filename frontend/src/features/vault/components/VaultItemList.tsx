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
      <div className="bg-white border-t border-slate-100 p-12 text-center">
        <div className="w-6 h-6 border-2 border-[#1a4fd4] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
        <p className="text-xs text-slate-500 font-medium">Loading credentials...</p>
      </div>
    );
  }

  // Filtered Empty State
  if (items.length === 0 && isFiltered) {
    return (
      <div className="bg-white border-t border-slate-100 p-12 text-center space-y-3">
        <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
          <SearchX className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-slate-900">No matching credentials found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            No vault items match your current search query or active filter criteria.
          </p>
        </div>
        <button
          type="button"
          onClick={clearFilters}
          className="h-7 px-3 bg-white hover:bg-slate-50 border border-slate-300 rounded text-xs font-medium text-slate-700 inline-flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Clear Filters</span>
        </button>
      </div>
    );
  }

  // Vault Empty State (Brand New User)
  if (items.length === 0) {
    return (
      <div className="bg-white border-t border-slate-100 p-12 text-center space-y-3">
        <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1a4fd4] flex items-center justify-center mx-auto">
          <KeyRound className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-slate-900">Your Vault is empty</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Add your first credential, secure note, card, or identity to begin storing encrypted data.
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
          className="h-7 px-3.5 bg-[#1a4fd4] hover:bg-blue-700 text-white rounded text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs"
        >
          <Plus className="w-3.5 h-3.5 font-bold" />
          <span>Add First Item</span>
        </button>
      </div>
    );
  }

  // GRID CARDS VIEW
  if (viewMode === 'grid') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-3">
        {items.map((item) => (
          <div
            key={item.id}
            onClick={() => openItemModal(item, 'view')}
            className={`p-3 bg-white rounded-lg border border-slate-200 hover:border-blue-300 hover:shadow-xs transition-all cursor-pointer space-y-2 group border-l-2 ${
              selectedIds.includes(item.id)
                ? 'border-l-[#1a4fd4] bg-blue-50/30'
                : 'border-l-transparent hover:border-l-[#1a4fd4]'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-7 h-7 rounded-full text-white font-bold text-xs flex items-center justify-center shrink-0 ${getAvatarBg(
                    item.title
                  )}`}
                >
                  {item.title.trim().charAt(0).toUpperCase() || 'V'}
                </div>
                <div className="min-w-0">
                  <h4 className="font-semibold text-xs text-slate-900 truncate">
                    {item.title}
                  </h4>
                  <span className="text-[11px] text-slate-400 truncate block font-mono">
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
                  className={`w-3.5 h-3.5 ${
                    item.favorite ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                  }`}
                />
              </button>
            </div>

            {/* Card Footer */}
            <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[11px] text-slate-400">
              {item.folder ? (
                <span className="flex items-center gap-1 text-slate-600 truncate max-w-[120px]">
                  <FolderIcon className="w-3 h-3 text-blue-500 shrink-0" />
                  <span className="truncate">{item.folder.name}</span>
                </span>
              ) : (
                <span>Unfiled</span>
              )}

              <div className="flex items-center gap-1">
                {item.username && (
                  <button
                    type="button"
                    onClick={(e) => handleCopyUser(e, item)}
                    className="p-1 text-slate-400 hover:text-blue-600 rounded transition-colors"
                    title="Copy username"
                  >
                    {copiedId === `user-${item.id}` ? (
                      <Check className="w-3 h-3 text-emerald-600" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    openShareModal(item);
                  }}
                  className="p-1 text-slate-400 hover:text-indigo-600 rounded transition-colors"
                  title="Share item"
                >
                  <Share2 className="w-3 h-3" />
                </button>
                {item.websiteUrl && (
                  <a
                    href={item.websiteUrl.startsWith('http') ? item.websiteUrl : `https://${item.websiteUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="p-1 text-slate-400 hover:text-blue-600 rounded transition-colors"
                    title="Launch website"
                  >
                    <ExternalLink className="w-3 h-3" />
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

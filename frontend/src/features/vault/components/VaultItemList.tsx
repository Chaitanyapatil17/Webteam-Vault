import React, { useState } from 'react';
import {
  KeyRound,
  Plus,
  SearchX,
  RotateCcw,
  Lock,
  FileText,
  CreditCard,
  User as UserIcon,
  Star,
  Copy,
  Check,
  ExternalLink,
  Share2,
  Folder as FolderIcon,
} from 'lucide-react';
import { VaultItem } from '../../../types';
import { VaultItemRow } from './VaultItemRow';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { useVaultStore } from '../stores/useVaultStore';
import { useVaultMutations } from '../hooks/useVaultData';

interface VaultItemListProps {
  items: VaultItem[];
  isLoading: boolean;
  onRefresh: () => void;
  viewMode?: 'list' | 'grid';
}

export const VaultItemList: React.FC<VaultItemListProps> = ({
  items,
  isLoading,
  viewMode = 'list',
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

  const getItemIcon = (type: VaultItem['type']) => {
    switch (type) {
      case 'LOGIN':
        return <Lock className="w-4 h-4 text-blue-600" />;
      case 'SECURE_NOTE':
        return <FileText className="w-4 h-4 text-amber-600" />;
      case 'CARD':
        return <CreditCard className="w-4 h-4 text-emerald-600" />;
      case 'IDENTITY':
        return <UserIcon className="w-4 h-4 text-purple-600" />;
      default:
        return <Lock className="w-4 h-4 text-slate-500" />;
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center shadow-sm">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-xs text-slate-500 font-medium">Loading vault credentials...</p>
      </div>
    );
  }

  // Filtered Empty State
  if (items.length === 0 && isFiltered) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-14 text-center space-y-4 shadow-sm">
        <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
          <SearchX className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h3 className="text-base font-bold text-slate-900">No matching credentials found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            No vault items match your current search query or active filter criteria.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={clearFilters}
          className="gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Clear Search & Filters</span>
        </Button>
      </div>
    );
  }

  // Vault Empty State (Brand New User)
  if (items.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-14 text-center space-y-4 shadow-sm">
        <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
          <KeyRound className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h3 className="text-base font-bold text-slate-900">Your Vault is empty</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Add your first login credential, secure note, payment card, or identity to begin storing encrypted data.
          </p>
        </div>
        <Button
          onClick={() => {
            if (!isUnlocked) {
              openUnlockModal();
            } else {
              openItemModal(null, 'create');
            }
          }}
          className="gap-1.5 shadow-sm bg-blue-600 hover:bg-blue-700 font-semibold text-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Add First Item</span>
        </Button>
      </div>
    );
  }

  // GRID CARDS VIEW
  if (viewMode === 'grid') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => (
          <div
            key={item.id}
            onClick={() => openItemModal(item, 'view')}
            className="p-4 bg-white rounded-2xl border border-slate-200 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer space-y-3 group"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0">
                  {getItemIcon(item.type)}
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-sm text-slate-900 truncate">
                    {item.title}
                  </h4>
                  {item.websiteUrl && (
                    <span className="text-[11px] text-slate-400 truncate block">
                      {item.websiteUrl.replace(/^https?:\/\//, '')}
                    </span>
                  )}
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

            {/* Username / Details snippet */}
            <div className="p-2.5 bg-slate-50 rounded-xl flex items-center justify-between text-xs text-slate-700">
              <span className="truncate font-mono">
                {item.username || 'No username'}
              </span>
              {item.username && (
                <button
                  type="button"
                  onClick={(e) => handleCopyUser(e, item)}
                  className="p-1 text-slate-400 hover:text-blue-600 rounded transition-colors"
                  title="Copy username"
                >
                  {copiedId === `user-${item.id}` ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              )}
            </div>

            {/* Card Footer */}
            <div className="flex items-center justify-between pt-1 text-[11px] text-slate-400">
              {item.folder ? (
                <Badge variant="secondary" className="text-[10px] py-0 gap-1 font-normal">
                  <FolderIcon className="w-2.5 h-2.5 text-blue-500" />
                  <span>{item.folder.name}</span>
                </Badge>
              ) : (
                <span>Unfiled</span>
              )}

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    openShareModal(item);
                  }}
                  className="p-1 text-slate-400 hover:text-indigo-600 rounded transition-colors"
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
                    className="p-1 text-slate-400 hover:text-blue-600 rounded transition-colors"
                    title="Launch URL"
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

  // TABLE / LIST VIEW
  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[680px]">
          <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider">
            <tr>
              <th className="py-3 pl-4 pr-2 w-10 text-center">★</th>
              <th className="py-3 px-3">Title & Domain</th>
              <th className="py-3 px-3">Username / Account</th>
              <th className="py-3 px-3">Folder</th>
              <th className="py-3 px-3">Last Modified</th>
              <th className="py-3 pl-3 pr-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((item) => (
              <VaultItemRow key={item.id} item={item} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

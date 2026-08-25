import React from 'react';
import { KeyRound, Plus, SearchX, RotateCcw } from 'lucide-react';
import { VaultItem } from '../../../types';
import { VaultItemRow } from './VaultItemRow';
import { Button } from '../../../components/ui/Button';
import { useVaultStore } from '../stores/useVaultStore';

interface VaultItemListProps {
  items: VaultItem[];
  isLoading: boolean;
  onRefresh: () => void;
}

export const VaultItemList: React.FC<VaultItemListProps> = ({
  items,
  isLoading,
}) => {
  const {
    searchQuery,
    activeFolderId,
    isFavoriteOnly,
    activeType,
    isUnlocked,
    openItemModal,
    openUnlockModal,
    clearFilters,
  } = useVaultStore();

  const isFiltered = !!searchQuery.trim() || !!activeFolderId || isFavoriteOnly || activeType !== 'ALL';

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-sm">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm text-slate-500 font-medium">Loading vault credentials...</p>
      </div>
    );
  }

  // Filtered Empty State
  if (items.length === 0 && isFiltered) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-12 text-center space-y-4 shadow-sm">
        <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
          <SearchX className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h3 className="text-base font-bold text-slate-900">No matching items found</h3>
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
      <div className="bg-white rounded-xl border border-slate-200 p-12 text-center space-y-4 shadow-sm">
        <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
          <KeyRound className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h3 className="text-base font-bold text-slate-900">Your Vault is empty</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Add your first login credential, secure note, card, or identity to begin storing encrypted data.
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
          className="gap-1.5 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Add First Item</span>
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
      {/* Clean horizontal scroll wrapper for responsive table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[640px]">
          <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider">
            <tr>
              <th className="py-3 pl-4 pr-2 w-10 text-center">★</th>
              <th className="py-3 px-3">Title</th>
              <th className="py-3 px-3">Username / Details</th>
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

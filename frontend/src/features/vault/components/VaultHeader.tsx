import React from 'react';
import {
  Search,
  Plus,
  FolderPlus,
  Star,
  Lock,
  Unlock,
  KeyRound,
  FileText,
  CreditCard,
  User as UserIcon,
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { VaultItemType } from '../../../types';
import { useVaultStore } from '../stores/useVaultStore';

interface VaultHeaderProps {
  itemCount: number;
}

export const VaultHeader: React.FC<VaultHeaderProps> = ({ itemCount }) => {
  const {
    searchQuery,
    setSearchQuery,
    activeType,
    setActiveType,
    isFavoriteOnly,
    setIsFavoriteOnly,
    isUnlocked,
    openItemModal,
    openFolderModal,
    openUnlockModal,
    lockVault,
  } = useVaultStore();

  const typeOptions: { label: string; value: VaultItemType | 'ALL'; icon: React.ComponentType<{ className?: string }> }[] = [
    { label: 'All Items', value: 'ALL', icon: KeyRound },
    { label: 'Logins', value: 'LOGIN', icon: Lock },
    { label: 'Notes', value: 'SECURE_NOTE', icon: FileText },
    { label: 'Cards', value: 'CARD', icon: CreditCard },
    { label: 'Identities', value: 'IDENTITY', icon: UserIcon },
  ];

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Vault</h1>
            <p className="text-xs text-slate-500">
              {itemCount} {itemCount === 1 ? 'item' : 'items'} stored with AES-256-GCM encryption
            </p>
          </div>

          {/* Vault Lock Status Indicator */}
          {isUnlocked ? (
            <button
              type="button"
              onClick={lockVault}
              title="Click to lock vault in memory"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-semibold hover:bg-emerald-100 transition-colors"
            >
              <Unlock className="w-3.5 h-3.5" />
              <span>Unlocked</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={openUnlockModal}
              title="Click to unlock vault"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-full text-xs font-semibold hover:bg-amber-100 transition-colors"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Locked</span>
            </button>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={openFolderModal}
            className="gap-1.5"
          >
            <FolderPlus className="w-4 h-4" />
            <span className="hidden sm:inline">Folders</span>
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
            className="gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>New Item</span>
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-white p-2.5 rounded-xl border border-slate-200 shadow-sm">
        {/* Search input with live server search query */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by title, username, website..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-slate-800 placeholder:text-slate-400"
          />
        </div>

        {/* Type Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0">
          {typeOptions.map((opt) => {
            const Icon = opt.icon;
            const isSelected = activeType === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setActiveType(opt.value)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-all whitespace-nowrap ${
                  isSelected
                    ? 'bg-blue-50 text-blue-700 font-semibold border border-blue-200'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{opt.label}</span>
              </button>
            );
          })}

          {/* Favorites filter toggle */}
          <button
            type="button"
            onClick={() => setIsFavoriteOnly(!isFavoriteOnly)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-all whitespace-nowrap ${
              isFavoriteOnly
                ? 'bg-amber-50 text-amber-700 font-semibold border border-amber-200'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${isFavoriteOnly ? 'fill-amber-500 text-amber-500' : ''}`} />
            <span>Favorites</span>
          </button>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import {
  Search,
  Plus,
  FolderPlus,
  Star,
  KeyRound,
  Lock,
  FileText,
  CreditCard,
  User as UserIcon,
  LayoutList,
  LayoutGrid,
  ArrowUpDown,
  Download,
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { VaultItemType } from '../../../types';
import { useVaultStore } from '../stores/useVaultStore';

export type SortOption = 'UPDATED_DESC' | 'TITLE_ASC' | 'TITLE_DESC' | 'CREATED_DESC';

interface VaultHeaderProps {
  itemCount: number;
  viewMode: 'list' | 'grid';
  onToggleViewMode: (mode: 'list' | 'grid') => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  onImportClick?: () => void;
}

export const VaultHeader: React.FC<VaultHeaderProps> = ({
  itemCount,
  viewMode,
  onToggleViewMode,
  sortBy,
  onSortChange,
  onImportClick,
}) => {
  const {
    searchQuery,
    setSearchQuery,
    activeType,
    setActiveType,
    isFavoriteOnly,
    setIsFavoriteOnly,
    activeFolderId,
    folders,
    isUnlocked,
    openItemModal,
    openFolderModal,
    openUnlockModal,
  } = useVaultStore();

  const typeOptions: { label: string; value: VaultItemType | 'ALL'; icon: React.ComponentType<{ className?: string }> }[] = [
    { label: 'All Items', value: 'ALL', icon: KeyRound },
    { label: 'Logins', value: 'LOGIN', icon: Lock },
    { label: 'Notes', value: 'SECURE_NOTE', icon: FileText },
    { label: 'Cards', value: 'CARD', icon: CreditCard },
    { label: 'Identities', value: 'IDENTITY', icon: UserIcon },
  ];

  const currentFolder = folders.find((f) => f.id === activeFolderId);
  const pageTitle = isFavoriteOnly
    ? 'Favorites'
    : currentFolder
    ? currentFolder.name
    : 'All Items';

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            {pageTitle}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {itemCount} {itemCount === 1 ? 'credential' : 'credentials'} stored with zero-knowledge AES-256-GCM
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {onImportClick && (
            <Button
              variant="outline"
              size="sm"
              onClick={onImportClick}
              className="gap-1.5 text-xs font-semibold text-slate-700 h-9"
            >
              <Download className="w-4 h-4 text-slate-500" />
              <span className="hidden sm:inline">Import</span>
            </Button>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={openFolderModal}
            className="gap-1.5 text-xs font-semibold text-slate-700 h-9"
          >
            <FolderPlus className="w-4 h-4 text-amber-500" />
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
            className="gap-1.5 shadow-sm bg-blue-600 hover:bg-blue-700 text-xs font-semibold h-9 px-3.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Item</span>
          </Button>
        </div>
      </div>

      {/* Filter and Control Bar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 bg-white p-2.5 rounded-2xl border border-slate-200 shadow-sm">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by title, username, website..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-slate-800 placeholder:text-slate-400"
          />
        </div>

        {/* Type Tabs & View Switcher */}
        <div className="flex items-center justify-between lg:justify-end gap-2 overflow-x-auto">
          {/* Type Filter Buttons */}
          <div className="flex items-center gap-1">
            {typeOptions.map((opt) => {
              const Icon = opt.icon;
              const isSelected = activeType === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setActiveType(opt.value)}
                  className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all whitespace-nowrap ${
                    isSelected
                      ? 'bg-blue-50 text-blue-700 border border-blue-200 shadow-xs'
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
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all whitespace-nowrap ${
                isFavoriteOnly
                  ? 'bg-amber-50 text-amber-700 border border-amber-200 shadow-xs'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${isFavoriteOnly ? 'fill-amber-500 text-amber-500' : ''}`} />
              <span>Favorites</span>
            </button>
          </div>

          <div className="h-5 w-px bg-slate-200 hidden sm:block mx-1" />

          {/* Sort Selector */}
          <div className="flex items-center gap-1">
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                className="h-8 pl-2 pr-6 text-xs font-medium rounded-lg border border-slate-200 bg-slate-50 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer appearance-none"
              >
                <option value="UPDATED_DESC">Recently Updated</option>
                <option value="TITLE_ASC">Title (A - Z)</option>
                <option value="TITLE_DESC">Title (Z - A)</option>
                <option value="CREATED_DESC">Date Created</option>
              </select>
              <ArrowUpDown className="w-3 h-3 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
              <button
                type="button"
                onClick={() => onToggleViewMode('list')}
                title="Table List View"
                className={`p-1 rounded-md transition-all ${
                  viewMode === 'list'
                    ? 'bg-white text-blue-600 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <LayoutList className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onToggleViewMode('grid')}
                title="Grid Cards View"
                className={`p-1 rounded-md transition-all ${
                  viewMode === 'grid'
                    ? 'bg-white text-blue-600 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

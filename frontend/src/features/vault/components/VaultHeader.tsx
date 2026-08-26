import React, { useState, useRef, useEffect } from 'react';
import {
  Plus,
  Download,
  Search,
  Filter,
  ChevronDown,
  ArrowUpDown,
  LayoutList,
  LayoutGrid,
  ChevronLeft,
  ChevronRight,
  FolderPlus,
  Trash2,
  Share2,
} from 'lucide-react';
import { useVaultStore } from '../stores/useVaultStore';

export type SortOption = 'UPDATED_DESC' | 'TITLE_ASC' | 'TITLE_DESC' | 'CREATED_DESC';

interface VaultHeaderProps {
  itemCount: number;
  viewMode: 'list' | 'grid';
  onToggleViewMode: (mode: 'list' | 'grid') => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  onImportClick?: () => void;
  selectedCount?: number;
  onSelectAllToggle?: () => void;
  isAllSelected?: boolean;
}

export const VaultHeader: React.FC<VaultHeaderProps> = ({
  itemCount,
  viewMode,
  onToggleViewMode,
  sortBy,
  onSortChange,
  onImportClick,
  onSelectAllToggle,
  isAllSelected = false,
}) => {
  const {
    searchQuery,
    setSearchQuery,
    isFavoriteOnly,
    activeFolderId,
    folders,
    isUnlocked,
    openItemModal,
    openFolderModal,
    openUnlockModal,
  } = useVaultStore();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [pageSize, setPageSize] = useState(50);

  const moreRef = useRef<HTMLDivElement>(null);
  const sortRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setIsMoreOpen(false);
      }
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setIsSortOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentFolder = folders.find((f) => f.id === activeFolderId);
  const pageTitle = isFavoriteOnly
    ? 'Favorites'
    : currentFolder
    ? currentFolder.name
    : 'All Passwords';

  return (
    <div className="space-y-3 select-none border-b border-slate-200 pb-3">
      {/* Title */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          {pageTitle}
        </h1>
      </div>

      {/* Compact Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        {/* Left Actions: Checkbox, Add, Import, More, Search, Filter */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Select All Checkbox */}
          <label className="flex items-center justify-center p-1 rounded hover:bg-slate-100 cursor-pointer mr-1">
            <input
              type="checkbox"
              checked={isAllSelected}
              onChange={onSelectAllToggle}
              className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-0 cursor-pointer"
            />
          </label>

          {/* Add Button */}
          <button
            type="button"
            onClick={() => {
              if (!isUnlocked) {
                openUnlockModal();
              } else {
                openItemModal(null, 'create');
              }
            }}
            className="h-8.5 px-4 bg-[#1a4fd4] hover:bg-blue-700 text-white font-semibold rounded flex items-center gap-1.5 shadow-xs transition-colors text-sm"
          >
            <Plus className="w-4 h-4 font-bold" />
            <span>Add</span>
          </button>

          {/* Import Button */}
          {onImportClick && (
            <button
              type="button"
              onClick={onImportClick}
              className="h-8.5 px-3.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-medium rounded flex items-center gap-1.5 transition-colors text-sm"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Import</span>
            </button>
          )}

          {/* More ▾ Button */}
          <div className="relative" ref={moreRef}>
            <button
              type="button"
              onClick={() => setIsMoreOpen(!isMoreOpen)}
              className="h-8.5 px-3.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-medium rounded flex items-center gap-1.5 transition-colors text-sm"
            >
              <span>More</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
            </button>

            {isMoreOpen && (
              <div className="absolute left-0 mt-1.5 w-48 bg-white rounded-lg shadow-xl border border-slate-200 py-1 text-slate-700 text-sm z-50 animate-in fade-in zoom-in-95 duration-100">
                <button
                  type="button"
                  onClick={() => {
                    openFolderModal();
                    setIsMoreOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left flex items-center gap-2 hover:bg-blue-50 transition-colors"
                >
                  <FolderPlus className="w-4 h-4 text-amber-500" />
                  <span>Manage Folders</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsMoreOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left flex items-center gap-2 hover:bg-blue-50 transition-colors text-slate-400 cursor-not-allowed"
                >
                  <Share2 className="w-4 h-4 text-indigo-500" />
                  <span>Batch Share</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsMoreOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left flex items-center gap-2 hover:bg-rose-50 text-rose-600 transition-colors"
                >
                  <Trash2 className="w-4 h-4 text-rose-500" />
                  <span>Batch Move to Trash</span>
                </button>
              </div>
            )}
          </div>

          {/* Search Toggle Icon */}
          <button
            type="button"
            onClick={() => setIsSearchOpen(!isSearchOpen)}
            className={`h-8.5 w-8.5 bg-white hover:bg-slate-50 border border-slate-300 rounded flex items-center justify-center transition-colors ${
              isSearchOpen ? 'bg-blue-50 border-blue-400 text-blue-600' : 'text-slate-600'
            }`}
            title="Filter by search"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Filter Toggle Icon */}
          <button
            type="button"
            className="h-8.5 w-8.5 bg-white hover:bg-slate-50 border border-slate-300 rounded flex items-center justify-center text-slate-600 transition-colors"
            title="Filter"
          >
            <Filter className="w-4 h-4" />
          </button>

          {/* Expandable Inline Search Input */}
          {isSearchOpen && (
            <div className="relative animate-in fade-in slide-in-from-left-2 duration-150">
              <input
                type="text"
                autoFocus
                placeholder="Search by title, username, website..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-8.5 pl-3 pr-7 bg-white border border-blue-400 rounded text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 w-56 sm:w-72"
              />
            </div>
          )}
        </div>

        {/* Right Toolbar Controls: Pagination, Shows, Sort, View Toggle */}
        <div className="flex items-center gap-2.5 text-slate-600">
          {/* Pagination Counts */}
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <span>
              {itemCount === 0 ? '0' : `1 - ${itemCount}`} of {itemCount}
            </span>
            <div className="flex items-center ml-0.5">
              <button
                type="button"
                disabled
                className="p-1 text-slate-300 rounded hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled
                className="p-1 text-slate-300 rounded hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="h-4 w-px bg-slate-200 hidden sm:block" />

          {/* Shows 50 ▾ */}
          <div className="flex items-center gap-1.5 text-xs">
            <span>Shows</span>
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className="h-7 px-2 bg-white border border-slate-300 rounded text-xs text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>

          <div className="h-4 w-px bg-slate-200 hidden sm:block" />

          {/* Sort Selector */}
          <div className="relative" ref={sortRef}>
            <button
              type="button"
              onClick={() => setIsSortOpen(!isSortOpen)}
              className="h-8.5 px-2 bg-white hover:bg-slate-50 border border-slate-300 rounded flex items-center gap-1 text-slate-600 transition-colors"
              title="Sort items"
            >
              <ArrowUpDown className="w-4 h-4 text-slate-500" />
            </button>

            {isSortOpen && (
              <div className="absolute right-0 mt-1.5 w-44 bg-white rounded-lg shadow-xl border border-slate-200 py-1 text-slate-700 text-sm z-50 animate-in fade-in zoom-in-95 duration-100">
                <button
                  type="button"
                  onClick={() => {
                    onSortChange('UPDATED_DESC');
                    setIsSortOpen(false);
                  }}
                  className={`w-full px-3.5 py-2 text-left transition-colors ${
                    sortBy === 'UPDATED_DESC' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50'
                  }`}
                >
                  Recently Updated
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSortChange('TITLE_ASC');
                    setIsSortOpen(false);
                  }}
                  className={`w-full px-3.5 py-2 text-left transition-colors ${
                    sortBy === 'TITLE_ASC' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50'
                  }`}
                >
                  Title (A - Z)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSortChange('TITLE_DESC');
                    setIsSortOpen(false);
                  }}
                  className={`w-full px-3.5 py-2 text-left transition-colors ${
                    sortBy === 'TITLE_DESC' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50'
                  }`}
                >
                  Title (Z - A)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSortChange('CREATED_DESC');
                    setIsSortOpen(false);
                  }}
                  className={`w-full px-3.5 py-2 text-left transition-colors ${
                    sortBy === 'CREATED_DESC' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50'
                  }`}
                >
                  Date Created
                </button>
              </div>
            )}
          </div>

          {/* View Mode Toggle: List vs Grid */}
          <div className="flex items-center border border-slate-300 rounded overflow-hidden">
            <button
              type="button"
              onClick={() => onToggleViewMode('list')}
              className={`h-8.5 w-8.5 flex items-center justify-center transition-colors ${
                viewMode === 'list' ? 'bg-slate-100 text-blue-600 font-bold' : 'bg-white text-slate-500 hover:text-slate-800'
              }`}
              title="List View"
            >
              <LayoutList className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onToggleViewMode('grid')}
              className={`h-8.5 w-8.5 flex items-center justify-center transition-colors ${
                viewMode === 'grid' ? 'bg-slate-100 text-blue-600 font-bold' : 'bg-white text-slate-500 hover:text-slate-800'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

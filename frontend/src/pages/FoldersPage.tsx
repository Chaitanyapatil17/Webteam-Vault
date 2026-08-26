import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Folder as FolderIcon,
  Plus,
  Info,
  MoreVertical,
  Edit2,
  Trash2,
  FolderOpen,
} from 'lucide-react';
import { useVaultStore } from '../features/vault/stores/useVaultStore';
import { useVaultData, useVaultMutations } from '../features/vault/hooks/useVaultData';
import { FolderManagerModal } from '../features/vault/components/FolderManagerModal';
import { VaultUnlockModal } from '../features/vault/components/VaultUnlockModal';

export const FoldersPage: React.FC = () => {
  const navigate = useNavigate();
  const { folders, isLoadingFolders } = useVaultData();
  const { deleteFolder } = useVaultMutations();
  const { openFolderModal, setActiveFolderId, setIsFavoriteOnly, setActiveType } = useVaultStore();

  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setActiveMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleOpenFolder = (folderId: string) => {
    setActiveFolderId(folderId);
    setIsFavoriteOnly(false);
    setActiveType('ALL');
    navigate('/vault');
  };

  const handleDeleteFolder = async (folderId: string, folderName: string) => {
    setActiveMenuId(null);
    if (
      window.confirm(
        `Are you sure you want to delete the folder "${folderName}"? Items inside this folder will not be deleted.`
      )
    ) {
      await deleteFolder(folderId);
    }
  };

  return (
    <div className="h-full flex flex-col bg-white select-none min-w-0">
      {/* Top Page Header */}
      <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
            Folder
          </h1>
          <span title="Organize and manage your vault credentials by folder" className="inline-flex items-center cursor-pointer">
            <Info className="w-4 h-4 text-blue-500" />
          </span>
        </div>

        {folders.length > 0 && (
          <button
            type="button"
            onClick={openFolderModal}
            className="h-8.5 px-4 bg-[#1a4fd4] hover:bg-blue-700 text-white font-semibold text-sm rounded inline-flex items-center gap-1.5 shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4 font-bold" />
            <span>Create Folder</span>
          </button>
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto flex flex-col">
        {isLoadingFolders ? (
          <div className="flex-1 flex flex-col items-center justify-center p-16">
            <div className="w-8 h-8 border-2 border-[#1a4fd4] border-t-transparent rounded-full animate-spin mb-3" />
            <p className="text-sm text-slate-500 font-medium">Loading folders...</p>
          </div>
        ) : folders.length === 0 ? (
          /* ========================================================================= */
          /* EMPTY FOLDER STATE (Centered clean illustration matching reference) */
          /* ========================================================================= */
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            {/* Folder Illustration */}
            <div className="relative w-48 h-36 flex items-center justify-center mb-2">
              {/* SVG Clean Folder Graphic with Documents and Sparkles */}
              <svg className="w-40 h-32" viewBox="0 0 160 120" fill="none">
                {/* Background decorative sparkles */}
                <path d="M78 12L80 18L86 20L80 22L78 28L76 22L70 20L76 18L78 12Z" fill="#10B981" />
                <path d="M125 35L127 39L131 40L127 41L125 45L123 41L119 40L123 39L125 35Z" fill="#38BDF8" />
                <path d="M35 50L36 53L39 54L36 55L35 58L34 55L31 54L34 53L35 50Z" fill="#F59E0B" />

                {/* Back document (Green) */}
                <rect x="68" y="24" width="46" height="52" rx="3" fill="#D1FAE5" stroke="#10B981" strokeWidth="1.5" />
                <line x1="74" y1="34" x2="104" y2="34" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" />
                <line x1="74" y1="42" x2="98" y2="42" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" />

                {/* Middle document (Red/Orange) */}
                <rect x="80" y="32" width="46" height="52" rx="3" fill="#FEE2E2" stroke="#EF4444" strokeWidth="1.5" />
                <line x1="86" y1="42" x2="116" y2="42" stroke="#EF4444" strokeWidth="1.5" strokeLinecap="round" />
                <line x1="86" y1="50" x2="110" y2="50" stroke="#EF4444" strokeWidth="1.5" strokeLinecap="round" />

                {/* Front document (Blue/White with checklist) */}
                <rect x="52" y="26" width="46" height="56" rx="3" fill="#FFFFFF" stroke="#3B82F6" strokeWidth="1.5" />
                <rect x="58" y="34" width="7" height="7" rx="1.5" fill="#3B82F6" />
                <line x1="68" y1="38" x2="90" y2="38" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round" />
                <rect x="58" y="46" width="7" height="7" rx="1.5" fill="#3B82F6" />
                <line x1="68" y1="50" x2="90" y2="50" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round" />
                <rect x="58" y="58" width="7" height="7" rx="1.5" fill="#E2E8F0" />
                <line x1="68" y1="62" x2="84" y2="62" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" />

                {/* Main Yellow Folder Body */}
                <path
                  d="M40 50L54 50C57 50 60 53 63 56L68 62L120 62C124 62 128 66 128 70L128 102C128 106 124 110 120 110L40 110C36 110 32 106 32 102L32 58C32 54 36 50 40 50Z"
                  fill="#FBBF24"
                  stroke="#D97706"
                  strokeWidth="1.5"
                />

                {/* Folder Front Flap */}
                <path
                  d="M32 68L128 68L122 106C121.5 108.5 119.5 110 117 110L43 110C40.5 110 38.5 108.5 38 106L32 68Z"
                  fill="#F59E0B"
                  stroke="#B45309"
                  strokeWidth="1.5"
                />
                <line x1="72" y1="84" x2="88" y2="84" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </div>

            {/* Empty State Text */}
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 mb-1">
              Create your first folder
            </h2>
            <p className="text-sm text-slate-500 max-w-sm mx-auto mb-5 leading-relaxed">
              Organize your passwords into folders and manage them from this space
            </p>

            {/* Create Folder Button */}
            <button
              type="button"
              onClick={openFolderModal}
              className="h-9 px-5 border border-blue-600 text-blue-600 hover:bg-blue-50 font-semibold text-sm rounded transition-colors"
            >
              Create Folder
            </button>
          </div>
        ) : (
          /* ========================================================================= */
          /* NON-EMPTY FOLDER LIST (Professional Table/List) */
          /* ========================================================================= */
          <div className="p-4 sm:p-6 space-y-3">
            <div className="border border-slate-200 rounded-lg overflow-hidden bg-white shadow-xs">
              {/* Table Header */}
              <div className="bg-slate-50/80 px-4 py-3 border-b border-slate-200 grid grid-cols-12 text-xs font-bold text-slate-600 uppercase tracking-wider">
                <div className="col-span-6 sm:col-span-5">Folder Name</div>
                <div className="col-span-3 sm:col-span-3 text-center sm:text-left">Items</div>
                <div className="hidden sm:block col-span-3">Created</div>
                <div className="col-span-3 sm:col-span-1 text-right">Actions</div>
              </div>

              {/* Table Rows */}
              <div className="divide-y divide-slate-100">
                {folders.map((folder) => {
                  const isMenuOpen = activeMenuId === folder.id;
                  return (
                    <div
                      key={folder.id}
                      className="px-4 py-3.5 hover:bg-slate-50/80 transition-colors grid grid-cols-12 items-center group cursor-pointer"
                      onClick={() => handleOpenFolder(folder.id)}
                    >
                      {/* Folder Name & Icon */}
                      <div className="col-span-6 sm:col-span-5 flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                          <FolderIcon className="w-4.5 h-4.5" />
                        </div>
                        <span className="font-semibold text-sm sm:text-base text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                          {folder.name}
                        </span>
                      </div>

                      {/* Items Count Badge */}
                      <div className="col-span-3 sm:col-span-3 text-center sm:text-left">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                          {folder.itemCount} {folder.itemCount === 1 ? 'item' : 'items'}
                        </span>
                      </div>

                      {/* Created / Updated Date */}
                      <div className="hidden sm:block col-span-3 text-xs text-slate-500 font-mono">
                        {folder.createdAt
                          ? new Date(folder.createdAt).toLocaleDateString(undefined, {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })
                          : 'Recent'}
                      </div>

                      {/* Actions Menu */}
                      <div
                        className="col-span-3 sm:col-span-1 flex justify-end relative"
                        onClick={(e) => e.stopPropagation()}
                        ref={isMenuOpen ? menuRef : null}
                      >
                        <button
                          type="button"
                          onClick={() => setActiveMenuId(isMenuOpen ? null : folder.id)}
                          className="p-1.5 rounded hover:bg-slate-200/60 text-slate-400 hover:text-slate-700 transition-colors"
                          title="Folder options"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>

                        {isMenuOpen && (
                          <div className="absolute right-0 top-8 w-40 bg-white rounded-lg shadow-xl border border-slate-200 py-1 text-slate-700 text-sm z-50 animate-in fade-in zoom-in-95 duration-100">
                            <button
                              type="button"
                              onClick={() => handleOpenFolder(folder.id)}
                              className="w-full px-3.5 py-2 text-left flex items-center gap-2 hover:bg-blue-50 transition-colors text-xs"
                            >
                              <FolderOpen className="w-3.5 h-3.5 text-blue-600" />
                              <span>Open Folder</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setActiveMenuId(null);
                                openFolderModal();
                              }}
                              className="w-full px-3.5 py-2 text-left flex items-center gap-2 hover:bg-blue-50 transition-colors text-xs"
                            >
                              <Edit2 className="w-3.5 h-3.5 text-slate-500" />
                              <span>Manage / Rename</span>
                            </button>

                            <div className="border-t border-slate-100 my-0.5" />

                            <button
                              type="button"
                              onClick={() => handleDeleteFolder(folder.id, folder.name)}
                              className="w-full px-3.5 py-2 text-left flex items-center gap-2 hover:bg-rose-50 text-rose-600 transition-colors text-xs"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                              <span>Delete</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Persistent Modals */}
      <FolderManagerModal />
      <VaultUnlockModal />
    </div>
  );
};

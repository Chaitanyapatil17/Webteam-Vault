import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  KeyRound,
  Share2,
  Star,
  ShieldCheck,
  Wand2,
  History,
  FolderLock,
  Settings,
  Folder as FolderIcon,
  X,
  Plus,
  Shield,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useVaultStore } from '../../features/vault/stores/useVaultStore';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen = false, onClose }) => {
  const location = useLocation();
  const {
    folders,
    activeFolderId,
    setActiveFolderId,
    isFavoriteOnly,
    setIsFavoriteOnly,
    setActiveType,
    openFolderModal,
  } = useVaultStore();

  const handleNavClick = () => {
    if (onClose) onClose();
  };

  const isDashboardActive = location.pathname === '/vault' && location.search.includes('view=dashboard');
  const isAllItemsActive =
    location.pathname === '/vault' &&
    !location.search.includes('view=dashboard') &&
    activeFolderId === null &&
    !isFavoriteOnly;
  const isFavoritesActive =
    location.pathname === '/vault' && isFavoriteOnly;

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Aside */}
      <aside
        className={cn(
          'w-64 border-r border-slate-200 bg-white flex flex-col h-full shrink-0 transition-transform duration-200 ease-in-out z-40',
          // Desktop: static, in layout flow
          'lg:static lg:translate-x-0',
          // Mobile: fixed drawer overlay
          'fixed inset-y-0 left-0',
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Mobile Header bar in drawer */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-200 lg:hidden">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm">
              <Shield className="w-4 h-4" />
            </div>
            <span className="font-bold text-slate-900 text-base leading-tight tracking-tight">
              Webteam Vault
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Sections */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {/* SECTION 1: MAIN */}
          <div>
            <div className="px-3 mb-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              Main
            </div>
            <nav className="space-y-1">
              {/* Dashboard Overview */}
              <NavLink
                to="/vault?view=dashboard"
                onClick={() => {
                  setActiveFolderId(null);
                  setIsFavoriteOnly(false);
                  setActiveType('ALL');
                  handleNavClick();
                }}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-xl transition-all text-left',
                  isDashboardActive
                    ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200/60 shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                )}
              >
                <LayoutDashboard className="w-4 h-4 shrink-0 text-blue-600" />
                <span>Dashboard</span>
              </NavLink>

              {/* All Items */}
              <NavLink
                to="/vault"
                onClick={() => {
                  setActiveFolderId(null);
                  setIsFavoriteOnly(false);
                  setActiveType('ALL');
                  handleNavClick();
                }}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-xl transition-all text-left',
                  isAllItemsActive
                    ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200/60 shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                )}
              >
                <KeyRound className="w-4 h-4 shrink-0 text-slate-500" />
                <span>All Items</span>
              </NavLink>

              {/* Shared Items */}
              <NavLink
                to="/shared"
                onClick={handleNavClick}
                className={({ isActive }) =>
                  cn(
                    'w-full flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-xl transition-all text-left',
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200/60 shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  )
                }
              >
                <Share2 className="w-4 h-4 shrink-0 text-indigo-500" />
                <span>Shared Items</span>
              </NavLink>

              {/* Favorites */}
              <NavLink
                to="/vault"
                onClick={() => {
                  setActiveFolderId(null);
                  setIsFavoriteOnly(true);
                  handleNavClick();
                }}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-xl transition-all text-left',
                  isFavoritesActive
                    ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200/60 shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                )}
              >
                <Star className="w-4 h-4 shrink-0 text-amber-500" />
                <span>Favorites</span>
              </NavLink>
            </nav>
          </div>

          {/* SECTION 2: PASSWORDS & SECURITY */}
          <div>
            <div className="px-3 mb-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              Passwords & Security
            </div>
            <nav className="space-y-1">
              <NavLink
                to="/security"
                onClick={handleNavClick}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-xl transition-all',
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200/60 shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  )
                }
              >
                <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>Password Health</span>
              </NavLink>

              <NavLink
                to="/generator"
                onClick={handleNavClick}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-xl transition-all',
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200/60 shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  )
                }
              >
                <Wand2 className="w-4 h-4 shrink-0 text-purple-600" />
                <span>Generator</span>
              </NavLink>

              <NavLink
                to="/audit-logs"
                onClick={handleNavClick}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-xl transition-all',
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200/60 shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  )
                }
              >
                <History className="w-4 h-4 shrink-0 text-cyan-600" />
                <span>Audit Logs</span>
              </NavLink>
            </nav>
          </div>

          {/* SECTION 3: ORGANIZATION (FOLDERS) */}
          <div>
            <div className="px-3 mb-2 flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              <span>Organization</span>
              <button
                type="button"
                onClick={() => {
                  openFolderModal();
                  handleNavClick();
                }}
                className="hover:text-blue-600 p-0.5 rounded transition-colors"
                title="Manage Folders"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-1">
              {/* Manage Folders Trigger */}
              <button
                type="button"
                onClick={() => {
                  openFolderModal();
                  handleNavClick();
                }}
                className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded-xl transition-all text-left text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              >
                <div className="flex items-center gap-3">
                  <FolderLock className="w-4 h-4 shrink-0 text-amber-500" />
                  <span>Folders</span>
                </div>
                <span className="text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-bold">
                  {folders.length}
                </span>
              </button>

              {/* Dynamic Folder Items */}
              {folders.map((folder) => {
                const isActive = activeFolderId === folder.id;
                return (
                  <NavLink
                    key={folder.id}
                    to="/vault"
                    onClick={() => {
                      setIsFavoriteOnly(false);
                      setActiveFolderId(isActive ? null : folder.id);
                      handleNavClick();
                    }}
                    className={cn(
                      'w-full flex items-center justify-between pl-6 pr-3 py-1.5 text-xs font-medium rounded-xl transition-all text-left',
                      isActive
                        ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200/60'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    )}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <FolderIcon className="w-3.5 h-3.5 shrink-0 text-blue-500" />
                      <span className="truncate">{folder.name}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {folder.itemCount}
                    </span>
                  </NavLink>
                );
              })}
            </div>
          </div>

          {/* SECTION 4: PREFERENCES */}
          <div>
            <div className="px-3 mb-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              Preferences
            </div>
            <nav className="space-y-1">
              <NavLink
                to="/settings"
                onClick={handleNavClick}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-xl transition-all',
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200/60 shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  )
                }
              >
                <Settings className="w-4 h-4 shrink-0 text-slate-500" />
                <span>Settings</span>
              </NavLink>
            </nav>
          </div>
        </div>

        {/* Bottom Security Guarantee Card */}
        <div className="p-3 border-t border-slate-200 bg-slate-50/70">
          <div className="p-2.5 bg-white rounded-xl border border-slate-200/80 space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-900">
              <Shield className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span>AES-256-GCM Vault</span>
            </div>
            <p className="text-[10px] text-slate-500 leading-tight">
              Client-side end-to-end encrypted.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};

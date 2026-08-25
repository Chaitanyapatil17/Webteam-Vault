import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Star,
  FolderLock,
  Settings,
  Shield,
  LogOut,
  ShieldCheck,
  Wand2,
  Share2,
  History,
  Folder as FolderIcon,
  X,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAuthStore } from '../../stores/authStore';
import { useVaultStore } from '../../features/vault/stores/useVaultStore';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen = false, onClose }) => {
  const { user, logout } = useAuthStore();
  const {
    folders,
    activeFolderId,
    setActiveFolderId,
    setIsFavoriteOnly,
    setActiveType,
    openFolderModal,
  } = useVaultStore();

  const handleLogout = async () => {
    if (onClose) onClose();
    await logout();
  };

  const handleNavClick = () => {
    if (onClose) onClose();
  };

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Aside */}
      <aside
        className={cn(
          'w-64 border-r border-slate-200 bg-white flex flex-col h-screen shrink-0 transition-transform duration-200 ease-in-out z-50',
          // Desktop: static, in layout flow
          'md:static md:translate-x-0',
          // Mobile: fixed drawer overlay
          'fixed inset-y-0 left-0',
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full md:translate-x-0'
        )}
      >
        {/* Brand logo header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm">
              <Shield className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-slate-900 text-base leading-tight tracking-tight">
                Webteam Vault
              </span>
              <span className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">
                Secure Manager
              </span>
            </div>
          </div>

          {/* Close drawer button on mobile */}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 md:hidden rounded-lg hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation Sections */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {/* Main Vault Navigation */}
          <div>
            <div className="px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Vault
            </div>
            <nav className="space-y-1">
              {/* Overview / All items */}
              <NavLink
                to="/vault"
                onClick={() => {
                  setActiveFolderId(null);
                  setIsFavoriteOnly(false);
                  setActiveType('ALL');
                  handleNavClick();
                }}
                className={({ isActive }) =>
                  cn(
                    'w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors text-left',
                    isActive && activeFolderId === null
                      ? 'bg-blue-50 text-blue-700 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  )
                }
              >
                <LayoutDashboard className="w-4 h-4 shrink-0" />
                <span>All Items</span>
              </NavLink>

              {/* Shared with me / by me */}
              <NavLink
                to="/shared"
                onClick={handleNavClick}
                className={({ isActive }) =>
                  cn(
                    'w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors text-left',
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  )
                }
              >
                <Share2 className="w-4 h-4 shrink-0 text-indigo-500" />
                <span>Shared Items</span>
              </NavLink>

              {/* Favorites filter shortcut */}
              <NavLink
                to="/vault"
                onClick={() => {
                  setActiveFolderId(null);
                  setIsFavoriteOnly(true);
                  handleNavClick();
                }}
                className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors text-left text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              >
                <Star className="w-4 h-4 shrink-0 text-amber-500" />
                <span>Favorites</span>
              </NavLink>

              {/* Manage Folders trigger */}
              <button
                type="button"
                onClick={() => {
                  openFolderModal();
                  handleNavClick();
                }}
                className="w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-colors text-left text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              >
                <div className="flex items-center gap-3">
                  <FolderLock className="w-4 h-4 shrink-0" />
                  <span>Folders</span>
                </div>
                <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-semibold">
                  {folders.length}
                </span>
              </button>
            </nav>
          </div>

          {/* Dynamic User Folders List */}
          {folders.length > 0 && (
            <div>
              <div className="px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Folders
              </div>
              <div className="space-y-1">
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
                        'w-full flex items-center justify-between px-3 py-1.5 text-xs font-medium rounded-lg transition-colors text-left',
                        isActive
                          ? 'bg-blue-50 text-blue-700 font-semibold'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      )}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <FolderIcon className="w-3.5 h-3.5 shrink-0 text-blue-500" />
                        <span className="truncate">{folder.name}</span>
                      </div>
                      <span className="text-[10px] text-slate-400">
                        {folder.itemCount}
                      </span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          )}

          {/* Security & Tools */}
          <div>
            <div className="px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Security & Tools
            </div>
            <nav className="space-y-1">
              <NavLink
                to="/security"
                onClick={handleNavClick}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  )
                }
              >
                <ShieldCheck className="w-4 h-4 shrink-0 text-blue-600" />
                <span>Password Health</span>
              </NavLink>

              <NavLink
                to="/generator"
                onClick={handleNavClick}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-semibold'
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
                    'flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  )
                }
              >
                <History className="w-4 h-4 shrink-0 text-slate-500" />
                <span>Audit Logs</span>
              </NavLink>
            </nav>
          </div>

          {/* Preferences */}
          <div>
            <div className="px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Preferences
            </div>
            <nav className="space-y-1">
              <NavLink
                to="/settings"
                onClick={handleNavClick}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  )
                }
              >
                <Settings className="w-4 h-4 shrink-0" />
                <span>Settings</span>
              </NavLink>
            </nav>
          </div>
        </div>

        {/* User profile footer with working Logout action */}
        <div className="p-4 border-t border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold shrink-0">
              {userInitial}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-900 truncate">
                {user?.name || 'User'}
              </p>
              <p className="text-[11px] text-slate-500 truncate">
                {user?.email || 'Authenticated'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            title="Sign out"
            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>
    </>
  );
};

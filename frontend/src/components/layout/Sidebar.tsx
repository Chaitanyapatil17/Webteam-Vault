import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  KeyRound,
  FolderClosed,
  History,
  Settings,
  Star,
  Trash2,
  Lock,
  FileText,
  CreditCard,
  User as UserIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  Fingerprint,
  ShieldCheck,
  Wand2,
  Share2,
  Folder as FolderIcon,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useVaultStore } from '../../features/vault/stores/useVaultStore';
import { VaultItemType } from '../../types';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen = false, onClose }) => {
  const location = useLocation();
  const [isSecondaryCollapsed, setIsSecondaryCollapsed] = useState(false);

  const {
    folders,
    activeFolderId,
    setActiveFolderId,
    isFavoriteOnly,
    setIsFavoriteOnly,
    activeType,
    setActiveType,
    openFolderModal,
  } = useVaultStore();

  const handleNavClick = () => {
    if (onClose) onClose();
  };

  const isPasswordsActive =
    location.pathname === '/vault' && !location.search.includes('view=dashboard');
  const isDashboardActive =
    location.pathname === '/vault' && location.search.includes('view=dashboard');
  const isFolderActive = location.pathname.startsWith('/folders');
  const isAuditActive = location.pathname.startsWith('/audit-logs');
  const isSettingsActive = location.pathname.startsWith('/settings');

  // Categories list
  const categories: { label: string; type: VaultItemType; icon: React.ComponentType<{ className?: string }> }[] = [
    { label: 'Logins', type: 'LOGIN', icon: Lock },
    { label: 'Notes', type: 'SECURE_NOTE', icon: FileText },
    { label: 'Cards', type: 'CARD', icon: CreditCard },
    { label: 'Identities', type: 'IDENTITY', icon: UserIcon },
  ];

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Main Dual Sidebar Container */}
      <div
        className={cn(
          'flex h-full shrink-0 select-none z-40 transition-transform duration-200 ease-in-out',
          'lg:static lg:translate-x-0',
          'fixed inset-y-0 left-0',
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* ========================================================================= */}
        {/* 1. PRIMARY NAVIGATION RAIL (Narrow Dark Navy Rail ~72px) */}
        {/* ========================================================================= */}
        <aside className="w-[72px] bg-[#0b1736] text-slate-300 flex flex-col justify-between shrink-0 border-r border-[#070f24] py-3">
          <nav className="flex flex-col items-center space-y-2">
            {/* Dashboard Rail Item */}
            <NavLink
              to="/vault?view=dashboard"
              onClick={() => {
                setActiveFolderId(null);
                setIsFavoriteOnly(false);
                setActiveType('ALL');
                handleNavClick();
              }}
              className={cn(
                'w-15 py-2.5 px-1 rounded-lg flex flex-col items-center justify-center text-[11px] font-medium transition-all group',
                isDashboardActive
                  ? 'bg-[#142858] text-white font-bold shadow-xs'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              )}
              title="Dashboard"
            >
              <LayoutDashboard className="w-5 h-5 mb-1.5 text-slate-300 group-hover:text-white" />
              <span>Dashboard</span>
            </NavLink>

            {/* Passwords Rail Item */}
            <NavLink
              to="/vault"
              onClick={() => {
                setActiveFolderId(null);
                setIsFavoriteOnly(false);
                setActiveType('ALL');
                handleNavClick();
              }}
              className={cn(
                'w-15 py-2.5 px-1 rounded-lg flex flex-col items-center justify-center text-[11px] font-medium transition-all group',
                isPasswordsActive
                  ? 'bg-[#142858] text-white font-bold shadow-xs'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              )}
              title="Passwords & Vault"
            >
              <KeyRound className="w-5 h-5 mb-1.5 text-slate-300 group-hover:text-white" />
              <span>Passwords</span>
            </NavLink>

            {/* Folder Rail Item */}
            <NavLink
              to="/folders"
              onClick={() => {
                setActiveFolderId(null);
                setIsFavoriteOnly(false);
                setActiveType('ALL');
                handleNavClick();
              }}
              className={cn(
                'w-15 py-2.5 px-1 rounded-lg flex flex-col items-center justify-center text-[11px] font-medium transition-all group',
                isFolderActive
                  ? 'bg-[#142858] text-white font-bold shadow-xs'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              )}
              title="Folders"
            >
              <FolderClosed className="w-5 h-5 mb-1.5 text-slate-300 group-hover:text-white" />
              <span>Folder</span>
            </NavLink>

            {/* Audit Rail Item */}
            <NavLink
              to="/audit-logs"
              onClick={handleNavClick}
              className={cn(
                'w-15 py-2.5 px-1 rounded-lg flex flex-col items-center justify-center text-[11px] font-medium transition-all group',
                isAuditActive
                  ? 'bg-[#142858] text-white font-bold shadow-xs'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              )}
              title="Audit Logs"
            >
              <History className="w-5 h-5 mb-1.5 text-slate-300 group-hover:text-white" />
              <span>Audit</span>
            </NavLink>

            {/* Settings Rail Item */}
            <NavLink
              to="/settings"
              onClick={handleNavClick}
              className={cn(
                'w-15 py-2.5 px-1 rounded-lg flex flex-col items-center justify-center text-[11px] font-medium transition-all group',
                isSettingsActive
                  ? 'bg-[#142858] text-white font-bold shadow-xs'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              )}
              title="Settings"
            >
              <Settings className="w-5 h-5 mb-1.5 text-slate-300 group-hover:text-white" />
              <span>Settings</span>
            </NavLink>
          </nav>
        </aside>

        {/* ========================================================================= */}
        {/* 2. SECONDARY SIDEBAR (White Panel ~224px wide) */}
        {/* ========================================================================= */}
        {!isSecondaryCollapsed && isPasswordsActive && (
          <aside className="w-56 bg-white border-r border-slate-200 flex flex-col h-full overflow-y-auto text-sm text-slate-700 py-3 px-2.5 space-y-4">
            {/* Top Collapse Toggle Button */}
            <div className="flex items-center justify-between px-2 pb-1.5 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Vault
              </span>
              <button
                type="button"
                onClick={() => setIsSecondaryCollapsed(true)}
                className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded transition-colors"
                title="Collapse sidebar"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>

            {/* Primary Passwords Links */}
            <div className="space-y-1">
              {/* All Passwords */}
              <NavLink
                to="/vault"
                onClick={() => {
                  setActiveFolderId(null);
                  setIsFavoriteOnly(false);
                  setActiveType('ALL');
                  handleNavClick();
                }}
                className={cn(
                  'w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors text-left',
                  isPasswordsActive && activeFolderId === null && !isFavoriteOnly && activeType === 'ALL'
                    ? 'bg-[#e8f0fe] text-[#1a4fd4] font-bold'
                    : 'text-slate-700 hover:bg-slate-50'
                )}
              >
                <KeyRound className="w-4 h-4 text-slate-500" />
                <span>All Passwords</span>
              </NavLink>

              {/* Passkeys */}
              <button
                type="button"
                onClick={() => {
                  setActiveFolderId(null);
                  setIsFavoriteOnly(false);
                  setActiveType('LOGIN');
                  handleNavClick();
                }}
                className={cn(
                  'w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors text-left',
                  activeType === 'LOGIN' && activeFolderId === null && !isFavoriteOnly
                    ? 'bg-[#e8f0fe] text-[#1a4fd4] font-bold'
                    : 'text-slate-700 hover:bg-slate-50'
                )}
              >
                <Fingerprint className="w-4 h-4 text-slate-500" />
                <span>Passkeys</span>
              </button>

              {/* Favorites */}
              <button
                type="button"
                onClick={() => {
                  setActiveFolderId(null);
                  setIsFavoriteOnly(true);
                  handleNavClick();
                }}
                className={cn(
                  'w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors text-left',
                  isFavoriteOnly
                    ? 'bg-[#e8f0fe] text-[#1a4fd4] font-bold'
                    : 'text-slate-700 hover:bg-slate-50'
                )}
              >
                <Star className="w-4 h-4 text-slate-500" />
                <span>Favorites</span>
              </button>

              {/* Trash */}
              <button
                type="button"
                onClick={() => {
                  setActiveFolderId(null);
                  setIsFavoriteOnly(false);
                  handleNavClick();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-50 transition-colors text-left"
              >
                <Trash2 className="w-4 h-4 text-slate-400" />
                <span>Trash</span>
              </button>
            </div>

            {/* Category Section */}
            <div className="space-y-1">
              <div className="px-2.5 text-xs font-bold text-slate-800">
                Category
              </div>
              <div className="space-y-0.5">
                {categories.map((cat) => {
                  const Icon = cat.icon;
                  const isSelected = activeType === cat.type && !isFavoriteOnly && activeFolderId === null;
                  return (
                    <button
                      key={cat.type}
                      type="button"
                      onClick={() => {
                        setActiveFolderId(null);
                        setIsFavoriteOnly(false);
                        setActiveType(isSelected ? 'ALL' : cat.type);
                        handleNavClick();
                      }}
                      className={cn(
                        'w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors text-left',
                        isSelected
                          ? 'bg-[#e8f0fe] text-[#1a4fd4] font-bold'
                          : 'text-slate-700 hover:bg-slate-50'
                      )}
                    >
                      <Icon className="w-4 h-4 text-slate-400" />
                      <span>{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Folder Section */}
            <div className="space-y-1">
              <div className="px-2.5 flex items-center justify-between text-xs font-bold text-slate-800">
                <span>Folder</span>
                <button
                  type="button"
                  onClick={() => {
                    openFolderModal();
                    handleNavClick();
                  }}
                  className="p-0.5 text-slate-400 hover:text-blue-600 rounded transition-colors"
                  title="Add Folder"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-0.5">
                {folders.length === 0 ? (
                  <span className="px-3 text-xs text-slate-400 block py-1">No folders</span>
                ) : (
                  folders.map((folder) => {
                    const isSelected = activeFolderId === folder.id;
                    return (
                      <button
                        key={folder.id}
                        type="button"
                        onClick={() => {
                          setIsFavoriteOnly(false);
                          setActiveFolderId(isSelected ? null : folder.id);
                          handleNavClick();
                        }}
                        className={cn(
                          'w-full flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium transition-colors text-left',
                          isSelected
                            ? 'bg-[#e8f0fe] text-[#1a4fd4] font-bold'
                            : 'text-slate-700 hover:bg-slate-50'
                        )}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <FolderIcon className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                          <span className="truncate">{folder.name}</span>
                        </div>
                        <span className="text-xs text-slate-400 font-mono">
                          {folder.itemCount}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Tools / Tags Section */}
            <div className="space-y-1 pt-2 border-t border-slate-100">
              <div className="px-2.5 text-xs font-bold text-slate-800">
                Tags & Tools
              </div>
              <div className="space-y-0.5">
                <NavLink
                  to="/security"
                  onClick={handleNavClick}
                  className={({ isActive }) =>
                    cn(
                      'w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors text-left',
                      isActive
                        ? 'bg-[#e8f0fe] text-[#1a4fd4] font-bold'
                        : 'text-slate-700 hover:bg-slate-50'
                    )
                  }
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Password Health</span>
                </NavLink>

                <NavLink
                  to="/generator"
                  onClick={handleNavClick}
                  className={({ isActive }) =>
                    cn(
                      'w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors text-left',
                      isActive
                        ? 'bg-[#e8f0fe] text-[#1a4fd4] font-bold'
                        : 'text-slate-700 hover:bg-slate-50'
                    )
                  }
                >
                  <Wand2 className="w-4 h-4 text-purple-600" />
                  <span>Generator</span>
                </NavLink>

                <NavLink
                  to="/shared"
                  onClick={handleNavClick}
                  className={({ isActive }) =>
                    cn(
                      'w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors text-left',
                      isActive
                        ? 'bg-[#e8f0fe] text-[#1a4fd4] font-bold'
                        : 'text-slate-700 hover:bg-slate-50'
                    )
                  }
                >
                  <Share2 className="w-4 h-4 text-indigo-600" />
                  <span>Shared Items</span>
                </NavLink>
              </div>
            </div>
          </aside>
        )}

        {/* If secondary sidebar is collapsed, show expand button */}
        {isSecondaryCollapsed && isPasswordsActive && (
          <div className="w-7 bg-slate-50 border-r border-slate-200 flex items-start justify-center pt-3">
            <button
              type="button"
              onClick={() => setIsSecondaryCollapsed(false)}
              className="p-1 text-slate-400 hover:text-slate-700 rounded hover:bg-slate-200/60 transition-colors"
              title="Expand sidebar"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </>
  );
};

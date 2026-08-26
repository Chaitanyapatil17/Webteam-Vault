import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Shield,
  Search,
  Plus,
  Bell,
  Lock,
  Unlock,
  LogOut,
  Settings as SettingsIcon,
  Menu,
  ShieldCheck,
  ChevronDown,
  KeyRound,
  FileText,
  CreditCard,
  User as UserIcon,
  FolderClosed,
} from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { useVaultStore } from '../../features/vault/stores/useVaultStore';
import { VaultItemType } from '../../types';

interface HeaderProps {
  onToggleMobileMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleMobileMenu }) => {
  const { user, logout } = useAuthStore();
  const {
    searchQuery,
    setSearchQuery,
    activeType,
    setActiveType,
    isUnlocked,
    openUnlockModal,
    openItemModal,
    lockVault,
  } = useVaultStore();

  const navigate = useNavigate();
  const location = useLocation();

  const [isTypeDropdownOpen, setIsTypeDropdownOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const typeDropdownRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (typeDropdownRef.current && !typeDropdownRef.current.contains(e.target as Node)) {
        setIsTypeDropdownOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setIsNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    if (!location.pathname.startsWith('/vault') && query.trim()) {
      navigate('/vault');
    }
  };

  const handleNewItemClick = () => {
    if (!isUnlocked) {
      openUnlockModal();
    } else {
      openItemModal(null, 'create');
    }
  };

  const handleLogout = async () => {
    setIsUserMenuOpen(false);
    await logout();
  };

  const userInitial = user?.name
    ? user.name.charAt(0).toUpperCase()
    : user?.email
    ? user.email.charAt(0).toUpperCase()
    : 'U';

  const typeLabelMap: Record<VaultItemType | 'ALL', { label: string; icon: React.ComponentType<{ className?: string }> }> = {
    ALL: { label: 'Passwords', icon: KeyRound },
    LOGIN: { label: 'Logins', icon: Lock },
    SECURE_NOTE: { label: 'Secure Notes', icon: FileText },
    CARD: { label: 'Cards', icon: CreditCard },
    IDENTITY: { label: 'Identities', icon: UserIcon },
  };

  const isFoldersRoute = location.pathname.startsWith('/folders');
  const activeLabel = isFoldersRoute ? 'Folders' : typeLabelMap[activeType]?.label || 'Passwords';
  const ActiveTypeIcon = isFoldersRoute ? FolderClosed : typeLabelMap[activeType]?.icon || KeyRound;

  return (
    <header className="h-14 bg-[#1a4fd4] text-white px-4 sm:px-6 flex items-center justify-between shrink-0 gap-3 z-30 sticky top-0 border-b border-[#143ea8] select-none shadow-xs">
      {/* LEFT: Branding & Mobile Toggle */}
      <div className="flex items-center gap-3">
        {onToggleMobileMenu && (
          <button
            type="button"
            onClick={onToggleMobileMenu}
            className="p-1.5 text-blue-100 hover:text-white lg:hidden rounded hover:bg-blue-700/50 transition-colors"
            title="Toggle Menu"
            aria-label="Toggle navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <Link to="/vault" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center text-white shadow-xs group-hover:bg-white/30 transition-colors">
            <Shield className="w-4.5 h-4.5" />
          </div>
          <span className="font-bold text-white text-base tracking-tight">
            Webteam Vault
          </span>
        </Link>
      </div>

      {/* CENTER / MAIN: Type Selector + Wide Search Field */}
      <div className="flex items-center gap-2.5 max-w-2xl flex-1 justify-center mx-2 sm:mx-6">
        {/* Vault Type Selector */}
        <div className="relative" ref={typeDropdownRef}>
          <button
            type="button"
            onClick={() => setIsTypeDropdownOpen(!isTypeDropdownOpen)}
            className="h-9 px-3.5 bg-[#143ea8]/80 hover:bg-[#123696] text-white text-sm font-medium rounded flex items-center gap-2 border border-blue-400/30 transition-colors shrink-0"
          >
            <ActiveTypeIcon className="w-4 h-4 text-blue-200" />
            <span>{activeLabel}</span>
            <ChevronDown className="w-3.5 h-3.5 text-blue-200" />
          </button>

          {isTypeDropdownOpen && (
            <div className="absolute left-0 mt-1.5 w-48 bg-white rounded-lg shadow-xl border border-slate-200 py-1 text-slate-800 text-sm z-50 animate-in fade-in zoom-in-95 duration-100">
              <button
                type="button"
                onClick={() => {
                  setIsTypeDropdownOpen(false);
                  navigate('/folders');
                }}
                className={`w-full px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-blue-50 transition-colors ${
                  isFoldersRoute ? 'bg-blue-50 font-bold text-blue-700' : 'text-slate-700'
                }`}
              >
                <FolderClosed className="w-4 h-4 text-slate-500" />
                <span>Folders</span>
              </button>

              {(Object.keys(typeLabelMap) as (VaultItemType | 'ALL')[]).map((typeKey) => {
                const item = typeLabelMap[typeKey];
                const Icon = item.icon;
                const isSelected = !isFoldersRoute && activeType === typeKey;
                return (
                  <button
                    key={typeKey}
                    type="button"
                    onClick={() => {
                      setActiveType(typeKey);
                      setIsTypeDropdownOpen(false);
                      navigate('/vault');
                    }}
                    className={`w-full px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-blue-50 transition-colors ${
                      isSelected ? 'bg-blue-50 font-bold text-blue-700' : 'text-slate-700'
                    }`}
                  >
                    <Icon className="w-4 h-4 text-slate-500" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Global Vault Search Field */}
        <div className="relative flex-1 max-w-xl">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-blue-200 pointer-events-none" />
          <input
            type="text"
            placeholder="Search your vault..."
            value={searchQuery}
            onChange={handleSearchChange}
            className="w-full h-9 pl-9 pr-3.5 bg-[#143ea8]/70 hover:bg-[#123696]/90 focus:bg-[#0f2d7a] text-sm text-white placeholder:text-blue-200/75 rounded border border-blue-400/20 focus:border-blue-300 focus:outline-none transition-all shadow-inner"
          />
        </div>
      </div>

      {/* RIGHT: Quick Add (+) • Notifications • User Avatar */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* In-Memory Lock/Unlock indicator */}
        {isUnlocked ? (
          <button
            type="button"
            onClick={lockVault}
            title="Vault is unlocked in memory. Click to lock."
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-100 text-xs font-semibold rounded border border-emerald-400/30 transition-colors"
          >
            <Unlock className="w-3.5 h-3.5 text-emerald-300" />
            <span>Unlocked</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={openUnlockModal}
            title="Vault is locked. Click to unlock."
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-100 text-xs font-semibold rounded border border-amber-400/30 transition-colors"
          >
            <Lock className="w-3.5 h-3.5 text-amber-300" />
            <span>Locked</span>
          </button>
        )}

        {/* Quick Add (+) Button */}
        <button
          type="button"
          onClick={handleNewItemClick}
          className="w-8 h-8 bg-white hover:bg-blue-50 text-[#1a4fd4] rounded flex items-center justify-center transition-colors shadow-sm"
          title="Add New Password / Credential"
          aria-label="Add new item"
        >
          <Plus className="w-5 h-5 font-bold" />
        </button>

        {/* Notifications Icon */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            className="p-2 text-blue-100 hover:text-white hover:bg-blue-700/50 rounded transition-colors relative"
            title="Notifications"
          >
            <Bell className="w-4.5 h-4.5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-400 rounded-full" />
          </button>

          {isNotificationsOpen && (
            <div className="absolute right-0 mt-2 w-72 bg-white text-slate-800 rounded-xl shadow-2xl border border-slate-200 p-3.5 space-y-2.5 z-50 text-xs animate-in fade-in zoom-in-95 duration-100">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 font-bold">
                <span className="text-sm">Notifications</span>
                <span className="text-xs text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded font-bold">
                  All Secure
                </span>
              </div>
              <div className="flex items-start gap-2.5 p-2.5 bg-slate-50 rounded-lg">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-slate-900 text-xs">Zero-Knowledge Active</p>
                  <p className="text-[11px] text-slate-500">AES-256-GCM cipher envelope is active and protected.</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Avatar & Dropdown */}
        <div className="relative" ref={userMenuRef}>
          <button
            type="button"
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="flex items-center gap-1.5 p-1 rounded hover:bg-blue-700/50 transition-colors focus:outline-none"
            title="User Profile"
          >
            <div className="w-8 h-8 rounded-full bg-slate-900/40 text-white font-bold text-sm flex items-center justify-center border border-white/30">
              {userInitial}
            </div>
          </button>

          {isUserMenuOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-2xl border border-slate-200 p-2 z-50 text-sm text-slate-800 space-y-1 animate-in fade-in zoom-in-95 duration-100">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 space-y-0.5">
                <p className="font-bold text-slate-900 text-sm truncate">{user?.name || 'User'}</p>
                <p className="text-slate-500 text-xs truncate font-mono">{user?.email}</p>
              </div>

              <Link
                to="/settings"
                onClick={() => setIsUserMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-slate-700 hover:bg-slate-50 rounded-lg transition-colors font-medium text-xs"
              >
                <SettingsIcon className="w-4 h-4 text-slate-400" />
                <span>Settings</span>
              </Link>

              <Link
                to="/security"
                onClick={() => setIsUserMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-slate-700 hover:bg-slate-50 rounded-lg transition-colors font-medium text-xs"
              >
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                <span>Password Health</span>
              </Link>

              {isUnlocked && (
                <button
                  type="button"
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    lockVault();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-amber-700 hover:bg-amber-50 rounded-lg transition-colors text-left font-medium text-xs"
                >
                  <Lock className="w-4 h-4 text-amber-600" />
                  <span>Lock Vault</span>
                </button>
              )}

              <div className="pt-1.5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors font-bold text-xs text-left"
                >
                  <LogOut className="w-4 h-4 text-red-500" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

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
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useAuthStore } from '../../stores/authStore';
import { useVaultStore } from '../../features/vault/stores/useVaultStore';

interface HeaderProps {
  onToggleMobileMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleMobileMenu }) => {
  const { user, logout } = useAuthStore();
  const {
    searchQuery,
    setSearchQuery,
    isUnlocked,
    openUnlockModal,
    openItemModal,
    lockVault,
  } = useVaultStore();

  const navigate = useNavigate();
  const location = useLocation();

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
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

  return (
    <header className="h-16 border-b border-slate-200 bg-white px-4 sm:px-6 flex items-center justify-between shrink-0 gap-3 z-30 sticky top-0">
      {/* LEFT: Branding & Mobile Toggle */}
      <div className="flex items-center gap-3">
        {onToggleMobileMenu && (
          <button
            type="button"
            onClick={onToggleMobileMenu}
            className="p-2 text-slate-500 hover:text-slate-800 lg:hidden rounded-lg hover:bg-slate-100 transition-colors"
            title="Toggle Menu"
            aria-label="Toggle navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <Link to="/vault" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
            <Shield className="w-4 h-4" />
          </div>
          <div className="hidden sm:flex flex-col">
            <span className="font-bold text-slate-900 text-sm leading-tight tracking-tight">
              Webteam Vault
            </span>
            <span className="text-[9px] uppercase font-bold text-blue-600 tracking-wider">
              Zero-Knowledge
            </span>
          </div>
        </Link>
      </div>

      {/* CENTER: Global Vault Search Field */}
      <div className="flex-1 max-w-md mx-2 sm:mx-6">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search your vault..."
            value={searchQuery}
            onChange={handleSearchChange}
            className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-slate-800 placeholder:text-slate-400 shadow-inner"
          />
        </div>
      </div>

      {/* RIGHT: Quick Actions & Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Vault Unlock Status Pill */}
        {isUnlocked ? (
          <button
            type="button"
            onClick={lockVault}
            title="Vault is unlocked in memory. Click to lock."
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-semibold hover:bg-emerald-100 transition-colors"
          >
            <Unlock className="w-3.5 h-3.5" />
            <span>Unlocked</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={openUnlockModal}
            title="Vault is locked. Click to unlock with master password."
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-full text-xs font-semibold hover:bg-amber-100 transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Locked</span>
          </button>
        )}

        {/* Quick Add (+) Button */}
        <Button
          size="sm"
          onClick={handleNewItemClick}
          className="gap-1.5 shadow-sm text-xs bg-blue-600 hover:bg-blue-700 font-semibold h-9 px-3 sm:px-3.5"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">New Item</span>
        </Button>

        {/* Notifications Icon Button */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors relative"
            title="Security Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-500 rounded-full ring-2 ring-white" />
          </button>

          {isNotificationsOpen && (
            <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl border border-slate-200 shadow-xl p-4 space-y-3 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-900">Security Notifications</span>
                <Badge variant="secondary" className="text-[10px] text-emerald-700 bg-emerald-50 py-0">
                  All Secure
                </Badge>
              </div>
              <div className="space-y-2 text-xs text-slate-600">
                <div className="flex items-start gap-2 p-2 bg-slate-50 rounded-xl">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-slate-900">Zero-Knowledge Guard</p>
                    <p className="text-[11px] text-slate-500">Vault cryptographic envelope is active and secure.</p>
                  </div>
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
            className="flex items-center gap-2 p-1 pl-1.5 pr-2 rounded-xl hover:bg-slate-100 transition-colors focus:outline-none"
          >
            <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center border border-blue-200">
              {userInitial}
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {isUserMenuOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl border border-slate-200 shadow-2xl p-2 z-50 space-y-1 animate-in fade-in zoom-in-95 duration-150 text-xs">
              {/* User Details */}
              <div className="p-3 bg-slate-50 rounded-xl space-y-0.5 border border-slate-100">
                <p className="font-bold text-slate-900 text-sm truncate">{user?.name || 'User'}</p>
                <p className="text-slate-500 text-[11px] truncate font-mono">{user?.email}</p>
              </div>

              {/* Menu Links */}
              <Link
                to="/settings"
                onClick={() => setIsUserMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-slate-700 hover:bg-slate-50 hover:text-slate-900 rounded-lg transition-colors font-medium"
              >
                <SettingsIcon className="w-4 h-4 text-slate-400" />
                <span>Account & Preferences</span>
              </Link>

              <Link
                to="/security"
                onClick={() => setIsUserMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-slate-700 hover:bg-slate-50 hover:text-slate-900 rounded-lg transition-colors font-medium"
              >
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                <span>Password Health</span>
              </Link>

              {/* Lock Vault */}
              {isUnlocked && (
                <button
                  type="button"
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    lockVault();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-amber-700 hover:bg-amber-50 rounded-lg transition-colors font-medium text-left"
                >
                  <Lock className="w-4 h-4 text-amber-600" />
                  <span>Lock Vault (Purge RAM)</span>
                </button>
              )}

              {/* Logout */}
              <div className="pt-1 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors font-semibold text-left"
                >
                  <LogOut className="w-4 h-4 text-rose-500" />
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

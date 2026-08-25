import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Search, Plus, Menu } from 'lucide-react';
import { Button } from '../ui/Button';
import { useVaultStore } from '../../features/vault/stores/useVaultStore';

interface HeaderProps {
  onToggleMobileMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleMobileMenu }) => {
  const { searchQuery, setSearchQuery, isUnlocked, openUnlockModal, openItemModal } = useVaultStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    if (location.pathname !== '/vault' && query.trim()) {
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

  return (
    <header className="h-16 border-b border-slate-200 bg-white px-4 md:px-6 flex items-center justify-between shrink-0 gap-3">
      {/* Mobile Hamburger Menu Toggle */}
      <div className="flex items-center gap-2">
        {onToggleMobileMenu && (
          <button
            type="button"
            onClick={onToggleMobileMenu}
            className="p-2 text-slate-500 hover:text-slate-800 md:hidden rounded-lg hover:bg-slate-100 transition-colors"
            title="Toggle Menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        {/* Search Input */}
        <div className="flex items-center w-48 sm:w-72 md:w-96 relative">
          <Search className="w-4 h-4 absolute left-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search vault..."
            value={searchQuery}
            onChange={handleSearchChange}
            className="w-full pl-9 pr-4 py-1.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-slate-800 placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        <Button
          size="sm"
          onClick={handleNewItemClick}
          className="gap-1.5 shadow-sm text-xs sm:text-sm"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden xs:inline">New Item</span>
        </Button>
      </div>
    </header>
  );
};

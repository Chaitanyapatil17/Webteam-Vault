import React, { useState, useRef, useEffect } from 'react';
import {
  Star,
  Copy,
  Check,
  ExternalLink,
  MoreVertical,
  Edit2,
  Trash2,
  Share2,
} from 'lucide-react';
import { VaultItem } from '../../../types';
import { useVaultStore } from '../stores/useVaultStore';
import { useVaultMutations } from '../hooks/useVaultData';

interface VaultItemRowProps {
  item: VaultItem;
  isSelected?: boolean;
  onSelectToggle?: (id: string) => void;
}

export const VaultItemRow: React.FC<VaultItemRowProps> = ({
  item,
  isSelected = false,
  onSelectToggle,
}) => {
  const { openItemModal, openShareModal } = useVaultStore();
  const { toggleFavorite, deleteItem } = useVaultMutations();

  const [copiedUser, setCopiedUser] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleFavoriteClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await toggleFavorite({ id: item.id, favorite: !item.favorite });
  };

  const handleCopyUsername = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!item.username) return;
    await navigator.clipboard.writeText(item.username);
    setCopiedUser(true);
    setTimeout(() => setCopiedUser(false), 2000);
  };

  const handleShareClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMenuOpen(false);
    openShareModal(item);
  };

  const handleDeleteClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMenuOpen(false);
    if (window.confirm(`Are you sure you want to delete "${item.title}"?`)) {
      await deleteItem(item.id);
    }
  };

  // Generate deterministic avatar color from title
  const getAvatarBg = (title: string) => {
    const colors = [
      'bg-emerald-600',
      'bg-blue-600',
      'bg-indigo-600',
      'bg-purple-600',
      'bg-teal-600',
      'bg-amber-600',
    ];
    let hash = 0;
    for (let i = 0; i < title.length; i++) {
      hash = title.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  const firstLetter = item.title.trim().charAt(0).toUpperCase() || 'V';

  return (
    <div
      onClick={() => openItemModal(item, 'view')}
      className={`group flex items-center justify-between px-4 py-3.5 bg-white hover:bg-slate-50 border-b border-slate-100 transition-colors cursor-pointer border-l-2 ${
        isSelected
          ? 'border-l-[#1a4fd4] bg-blue-50/40'
          : 'border-l-transparent hover:border-l-[#1a4fd4]'
      }`}
    >
      {/* Left: Checkbox, Favorite, Icon/Avatar, Title & Username */}
      <div className="flex items-center gap-3.5 min-w-0 flex-1">
        {/* Checkbox */}
        <div
          onClick={(e) => {
            e.stopPropagation();
            if (onSelectToggle) onSelectToggle(item.id);
          }}
          className="p-1 cursor-pointer"
        >
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => {}}
            className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-0 cursor-pointer"
          />
        </div>

        {/* Favorite Star */}
        <button
          type="button"
          onClick={handleFavoriteClick}
          className="p-1 text-slate-300 hover:text-amber-400 focus:outline-none transition-colors"
          title={item.favorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Star
            className={`w-4 h-4 ${
              item.favorite ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
            }`}
          />
        </button>

        {/* Circular Avatar / Badge */}
        <div
          className={`w-9 h-9 rounded-full text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-xs ${getAvatarBg(
            item.title
          )}`}
        >
          {firstLetter}
        </div>

        {/* Title and Username */}
        <div className="min-w-0 flex flex-col justify-center">
          <span className="font-semibold text-sm sm:text-base text-slate-900 truncate leading-tight group-hover:text-blue-600 transition-colors">
            {item.title}
          </span>
          <span className="text-xs sm:text-sm text-slate-500 truncate leading-tight font-mono mt-0.5">
            {item.username || item.websiteUrl || 'No username'}
          </span>
        </div>
      </div>

      {/* Right Quick Action Icons */}
      <div className="flex items-center gap-1.5 shrink-0 text-slate-400 group-hover:text-slate-600">
        {/* Copy Username / Details */}
        {item.username && (
          <button
            type="button"
            onClick={handleCopyUsername}
            title="Copy username"
            className="p-2 rounded hover:bg-slate-200/60 hover:text-slate-800 transition-colors"
          >
            {copiedUser ? (
              <Check className="w-4 h-4 text-emerald-600" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </button>
        )}

        {/* Launch Website URL */}
        {item.websiteUrl && (
          <a
            href={
              item.websiteUrl.startsWith('http')
                ? item.websiteUrl
                : `https://${item.websiteUrl}`
            }
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            title="Launch website"
            className="p-2 rounded hover:bg-slate-200/60 hover:text-slate-800 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        )}

        {/* More Options (⋮) Dropdown */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsMenuOpen(!isMenuOpen);
            }}
            className="p-2 rounded hover:bg-slate-200/60 hover:text-slate-800 transition-colors"
            title="More actions"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {isMenuOpen && (
            <div className="absolute right-0 mt-1.5 w-40 bg-white rounded-lg shadow-xl border border-slate-200 py-1 text-slate-700 text-sm z-50 animate-in fade-in zoom-in-95 duration-100">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMenuOpen(false);
                  openItemModal(item, 'edit');
                }}
                className="w-full px-3.5 py-2 text-left flex items-center gap-2 hover:bg-blue-50 transition-colors text-xs"
              >
                <Edit2 className="w-3.5 h-3.5 text-slate-500" />
                <span>Edit</span>
              </button>

              <button
                type="button"
                onClick={handleShareClick}
                className="w-full px-3.5 py-2 text-left flex items-center gap-2 hover:bg-blue-50 transition-colors text-xs"
              >
                <Share2 className="w-3.5 h-3.5 text-indigo-500" />
                <span>Share</span>
              </button>

              <div className="border-t border-slate-100 my-0.5" />

              <button
                type="button"
                onClick={handleDeleteClick}
                className="w-full px-3.5 py-2 text-left flex items-center gap-2 hover:bg-red-50 text-red-600 transition-colors text-xs"
              >
                <Trash2 className="w-3.5 h-3.5 text-red-500" />
                <span>Delete</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

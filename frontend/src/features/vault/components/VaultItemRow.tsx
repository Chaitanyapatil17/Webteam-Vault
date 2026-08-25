import React, { useState } from 'react';
import {
  Lock,
  FileText,
  CreditCard,
  User as UserIcon,
  Star,
  Copy,
  Check,
  ExternalLink,
  Share2,
  Folder as FolderIcon,
} from 'lucide-react';
import { VaultItem } from '../../../types';
import { Badge } from '../../../components/ui/Badge';
import { useVaultStore } from '../stores/useVaultStore';
import { useVaultMutations } from '../hooks/useVaultData';

interface VaultItemRowProps {
  item: VaultItem;
}

export const VaultItemRow: React.FC<VaultItemRowProps> = ({ item }) => {
  const { openItemModal, openShareModal } = useVaultStore();
  const { toggleFavorite } = useVaultMutations();
  const [copiedUser, setCopiedUser] = useState(false);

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
    openShareModal(item);
  };

  const getItemIcon = () => {
    switch (item.type) {
      case 'LOGIN':
        return <Lock className="w-4 h-4 text-blue-600" />;
      case 'SECURE_NOTE':
        return <FileText className="w-4 h-4 text-amber-600" />;
      case 'CARD':
        return <CreditCard className="w-4 h-4 text-emerald-600" />;
      case 'IDENTITY':
        return <UserIcon className="w-4 h-4 text-purple-600" />;
      default:
        return <Lock className="w-4 h-4 text-slate-500" />;
    }
  };

  return (
    <tr
      onClick={() => openItemModal(item, 'view')}
      className="hover:bg-slate-50/80 cursor-pointer transition-colors group"
    >
      {/* Favorite Star */}
      <td className="py-3.5 pl-4 pr-2 w-10 text-center" onClick={handleFavoriteClick}>
        <button
          type="button"
          className="p-1 text-slate-300 hover:text-amber-400 focus:outline-none transition-colors"
        >
          <Star
            className={`w-4 h-4 ${
              item.favorite ? 'fill-amber-400 text-amber-400' : 'text-slate-300 group-hover:text-slate-400'
            }`}
          />
        </button>
      </td>

      {/* Title & Icon */}
      <td className="py-3.5 px-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
            {getItemIcon()}
          </div>
          <div className="min-w-0">
            <span className="font-semibold text-sm text-slate-900 truncate block">
              {item.title}
            </span>
            {item.websiteUrl && (
              <span className="text-xs text-slate-400 truncate block">
                {item.websiteUrl.replace(/^https?:\/\//, '')}
              </span>
            )}
          </div>
        </div>
      </td>

      {/* Username / Info */}
      <td className="py-3.5 px-3">
        {item.username ? (
          <div className="flex items-center gap-1.5">
            <span className="text-sm text-slate-700 truncate max-w-[180px]">
              {item.username}
            </span>
            <button
              type="button"
              onClick={handleCopyUsername}
              title="Copy username"
              className="p-1 text-slate-400 hover:text-blue-600 hover:bg-slate-100 rounded transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
            >
              {copiedUser ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        ) : (
          <span className="text-xs text-slate-400">—</span>
        )}
      </td>

      {/* Folder */}
      <td className="py-3.5 px-3">
        {item.folder ? (
          <Badge variant="secondary" className="gap-1 font-normal text-slate-600">
            <FolderIcon className="w-3 h-3 text-blue-500" />
            <span>{item.folder.name}</span>
          </Badge>
        ) : (
          <span className="text-xs text-slate-400">Unfiled</span>
        )}
      </td>

      {/* Updated Time */}
      <td className="py-3.5 px-3 text-xs text-slate-500">
        {new Date(item.updatedAt).toLocaleDateString()}
      </td>

      {/* Action shortcuts */}
      <td className="py-3.5 pl-3 pr-4 text-right">
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={handleShareClick}
            title="Share item"
            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <Share2 className="w-4 h-4" />
          </button>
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
              title="Open website"
              className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>
      </td>
    </tr>
  );
};

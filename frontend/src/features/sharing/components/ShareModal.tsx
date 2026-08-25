import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  Share2,
  UserPlus,
  Trash2,
  AlertCircle,
  CheckCircle,
  Eye,
  Info,
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Badge } from '../../../components/ui/Badge';
import { Share } from '../../../types';
import { useVaultStore } from '../../vault/stores/useVaultStore';
import { decryptSecrets } from '../../vault/services/vaultCrypto';
import { encryptSharePayload } from '../services/shareCrypto';
import {
  fetchRecipientPublicKey,
  createShareApi,
  fetchItemSharesApi,
  revokeShareApi,
} from '../services/shareApi';

export const ShareModal: React.FC = () => {
  const {
    isShareModalOpen,
    shareItem,
    vaultKey,
    closeShareModal,
    openUnlockModal,
  } = useVaultStore();

  const [recipientEmail, setRecipientEmail] = useState('');
  const [activeShares, setActiveShares] = useState<Share[]>([]);
  const [isLoadingShares, setIsLoadingShares] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadItemShares = useCallback(async () => {
    if (!shareItem) return;
    try {
      setIsLoadingShares(true);
      const shares = await fetchItemSharesApi(shareItem.id);
      setActiveShares(shares);
    } catch {
      // Ignore load failure
    } finally {
      setIsLoadingShares(false);
    }
  }, [shareItem]);

  useEffect(() => {
    if (isShareModalOpen && shareItem) {
      setRecipientEmail('');
      setError(null);
      setSuccessMessage(null);
      loadItemShares();
    }
  }, [isShareModalOpen, shareItem, loadItemShares]);

  if (!isShareModalOpen || !shareItem) return null;

  const handleCreateShare = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    const email = recipientEmail.trim().toLowerCase();
    if (!email) {
      setError('Please enter a recipient email address');
      return;
    }

    if (!vaultKey) {
      openUnlockModal();
      return;
    }

    try {
      setIsSubmitting(true);

      // 1. Fetch recipient's public key
      const recipient = await fetchRecipientPublicKey(email);
      if (!recipient.publicKey) {
        throw new Error(
          `User "${email}" has not initialized their sharing keys yet. Ask them to log in to enable sharing.`
        );
      }

      // 2. Decrypt the secret payload in browser memory using owner's VaultKey
      const secretPayload = await decryptSecrets<Record<string, unknown>>(
        shareItem.encryptedData,
        vaultKey
      );

      // 3. Encrypt the secret payload with a fresh AES key and wrap it with recipient's RSA public key
      const encryptedShareData = await encryptSharePayload(
        secretPayload,
        recipient.publicKey
      );

      // 4. Submit encrypted share to backend
      await createShareApi({
        vaultItemId: shareItem.id,
        recipientEmail: email,
        permission: 'VIEW',
        encryptedData: encryptedShareData,
      });

      setSuccessMessage(`Successfully shared "${shareItem.title}" with ${email}`);
      setRecipientEmail('');
      await loadItemShares();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to share item');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRevokeShare = async (shareId: string, email: string) => {
    if (!window.confirm(`Are you sure you want to revoke access for ${email}?`)) {
      return;
    }

    try {
      setIsSubmitting(true);
      await revokeShareApi(shareId);
      setSuccessMessage(`Revoked access for ${email}`);
      await loadItemShares();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to revoke share');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Share2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Share Item</h2>
              <p className="text-xs text-slate-500 truncate max-w-[280px]">
                {shareItem.title}
              </p>
            </div>
          </div>

          <button
            onClick={closeShareModal}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-sm text-red-700">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-2 text-sm text-emerald-700">
              <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Share Form */}
          <form onSubmit={handleCreateShare} className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Recipient Email
              </label>
              <div className="flex gap-2">
                <Input
                  type="email"
                  placeholder="colleague@example.com"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  disabled={isSubmitting}
                  required
                />
                <Button
                  type="submit"
                  size="sm"
                  isLoading={isSubmitting}
                  disabled={isSubmitting || !recipientEmail.trim()}
                  className="gap-1.5 shrink-0"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Share</span>
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500 px-1">
              <span>Permission:</span>
              <Badge variant="secondary" className="gap-1 font-semibold text-slate-700">
                <Eye className="w-3 h-3 text-blue-600" />
                <span>View Only</span>
              </Badge>
            </div>
          </form>

          {/* Active Shares List */}
          <div className="space-y-2 pt-3 border-t border-slate-100">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              People with access ({activeShares.length})
            </h3>

            {isLoadingShares ? (
              <div className="p-4 text-center text-xs text-slate-400">Loading shares...</div>
            ) : activeShares.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400 bg-slate-50 rounded-lg border border-slate-100">
                This item is not currently shared with anyone.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                {activeShares.map((share) => (
                  <div
                    key={share.id}
                    className="p-3 flex items-center justify-between text-sm hover:bg-slate-50 transition-colors"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="font-semibold text-xs text-slate-900 truncate">
                        {share.recipient?.name || share.recipient?.email}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {share.recipient?.email} • Shared on{' '}
                        {new Date(share.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant="secondary" className="text-[10px] py-0">
                        View
                      </Badge>
                      <button
                        type="button"
                        onClick={() =>
                          handleRevokeShare(share.id, share.recipient?.email || 'user')
                        }
                        title="Revoke access"
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Revocation Notice */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-start gap-2.5 text-xs text-slate-500">
            <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <p>
              Revoking a share prevents the recipient from obtaining the encrypted secret from the server in the future, but cannot remotely erase credentials already viewed or copied.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex justify-end">
          <Button variant="outline" size="sm" onClick={closeShareModal}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};

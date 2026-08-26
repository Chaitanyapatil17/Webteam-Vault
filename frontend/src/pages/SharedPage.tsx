import React, { useState, useEffect, useCallback } from 'react';
import {
  Share2,
  Lock,
  Eye,
  EyeOff,
  Copy,
  Check,
  ExternalLink,
  Trash2,
  AlertCircle,
  Inbox,
  Send,
  X,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Share, DecryptedSecrets } from '../types';
import { useVaultStore } from '../features/vault/stores/useVaultStore';
import { decryptSharePayload } from '../features/sharing/services/shareCrypto';
import {
  fetchReceivedSharesApi,
  fetchSentSharesApi,
  revokeShareApi,
} from '../features/sharing/services/shareApi';
import { VaultUnlockModal } from '../features/vault/components/VaultUnlockModal';

export const SharedPage: React.FC = () => {
  const { userPrivateKey, isUnlocked, openUnlockModal } = useVaultStore();

  const [activeTab, setActiveTab] = useState<'RECEIVED' | 'SENT'>('RECEIVED');
  const [receivedShares, setReceivedShares] = useState<Share[]>([]);
  const [sentShares, setSentShares] = useState<Share[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Lazy Decryption Modal State
  const [viewingShare, setViewingShare] = useState<Share | null>(null);
  const [decryptedSecrets, setDecryptedSecrets] = useState<DecryptedSecrets | null>(null);
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [decryptError, setDecryptError] = useState<string | null>(null);

  const loadShares = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const [received, sent] = await Promise.all([
        fetchReceivedSharesApi(),
        fetchSentSharesApi(),
      ]);
      setReceivedShares(received);
      setSentShares(sent);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load shares');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadShares();
  }, [loadShares]);

  const handleOpenViewModal = async (share: Share) => {
    setViewingShare(share);
    setDecryptedSecrets(null);
    setDecryptError(null);
    setShowPassword(false);

    if (!userPrivateKey) {
      setDecryptError('Your sharing key is locked. Please unlock your vault.');
      return;
    }

    try {
      setIsDecrypting(true);
      const secrets = await decryptSharePayload<DecryptedSecrets>(
        share.encryptedData,
        userPrivateKey
      );
      setDecryptedSecrets(secrets);
    } catch (err) {
      setDecryptError(
        err instanceof Error ? err.message : 'Failed to decrypt shared secret'
      );
    } finally {
      setIsDecrypting(false);
    }
  };

  const handleCopy = async (text: string, fieldName: string) => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleRevoke = async (shareId: string, itemTitle: string) => {
    if (!window.confirm(`Revoke sharing for "${itemTitle}"? The recipient will lose access.`)) {
      return;
    }

    try {
      await revokeShareApi(shareId);
      await loadShares();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to revoke share');
    }
  };

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-6xl w-full select-none">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
              <Share2 className="w-4 h-4" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Shared Items
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            End-to-end encrypted sharing. Passwords are encrypted specifically for each recipient using RSA-OAEP + AES-256-GCM.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
          <button
            type="button"
            onClick={() => setActiveTab('RECEIVED')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all ${
              activeTab === 'RECEIVED'
                ? 'bg-white text-blue-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Inbox className="w-3.5 h-3.5" />
            <span>Shared With Me ({receivedShares.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('SENT')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all ${
              activeTab === 'SENT'
                ? 'bg-white text-blue-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            <span>Shared By Me ({sentShares.length})</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-sm text-red-700">
          <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* SHARED WITH ME LIST */}
      {activeTab === 'RECEIVED' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          {isLoading ? (
            <div className="p-8 text-center text-xs text-slate-400">Loading shared items...</div>
          ) : receivedShares.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
                <Inbox className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">No items shared with you</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                When another user shares a credential with your email, it will appear here with end-to-end encryption.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Title & Item</th>
                    <th className="py-3 px-3">Username / Email</th>
                    <th className="py-3 px-3">Shared By</th>
                    <th className="py-3 px-3">Permission</th>
                    <th className="py-3 px-3">Date Shared</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {receivedShares.map((share) => (
                    <tr
                      key={share.id}
                      className="hover:bg-slate-50/70 transition-colors group cursor-pointer"
                      onClick={() => handleOpenViewModal(share)}
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                            <Lock className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <span className="font-semibold text-sm text-slate-900 truncate block">
                              {share.vaultItem?.title || 'Shared Item'}
                            </span>
                            {share.vaultItem?.websiteUrl && (
                              <span className="text-xs text-slate-400 truncate block">
                                {share.vaultItem.websiteUrl.replace(/^https?:\/\//, '')}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-3 text-slate-700">
                        {share.vaultItem?.username || '—'}
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="text-xs">
                          <span className="font-medium text-slate-800 block">
                            {share.owner?.name || 'Owner'}
                          </span>
                          <span className="text-slate-400 block truncate max-w-[150px]">
                            {share.owner?.email}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <Badge variant="secondary" className="text-[10px] py-0">
                          View Only
                        </Badge>
                      </td>

                      <td className="py-3.5 px-3 text-xs text-slate-500">
                        {new Date(share.createdAt).toLocaleDateString()}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenViewModal(share);
                          }}
                          className="gap-1 shadow-sm text-xs font-semibold"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* SHARED BY ME LIST */}
      {activeTab === 'SENT' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          {isLoading ? (
            <div className="p-8 text-center text-xs text-slate-400">Loading shared items...</div>
          ) : sentShares.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
                <Send className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">No active shares</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                You have not shared any credentials yet. Open any item in your Vault to share it securely with a registered user.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Item Title</th>
                    <th className="py-3 px-3">Recipient</th>
                    <th className="py-3 px-3">Permission</th>
                    <th className="py-3 px-3">Shared Date</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sentShares.map((share) => (
                    <tr key={share.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4 font-semibold text-slate-900">
                        {share.vaultItem?.title || 'Vault Item'}
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="text-xs">
                          <span className="font-medium text-slate-800 block">
                            {share.recipient?.name || 'User'}
                          </span>
                          <span className="text-slate-400 block truncate max-w-[180px]">
                            {share.recipient?.email}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <Badge variant="secondary" className="text-[10px] py-0">
                          View Only
                        </Badge>
                      </td>

                      <td className="py-3.5 px-3 text-xs text-slate-500">
                        {new Date(share.createdAt).toLocaleDateString()}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            handleRevoke(share.id, share.vaultItem?.title || 'item')
                          }
                          className="gap-1 text-xs text-red-600 hover:text-red-700 hover:bg-red-50 hover:border-red-200"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Revoke Access</span>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* LAZY VIEW MODAL */}
      {viewingShare && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    {viewingShare.vaultItem?.title}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Shared by {viewingShare.owner?.name} ({viewingShare.owner?.email})
                  </p>
                </div>
              </div>

              <button
                onClick={() => setViewingShare(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              {decryptError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center justify-between text-sm text-red-700">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                    <span>{decryptError}</span>
                  </div>
                  {!isUnlocked && (
                    <Button size="sm" onClick={openUnlockModal}>
                      Unlock Vault
                    </Button>
                  )}
                </div>
              )}

              {/* Username */}
              {viewingShare.vaultItem?.username && (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold uppercase text-slate-400">
                      Username / Email
                    </span>
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {viewingShare.vaultItem.username}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      handleCopy(viewingShare.vaultItem!.username!, 'username')
                    }
                  >
                    {copiedField === 'username' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600 mr-1" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 mr-1" />
                    )}
                    {copiedField === 'username' ? 'Copied' : 'Copy'}
                  </Button>
                </div>
              )}

              {/* Decrypted Password */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                <div className="min-w-0 flex-1 mr-3">
                  <span className="text-[11px] font-semibold uppercase text-slate-400">
                    Password
                  </span>
                  <p className="font-mono text-sm font-semibold text-slate-900">
                    {isDecrypting
                      ? 'Decrypting with your private key...'
                      : showPassword
                      ? decryptedSecrets?.password || '—'
                      : '••••••••••••••••'}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-200 rounded-lg"
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      handleCopy(decryptedSecrets?.password || '', 'password')
                    }
                    disabled={!decryptedSecrets?.password}
                  >
                    {copiedField === 'password' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600 mr-1" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 mr-1" />
                    )}
                    {copiedField === 'password' ? 'Copied' : 'Copy'}
                  </Button>
                </div>
              </div>

              {/* Website Launcher */}
              {viewingShare.vaultItem?.websiteUrl && (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold uppercase text-slate-400">
                      Website URL
                    </span>
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {viewingShare.vaultItem.websiteUrl}
                    </p>
                  </div>
                  <a
                    href={
                      viewingShare.vaultItem.websiteUrl.startsWith('http')
                        ? viewingShare.vaultItem.websiteUrl
                        : `https://${viewingShare.vaultItem.websiteUrl}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline px-3 py-1.5 bg-white border border-slate-200 rounded-lg shadow-sm"
                  >
                    <span>Launch</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}

              {/* Notes */}
              {decryptedSecrets?.notes && (
                <div className="space-y-1 pt-1">
                  <span className="text-[11px] font-semibold uppercase text-slate-400">
                    Secure Notes
                  </span>
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 whitespace-pre-wrap">
                    {decryptedSecrets.notes}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex justify-end">
              <Button size="sm" onClick={() => setViewingShare(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <VaultUnlockModal />
    </div>
  );
};

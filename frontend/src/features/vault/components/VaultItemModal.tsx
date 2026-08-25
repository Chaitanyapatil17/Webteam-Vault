import React, { useState, useEffect } from 'react';
import {
  X,
  Eye,
  EyeOff,
  Copy,
  Check,
  ExternalLink,
  Edit2,
  Trash2,
  Lock,
  FileText,
  CreditCard,
  User as UserIcon,
  Folder as FolderIcon,
  AlertCircle,
  Wand2,
  Share2,
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Badge } from '../../../components/ui/Badge';
import { VaultItemType, DecryptedSecrets } from '../../../types';
import { useVaultStore } from '../stores/useVaultStore';
import { useVaultData, useVaultMutations } from '../hooks/useVaultData';
import { encryptSecrets, decryptSecrets } from '../services/vaultCrypto';
import { PasswordGeneratorWidget } from './PasswordGeneratorWidget';
import { evaluatePasswordStrength } from '../../../lib/passwordStrength';

export const VaultItemModal: React.FC = () => {
  const {
    isItemModalOpen,
    selectedItem,
    modalMode,
    initialItemData,
    vaultKey,
    closeItemModal,
    openItemModal,
    openUnlockModal,
    openShareModal,
  } = useVaultStore();

  const { folders } = useVaultData();
  const { createItem, updateItem, deleteItem } = useVaultMutations();

  // Form State
  const [type, setType] = useState<VaultItemType>('LOGIN');
  const [title, setTitle] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [folderId, setFolderId] = useState<string>('');

  // Card specific fields
  const [cardNumber, setCardNumber] = useState('');
  const [cardholderName, setCardholderName] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');

  // Identity specific fields
  const [fullName, setFullName] = useState('');
  const [idNumber, setIdNumber] = useState('');

  // Decrypted View State
  const [decryptedSecrets, setDecryptedSecrets] = useState<DecryptedSecrets | null>(null);
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [showGenerator, setShowGenerator] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize or decrypt on open
  useEffect(() => {
    if (!isItemModalOpen) {
      setDecryptedSecrets(null);
      setError(null);
      setShowGenerator(false);
      setShowPassword(false);
      return;
    }

    if (modalMode === 'create') {
      setType(initialItemData?.type || 'LOGIN');
      setTitle(initialItemData?.title || '');
      setUsername(initialItemData?.username || '');
      setPassword(initialItemData?.password || '');
      setWebsiteUrl(initialItemData?.websiteUrl || '');
      setNotes(initialItemData?.notes || '');
      setFolderId('');
      setCardNumber('');
      setCardholderName('');
      setExpiryDate('');
      setCvv('');
      setFullName('');
      setIdNumber('');
      setDecryptedSecrets(null);
      return;
    }

    if (selectedItem) {
      setType(selectedItem.type);
      setTitle(selectedItem.title);
      setUsername(selectedItem.username || '');
      setWebsiteUrl(selectedItem.websiteUrl || '');
      setFolderId(selectedItem.folderId || '');

      // Decrypt secret payload if vaultKey is present
      if (vaultKey && selectedItem.encryptedData) {
        setIsDecrypting(true);
        decryptSecrets<DecryptedSecrets>(selectedItem.encryptedData, vaultKey)
          .then((secrets) => {
            setDecryptedSecrets(secrets);
            setPassword(secrets.password || '');
            setNotes(secrets.notes || '');
            setCardNumber(secrets.cardNumber || '');
            setCardholderName(secrets.cardholderName || '');
            setExpiryDate(secrets.expiryDate || '');
            setCvv(secrets.cvv || '');
            setFullName(secrets.fullName || '');
            setIdNumber(secrets.idNumber || '');
          })
          .catch((err) => {
            setError(err.message || 'Decryption failed');
          })
          .finally(() => {
            setIsDecrypting(false);
          });
      } else if (!vaultKey) {
        setError('Vault is locked. Unlock to decrypt secrets.');
      }
    }
  }, [isItemModalOpen, modalMode, selectedItem, initialItemData, vaultKey]);

  if (!isItemModalOpen) return null;

  const handleCopy = async (text: string, fieldName: string) => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleShare = () => {
    if (selectedItem) {
      openShareModal(selectedItem);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please provide a title for this item');
      return;
    }

    if (!vaultKey) {
      openUnlockModal();
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      // Build secret payload object based on type
      let payloadToEncrypt: Record<string, unknown> = {};
      if (type === 'LOGIN') {
        payloadToEncrypt = { password, notes };
      } else if (type === 'SECURE_NOTE') {
        payloadToEncrypt = { notes };
      } else if (type === 'CARD') {
        payloadToEncrypt = { cardNumber, cvv, cardholderName, expiryDate, notes };
      } else if (type === 'IDENTITY') {
        payloadToEncrypt = { fullName, idNumber, notes };
      }

      // Encrypt client-side using AES-256-GCM v1 format
      const encryptedData = await encryptSecrets(payloadToEncrypt, vaultKey);

      if (modalMode === 'create') {
        await createItem({
          type,
          title: title.trim(),
          username: username.trim() || null,
          websiteUrl: websiteUrl.trim() || null,
          encryptedData,
          folderId: folderId || null,
        });
      } else if (modalMode === 'edit' && selectedItem) {
        await updateItem({
          id: selectedItem.id,
          payload: {
            type,
            title: title.trim(),
            username: username.trim() || null,
            websiteUrl: websiteUrl.trim() || null,
            encryptedData,
            folderId: folderId || null,
          },
        });
      }

      closeItemModal();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Operation failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedItem) return;
    if (!window.confirm(`Are you sure you want to delete "${selectedItem.title}"?`)) return;

    try {
      setIsSubmitting(true);
      await deleteItem(selectedItem.id);
      closeItemModal();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete item');
      setIsSubmitting(false);
    }
  };

  const strength = evaluatePasswordStrength(password);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-2xl rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              {type === 'LOGIN' && <Lock className="w-5 h-5" />}
              {type === 'SECURE_NOTE' && <FileText className="w-5 h-5" />}
              {type === 'CARD' && <CreditCard className="w-5 h-5" />}
              {type === 'IDENTITY' && <UserIcon className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {modalMode === 'create'
                  ? 'Add Vault Item'
                  : modalMode === 'edit'
                  ? `Edit: ${selectedItem?.title}`
                  : selectedItem?.title}
              </h2>
              <p className="text-xs text-slate-500">
                {modalMode === 'create'
                  ? 'Client-side end-to-end encrypted secret'
                  : modalMode === 'edit'
                  ? 'Modify secret credentials'
                  : `Type: ${selectedItem?.type}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {modalMode === 'view' && selectedItem && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleShare}
                  title="Share item"
                  className="text-slate-600 hover:text-blue-600"
                >
                  <Share2 className="w-4 h-4 mr-1.5" />
                  Share
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => openItemModal(selectedItem, 'edit')}
                  title="Edit item"
                >
                  <Edit2 className="w-4 h-4 mr-1.5" />
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  onClick={handleDelete}
                  title="Delete item"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </>
            )}
            <button
              onClick={closeItemModal}
              className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center justify-between text-sm text-red-700">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                <span>{error}</span>
              </div>
              {!vaultKey && (
                <Button size="sm" variant="primary" onClick={openUnlockModal}>
                  Unlock Vault
                </Button>
              )}
            </div>
          )}

          {/* VIEW MODE */}
          {modalMode === 'view' && (
            <div className="space-y-4">
              {/* Username Field */}
              {selectedItem?.username && (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                  <div className="min-w-0">
                    <span className="text-xs font-semibold uppercase text-slate-400">Username / Email</span>
                    <p className="text-sm font-medium text-slate-900 truncate">{selectedItem.username}</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopy(selectedItem.username!, 'username')}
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

              {/* Password Field (Encrypted) */}
              {selectedItem?.type === 'LOGIN' && (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                  <div className="min-w-0 flex-1 mr-3">
                    <span className="text-xs font-semibold uppercase text-slate-400">Password</span>
                    <p className="font-mono text-sm font-semibold text-slate-900">
                      {isDecrypting
                        ? 'Decrypting...'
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
                      onClick={() => handleCopy(decryptedSecrets?.password || '', 'password')}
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
              )}

              {/* Website Launcher */}
              {selectedItem?.websiteUrl && (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                  <div className="min-w-0">
                    <span className="text-xs font-semibold uppercase text-slate-400">Website URL</span>
                    <p className="text-sm font-medium text-slate-900 truncate">{selectedItem.websiteUrl}</p>
                  </div>
                  <a
                    href={
                      selectedItem.websiteUrl.startsWith('http')
                        ? selectedItem.websiteUrl
                        : `https://${selectedItem.websiteUrl}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline px-3 py-1.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 shadow-sm"
                  >
                    <span>Launch</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}

              {/* Folder badge */}
              <div className="flex items-center gap-2 pt-2">
                <span className="text-xs text-slate-500">Folder:</span>
                {selectedItem?.folder ? (
                  <Badge variant="secondary" className="gap-1">
                    <FolderIcon className="w-3 h-3 text-blue-500" />
                    <span>{selectedItem.folder.name}</span>
                  </Badge>
                ) : (
                  <span className="text-xs text-slate-400">Unfiled</span>
                )}
              </div>

              {/* Secure Notes (Encrypted) */}
              {decryptedSecrets?.notes && (
                <div className="space-y-1 pt-2">
                  <span className="text-xs font-semibold uppercase text-slate-400">Secure Notes</span>
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 whitespace-pre-wrap">
                    {decryptedSecrets.notes}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* CREATE / EDIT FORM */}
          {(modalMode === 'create' || modalMode === 'edit') && (
            <form id="vault-item-form" onSubmit={handleSubmit} className="space-y-4">
              {/* Type Switcher (only in create mode) */}
              {modalMode === 'create' && (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600">Item Type</label>
                  <div className="grid grid-cols-4 gap-2">
                    {(['LOGIN', 'SECURE_NOTE', 'CARD', 'IDENTITY'] as VaultItemType[]).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setType(t)}
                        className={`py-2 px-3 text-xs font-semibold rounded-lg border flex flex-col items-center gap-1 transition-all ${
                          type === t
                            ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-sm'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {t === 'LOGIN' && <Lock className="w-4 h-4" />}
                        {t === 'SECURE_NOTE' && <FileText className="w-4 h-4" />}
                        {t === 'CARD' && <CreditCard className="w-4 h-4" />}
                        {t === 'IDENTITY' && <UserIcon className="w-4 h-4" />}
                        <span>{t === 'LOGIN' ? 'Login' : t === 'SECURE_NOTE' ? 'Note' : t === 'CARD' ? 'Card' : 'Identity'}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Title */}
              <Input
                label="Title"
                placeholder="e.g. GitHub Account, Personal Gmail, AWS Console"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                disabled={isSubmitting}
              />

              {/* Login Fields */}
              {type === 'LOGIN' && (
                <>
                  <Input
                    label="Username / Email"
                    placeholder="user@example.com"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    disabled={isSubmitting}
                  />

                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium text-slate-700">Password</label>
                      <button
                        type="button"
                        onClick={() => setShowGenerator(!showGenerator)}
                        className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1"
                      >
                        <Wand2 className="w-3.5 h-3.5" />
                        <span>{showGenerator ? 'Hide Generator' : 'Generate Password'}</span>
                      </button>
                    </div>

                    <div className="relative">
                      <Input
                        type={showPassword ? 'text' : 'password'}
                        placeholder="••••••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        disabled={isSubmitting}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 focus:outline-none"
                        tabIndex={-1}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>

                    {/* Password Strength */}
                    {password.length > 0 && (
                      <div className="flex items-center justify-between text-xs pt-1 px-1">
                        <span className="text-slate-500">Strength:</span>
                        <span className={`font-semibold ${strength.color}`}>{strength.label}</span>
                      </div>
                    )}
                  </div>

                  {/* Generator Popup */}
                  {showGenerator && (
                    <PasswordGeneratorWidget
                      onSelectPassword={(pwd) => {
                        setPassword(pwd);
                        setShowGenerator(false);
                      }}
                    />
                  )}

                  <Input
                    label="Website URL"
                    placeholder="https://github.com"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    disabled={isSubmitting}
                  />
                </>
              )}

              {/* Card Fields */}
              {type === 'CARD' && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <Input
                      label="Cardholder Name"
                      placeholder="Jane Doe"
                      value={cardholderName}
                      onChange={(e) => setCardholderName(e.target.value)}
                      disabled={isSubmitting}
                    />
                  </div>
                  <div className="col-span-2">
                    <Input
                      label="Card Number"
                      placeholder="4111 2222 3333 4444"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      disabled={isSubmitting}
                    />
                  </div>
                  <Input
                    label="Expiry Date"
                    placeholder="MM/YY"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    disabled={isSubmitting}
                  />
                  <Input
                    label="CVV"
                    placeholder="123"
                    type="password"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>
              )}

              {/* Identity Fields */}
              {type === 'IDENTITY' && (
                <div className="space-y-3">
                  <Input
                    label="Full Name"
                    placeholder="Jane Doe"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    disabled={isSubmitting}
                  />
                  <Input
                    label="ID / Passport Number"
                    placeholder="A12345678"
                    value={idNumber}
                    onChange={(e) => setIdNumber(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>
              )}

              {/* Folder Selector */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Folder</label>
                <select
                  value={folderId}
                  onChange={(e) => setFolderId(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">No Folder (Unfiled)</option>
                  {folders.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Notes */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Secure Notes (Encrypted)</label>
                <textarea
                  rows={3}
                  placeholder="Additional secret notes, recovery codes, or security questions..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full p-3 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-3">
          <Button variant="outline" size="sm" onClick={closeItemModal} disabled={isSubmitting}>
            {modalMode === 'view' ? 'Close' : 'Cancel'}
          </Button>
          {(modalMode === 'create' || modalMode === 'edit') && (
            <Button
              type="submit"
              form="vault-item-form"
              size="sm"
              isLoading={isSubmitting}
              disabled={isSubmitting}
            >
              {modalMode === 'create' ? 'Save Item' : 'Save Changes'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

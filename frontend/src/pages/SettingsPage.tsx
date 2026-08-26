import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { useAuthStore } from '../stores/authStore';
import { useVaultStore } from '../features/vault/stores/useVaultStore';
import { updateUserProfile } from '../services/authApi';
import {
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  KeyRound,
  Cpu,
  Lock,
  Unlock,
  Share2,
  User,
  Sliders,
  Shield,
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { user, updateUser } = useAuthStore();
  const { isUnlocked, userPrivateKey, lockVault, openUnlockModal } = useVaultStore();
  const [name, setName] = useState(user?.name || '');
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    setErrorMessage(null);

    if (!name.trim()) {
      setErrorMessage('Name cannot be empty.');
      return;
    }

    try {
      setIsSaving(true);
      const updated = await updateUserProfile({ name: name.trim() });
      updateUser(updated);
      setSuccessMessage('Profile name updated successfully.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to update profile.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-5xl w-full select-none">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
            <Sliders className="w-4 h-4" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Settings & Security
          </h1>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Manage your account profile, cryptographic configuration, and zero-knowledge vault parameters.
        </p>
      </div>

      <div className="space-y-6">
        {/* 1. Account Profile Card */}
        <Card className="border-slate-200 shadow-sm rounded-2xl">
          <form onSubmit={handleUpdateProfile}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-blue-600" />
                  <CardTitle>Account Details</CardTitle>
                </div>
                <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-200 text-xs">
                  Active User
                </Badge>
              </div>
              <CardDescription>Update your display name and view account metadata.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {successMessage && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-xs text-emerald-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{successMessage}</span>
                </div>
              )}

              {errorMessage && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-xs text-red-700">
                  <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <Input
                label="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                required
                disabled={isSaving}
              />

              <Input
                label="Email Address"
                value={user?.email || ''}
                disabled
                helperText="Email address is used for authentication and end-to-end credential sharing."
              />

              <Input
                label="Account Registered"
                value={user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                disabled
              />
            </CardContent>
            <CardFooter className="bg-slate-50/60 border-t border-slate-100 rounded-b-2xl p-4 flex justify-end">
              <Button type="submit" isLoading={isSaving} disabled={isSaving} className="text-xs font-semibold">
                Save Profile
              </Button>
            </CardFooter>
          </form>
        </Card>

        {/* 2. Vault Security & Encryption Architecture */}
        <Card className="border-slate-200 shadow-sm rounded-2xl">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                <CardTitle>Vault Security & Encryption</CardTitle>
              </div>
              <Badge variant="secondary" className="gap-1 bg-emerald-50 text-emerald-700 border-emerald-200 text-xs">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Zero-Knowledge Active</span>
              </Badge>
            </div>
            <CardDescription>
              W3C Web Cryptography parameters safeguarding your Webteam Vault.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* PBKDF2 */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wider">
                  <Cpu className="w-4 h-4 text-blue-600" />
                  <span>Key Derivation</span>
                </div>
                <p className="text-sm font-bold text-slate-900">PBKDF2-HMAC-SHA-256</p>
                <p className="text-xs text-slate-500">600,000 computation rounds • 256-bit derived VaultKey</p>
              </div>

              {/* AES-256-GCM */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wider">
                  <KeyRound className="w-4 h-4 text-blue-600" />
                  <span>Symmetric Cipher</span>
                </div>
                <p className="text-sm font-bold text-slate-900">AES-256-GCM (v1)</p>
                <p className="text-xs text-slate-500">96-bit random IV • 128-bit authentication tag per item</p>
              </div>

              {/* In-Memory Status */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wider">
                    {isUnlocked ? <Unlock className="w-4 h-4 text-emerald-600" /> : <Lock className="w-4 h-4 text-amber-600" />}
                    <span>In-Memory RAM Status</span>
                  </div>
                  {isUnlocked ? (
                    <Button size="sm" variant="outline" onClick={lockVault} className="text-xs h-7 text-amber-700 border-amber-200 hover:bg-amber-50">
                      Lock Vault
                    </Button>
                  ) : (
                    <Button size="sm" onClick={openUnlockModal} className="text-xs h-7">
                      Unlock Vault
                    </Button>
                  )}
                </div>
                <p className={`text-sm font-bold ${isUnlocked ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {isUnlocked ? 'VaultKey Unlocked in RAM' : 'VaultKey Locked / Purged'}
                </p>
                <p className="text-xs text-slate-500">Master keys are never written to disk, localStorage, or cookies.</p>
              </div>

              {/* Asymmetric Sharing */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wider">
                  <Share2 className="w-4 h-4 text-indigo-600" />
                  <span>E2E Sharing Keypair</span>
                </div>
                <p className="text-sm font-bold text-slate-900">
                  {user?.publicKey ? 'RSA-OAEP 2048-bit (SHA-256)' : 'Initializing...'}
                </p>
                <p className="text-xs text-slate-500">
                  {userPrivateKey ? 'Private key decrypted in memory' : 'Private key locked on server'}
                </p>
              </div>
            </div>

            <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl text-xs text-blue-900 space-y-1">
              <span className="font-bold flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-blue-600" />
                Zero Backend Plaintext Policy
              </span>
              <p className="text-slate-600">
                Your master password derives the VaultKey entirely in your browser. The server only receives ciphertext envelopes and is cryptographically incapable of viewing your secrets.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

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
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { user, updateUser } = useAuthStore();
  const { isUnlocked, userPrivateKey } = useVaultStore();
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
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500">Manage your account and profile settings.</p>
      </div>

      <div className="space-y-6">
        {/* Profile Card */}
        <Card>
          <form onSubmit={handleUpdateProfile}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Personal Information</CardTitle>
                <Badge variant="default">Active Account</Badge>
              </div>
              <CardDescription>Update your display name and view account details.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {successMessage && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-2 text-sm text-emerald-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{successMessage}</span>
                </div>
              )}

              {errorMessage && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-sm text-red-700">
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
                helperText="Email address is used for authentication and password sharing."
              />

              <Input
                label="Account Created"
                value={user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                disabled
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" isLoading={isSaving} disabled={isSaving}>
                Save Changes
              </Button>
            </CardFooter>
          </form>
        </Card>

        {/* Security & Cryptography Architecture Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-blue-600" />
                <CardTitle>Vault Security & Encryption</CardTitle>
              </div>
              <Badge variant="secondary" className="gap-1 bg-emerald-50 text-emerald-700 border-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Active & Verified</span>
              </Badge>
            </div>
            <CardDescription>
              Overview of active client-side cryptographic parameters, key derivation, and sharing keys.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Vault Key Derivation */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wider">
                  <Cpu className="w-4 h-4 text-blue-600" />
                  <span>Key Derivation</span>
                </div>
                <p className="text-sm font-semibold text-slate-900">PBKDF2-HMAC-SHA-256</p>
                <p className="text-xs text-slate-500">600,000 iterations • 256-bit derived VaultKey</p>
              </div>

              {/* Symmetric Cipher */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wider">
                  <KeyRound className="w-4 h-4 text-blue-600" />
                  <span>Symmetric Cipher</span>
                </div>
                <p className="text-sm font-semibold text-slate-900">AES-256-GCM (v1)</p>
                <p className="text-xs text-slate-500">96-bit fresh IV • 128-bit authentication tag</p>
              </div>

              {/* In-Memory Vault Key Status */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wider">
                  {isUnlocked ? <Unlock className="w-4 h-4 text-emerald-600" /> : <Lock className="w-4 h-4 text-amber-600" />}
                  <span>VaultKey In-Memory Status</span>
                </div>
                <p className={`text-sm font-semibold ${isUnlocked ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {isUnlocked ? 'Unlocked in Volatile Memory' : 'Locked (Purged)'}
                </p>
                <p className="text-xs text-slate-500">Never stored in localStorage, sessionStorage, or cookies</p>
              </div>

              {/* Asymmetric Sharing Keypair */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wider">
                  <Share2 className="w-4 h-4 text-indigo-600" />
                  <span>E2E Sharing Keypair</span>
                </div>
                <p className="text-sm font-semibold text-slate-900">
                  {user?.publicKey ? 'RSA-OAEP 2048-bit (SHA-256)' : 'Initializing...'}
                </p>
                <p className="text-xs text-slate-500">
                  {userPrivateKey ? 'Private key decrypted in memory' : 'Private key locked on server'}
                </p>
              </div>
            </div>

            <div className="p-3 bg-blue-50/70 border border-blue-100 rounded-xl text-xs text-blue-800 space-y-1">
              <span className="font-bold block">Zero Backend Plaintext Policy:</span>
              <p>
                Your master password derives the VaultKey in your browser using the Web Crypto API. The server only receives ciphertext payloads and cannot decrypt your credentials.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

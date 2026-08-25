import React, { useState } from 'react';
import { Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../../../components/ui/Card';
import { useAuthStore } from '../../../stores/authStore';
import { useVaultStore } from '../stores/useVaultStore';

export const VaultUnlockModal: React.FC = () => {
  const { user } = useAuthStore();
  const { isUnlockModalOpen, isUnlocked, unlockVault, closeUnlockModal } = useVaultStore();

  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // If already unlocked or modal closed, do not render
  if (isUnlocked || !isUnlockModalOpen) {
    return null;
  }

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!password) {
      setError('Please enter your master password to unlock your vault.');
      return;
    }

    if (!user?.vaultSalt) {
      setError('User vault salt is missing. Please re-login.');
      return;
    }

    try {
      setIsUnlocking(true);
      await unlockVault(password, user);
      setPassword('');
      closeUnlockModal();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to unlock vault');
    } finally {
      setIsUnlocking(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="shadow-2xl border-slate-300">
          <form onSubmit={handleUnlock}>
            <CardHeader className="text-center space-y-2">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-100 text-blue-600 mx-auto">
                <Lock className="w-6 h-6" />
              </div>
              <CardTitle className="text-xl">Unlock Your Vault</CardTitle>
              <CardDescription>
                Your session is active, but your vault encryption key was purged on refresh. Enter your master password to decrypt your secrets.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-sm text-red-700">
                  <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="relative">
                <Input
                  label="Master Password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••••••"
                  autoFocus
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  disabled={isUnlocking}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-9 text-slate-400 hover:text-slate-600 focus:outline-none"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </CardContent>

            <CardFooter className="flex gap-3">
              <Button
                type="submit"
                className="w-full"
                isLoading={isUnlocking}
                disabled={isUnlocking}
              >
                Unlock Vault
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
};

import React, { useState, useEffect, useCallback } from 'react';
import { KeyRound, RefreshCw, Copy, Check, Plus, ShieldCheck } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card';
import { generateSecurePassword, PasswordGeneratorOptions } from '../lib/passwordGenerator';
import { evaluatePasswordStrength } from '../lib/passwordStrength';
import { useVaultStore } from '../features/vault/stores/useVaultStore';
import { VaultItemModal } from '../features/vault/components/VaultItemModal';
import { VaultUnlockModal } from '../features/vault/components/VaultUnlockModal';

export const GeneratorPage: React.FC = () => {
  const { openItemModal, isUnlocked, openUnlockModal } = useVaultStore();

  const [options, setOptions] = useState<PasswordGeneratorOptions>({
    length: 16,
    includeUppercase: true,
    includeLowercase: true,
    includeNumbers: true,
    includeSymbols: true,
    excludeAmbiguous: false,
  });

  const [password, setPassword] = useState('');
  const [copied, setCopied] = useState(false);

  const handleGenerate = useCallback(() => {
    const pwd = generateSecurePassword(options);
    setPassword(pwd);
    setCopied(false);
  }, [options]);

  useEffect(() => {
    handleGenerate();
  }, [handleGenerate]);

  const handleCopy = async () => {
    if (!password) return;
    await navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCreateItem = () => {
    if (!isUnlocked) {
      openUnlockModal();
    } else {
      openItemModal(null, 'create', { password });
    }
  };

  const strength = evaluatePasswordStrength(password);

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-4xl w-full select-none">
      <div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
            <KeyRound className="w-4 h-4" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Password Generator
          </h1>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Generate strong, cryptographically unbiased random passwords using client-side Web Crypto and rejection sampling.
        </p>
      </div>

      <Card className="border-slate-200 shadow-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Generated Password</CardTitle>
            <span className={`text-xs font-bold ${strength.color}`}>{strength.label}</span>
          </div>
          <CardDescription>
            High-entropy credential ready for your accounts.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Output Display Box */}
          <div className="bg-slate-50 border border-slate-300 rounded-xl p-4 flex items-center justify-between gap-3 shadow-inner">
            <input
              type="text"
              readOnly
              value={password}
              className="w-full font-mono text-lg font-bold text-slate-900 bg-transparent focus:outline-none select-all tracking-wider"
            />
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleGenerate}
                title="Generate new password"
                className="p-2 text-slate-500 hover:text-blue-600 hover:bg-white rounded-lg transition-colors border border-transparent hover:border-slate-200"
              >
                <RefreshCw className="w-5 h-5" />
              </button>
              <Button size="sm" variant="outline" onClick={handleCopy} className="gap-1.5">
                {copied ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </Button>
            </div>
          </div>

          {/* Strength Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-slate-500 font-medium">
              <span>Entropy Score</span>
              <span className="font-semibold text-slate-700">{strength.score}/4</span>
            </div>
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden flex gap-1 border border-slate-200">
              {[1, 2, 3, 4, 5].map((lvl) => (
                <div
                  key={lvl}
                  className={`h-full flex-1 rounded-full transition-all duration-300 ${
                    lvl <= strength.score + 1 ? strength.barColor : 'bg-slate-200'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Configuration Controls */}
          <div className="space-y-5 pt-2 border-t border-slate-100">
            {/* Length Slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm font-semibold text-slate-800">
                <span>Password Length</span>
                <span className="px-2.5 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xs font-bold border border-blue-200">
                  {options.length} characters
                </span>
              </div>
              <input
                type="range"
                min="8"
                max="64"
                value={options.length}
                onChange={(e) =>
                  setOptions({ ...options, length: parseInt(e.target.value, 10) })
                }
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>8 chars (min)</span>
                <span>32 chars</span>
                <span>64 chars (max)</span>
              </div>
            </div>

            {/* Character Set Checkboxes */}
            <div className="space-y-2.5">
              <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                Character Options
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-100/70 transition-colors">
                  <input
                    type="checkbox"
                    checked={options.includeUppercase}
                    onChange={(e) =>
                      setOptions({ ...options, includeUppercase: e.target.checked })
                    }
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <div className="text-xs">
                    <span className="font-semibold text-slate-800 block">Uppercase (A-Z)</span>
                    <span className="text-slate-400">ABCDEF...</span>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-100/70 transition-colors">
                  <input
                    type="checkbox"
                    checked={options.includeLowercase}
                    onChange={(e) =>
                      setOptions({ ...options, includeLowercase: e.target.checked })
                    }
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <div className="text-xs">
                    <span className="font-semibold text-slate-800 block">Lowercase (a-z)</span>
                    <span className="text-slate-400">abcdef...</span>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-100/70 transition-colors">
                  <input
                    type="checkbox"
                    checked={options.includeNumbers}
                    onChange={(e) =>
                      setOptions({ ...options, includeNumbers: e.target.checked })
                    }
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <div className="text-xs">
                    <span className="font-semibold text-slate-800 block">Numbers (0-9)</span>
                    <span className="text-slate-400">0123456789</span>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-100/70 transition-colors">
                  <input
                    type="checkbox"
                    checked={options.includeSymbols}
                    onChange={(e) =>
                      setOptions({ ...options, includeSymbols: e.target.checked })
                    }
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <div className="text-xs">
                    <span className="font-semibold text-slate-800 block">Symbols (!@#$)</span>
                    <span className="text-slate-400">!@#$%^&*()_+-=</span>
                  </div>
                </label>
              </div>
            </div>

            {/* Exclude Ambiguous */}
            <label className="flex items-center gap-2.5 text-xs text-slate-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={options.excludeAmbiguous}
                onChange={(e) =>
                  setOptions({ ...options, excludeAmbiguous: e.target.checked })
                }
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>Exclude ambiguous characters (e.g. 1, l, I, 0, O, o)</span>
            </label>
          </div>
        </CardContent>

        <CardFooter className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50/70 border-t border-slate-200 p-4">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-blue-600" />
            <span>Generated using rejection sampling with Web Crypto API</span>
          </div>

          <Button onClick={handleCreateItem} className="w-full sm:w-auto gap-1.5">
            <Plus className="w-4 h-4" />
            <span>Create Vault Item with this Password</span>
          </Button>
        </CardFooter>
      </Card>

      {/* Modals */}
      <VaultItemModal />
      <VaultUnlockModal />
    </div>
  );
};

import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Copy, Check, ShieldCheck } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { generateSecurePassword, PasswordGeneratorOptions } from '../../../lib/passwordGenerator';
import { evaluatePasswordStrength } from '../../../lib/passwordStrength';

interface PasswordGeneratorWidgetProps {
  onSelectPassword?: (password: string) => void;
  className?: string;
}

export const PasswordGeneratorWidget: React.FC<PasswordGeneratorWidgetProps> = ({
  onSelectPassword,
  className = '',
}) => {
  const [options, setOptions] = useState<PasswordGeneratorOptions>({
    length: 16,
    includeUppercase: true,
    includeLowercase: true,
    includeNumbers: true,
    includeSymbols: true,
    excludeAmbiguous: false,
  });

  const [generatedPassword, setGeneratedPassword] = useState('');
  const [copied, setCopied] = useState(false);

  const handleGenerate = useCallback(() => {
    const pwd = generateSecurePassword(options);
    setGeneratedPassword(pwd);
    setCopied(false);
  }, [options]);

  useEffect(() => {
    handleGenerate();
  }, [handleGenerate]);

  const handleCopy = async () => {
    if (!generatedPassword) return;
    await navigator.clipboard.writeText(generatedPassword);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const strength = evaluatePasswordStrength(generatedPassword);

  return (
    <div className={`p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-4 ${className}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 uppercase tracking-wider">
          <ShieldCheck className="w-4 h-4 text-blue-600" />
          <span>Password Generator</span>
        </div>
        <span className={`text-xs font-bold ${strength.color}`}>{strength.label}</span>
      </div>

      {/* Generated Password Display */}
      <div className="flex items-center gap-2 bg-white border border-slate-300 rounded-lg p-2.5 shadow-sm">
        <input
          type="text"
          readOnly
          value={generatedPassword}
          className="w-full font-mono text-sm font-semibold text-slate-900 bg-transparent focus:outline-none select-all"
        />
        <button
          type="button"
          onClick={handleGenerate}
          title="Regenerate password"
          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded-md transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleCopy}
          title="Copy password"
          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded-md transition-colors"
        >
          {copied ? (
            <Check className="w-4 h-4 text-emerald-600" />
          ) : (
            <Copy className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Strength Bar */}
      <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden flex gap-1">
        {[1, 2, 3, 4, 5].map((lvl) => (
          <div
            key={lvl}
            className={`h-full flex-1 rounded-full transition-all duration-300 ${
              lvl <= strength.score + 1 ? strength.barColor : 'bg-slate-200'
            }`}
          />
        ))}
      </div>

      {/* Controls & Options */}
      <div className="space-y-3 pt-1">
        {/* Length Slider */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-medium text-slate-600">
            <span>Length</span>
            <span className="font-bold text-slate-900">{options.length}</span>
          </div>
          <input
            type="range"
            min="8"
            max="64"
            value={options.length}
            onChange={(e) =>
              setOptions({ ...options, length: parseInt(e.target.value, 10) })
            }
            className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />
        </div>

        {/* Character Type Checkboxes */}
        <div className="grid grid-cols-2 gap-2 text-xs text-slate-700">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={options.includeUppercase}
              onChange={(e) =>
                setOptions({ ...options, includeUppercase: e.target.checked })
              }
              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span>A-Z (Uppercase)</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={options.includeLowercase}
              onChange={(e) =>
                setOptions({ ...options, includeLowercase: e.target.checked })
              }
              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span>a-z (Lowercase)</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={options.includeNumbers}
              onChange={(e) =>
                setOptions({ ...options, includeNumbers: e.target.checked })
              }
              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span>0-9 (Numbers)</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={options.includeSymbols}
              onChange={(e) =>
                setOptions({ ...options, includeSymbols: e.target.checked })
              }
              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span>!@#$% (Symbols)</span>
          </label>
        </div>
      </div>

      {/* Action button */}
      {onSelectPassword && (
        <Button
          type="button"
          size="sm"
          className="w-full mt-2"
          onClick={() => onSelectPassword(generatedPassword)}
        >
          Use This Password
        </Button>
      )}
    </div>
  );
};

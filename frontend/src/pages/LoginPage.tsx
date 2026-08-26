import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Shield,
  Lock,
  KeyRound,
  ShieldCheck,
  Eye,
  EyeOff,
  AlertCircle,
  ArrowRight,
  ChevronLeft,
  CheckCircle2,
  Cpu,
  Info,
  X,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useAuthStore } from '../stores/authStore';

export const LoginPage: React.FC = () => {
  const [step, setStep] = useState<'email' | 'password'>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [showForgotModal, setShowForgotModal] = useState(false);

  const { login, isLoading, error: authError, clearError } = useAuthStore();
  const navigate = useNavigate();

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    clearError();

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      setLocalError('Please enter a valid email address.');
      return;
    }

    setStep('password');
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    clearError();

    if (!password) {
      setLocalError('Please enter your master password.');
      return;
    }

    try {
      await login({ email: email.trim(), password });
      navigate('/vault', { replace: true });
    } catch {
      // Handled by authStore error state
    }
  };

  const handleChangeEmail = () => {
    setStep('email');
    setPassword('');
    setLocalError(null);
    clearError();
  };

  const displayedError = localError || authError;

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-6 lg:p-8 font-sans antialiased text-slate-900">
      {/* Centered Two-Panel Authentication Card */}
      <div className="w-full max-w-4xl bg-white rounded-3xl border border-slate-200/90 shadow-2xl shadow-slate-200/70 overflow-hidden grid grid-cols-1 md:grid-cols-12">
        
        {/* ========================================================================= */}
        {/* LEFT PANEL: Interactive Authentication Form */}
        {/* ========================================================================= */}
        <div className="md:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-between space-y-8">
          {/* Top: Webteam Vault Branding */}
          <div className="space-y-6">
            <Link to="/" className="inline-flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
                <Shield className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-slate-900 text-base tracking-tight leading-tight">
                  Webteam Vault
                </span>
                <span className="text-[10px] uppercase font-bold text-blue-600 tracking-wider">
                  Client-Side Encrypted
                </span>
              </div>
            </Link>

            {/* Header Title */}
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                Sign in
              </h1>
              <p className="text-sm text-slate-500">
                to access your vault
              </p>
            </div>
          </div>

          {/* Form Body */}
          <div className="space-y-5">
            {displayedError && (
              <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-xs sm:text-sm text-red-700 animate-in fade-in duration-150">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <span>{displayedError}</span>
              </div>
            )}

            {/* STEP 1: Email Entry */}
            {step === 'email' && (
              <form onSubmit={handleEmailSubmit} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    Email address
                  </label>
                  <input
                    type="email"
                    required
                    autoFocus
                    autoComplete="email"
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (displayedError) clearError();
                    }}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all shadow-inner"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-600/25 transition-all gap-2"
                >
                  <span>Next</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>

                <p className="text-xs text-center text-slate-500 pt-2">
                  Don't have a vault yet?{' '}
                  <Link to="/register" className="text-blue-600 hover:underline font-bold">
                    Create account
                  </Link>
                </p>
              </form>
            )}

            {/* STEP 2: Password & Unlock */}
            {step === 'password' && (
              <form onSubmit={handlePasswordSubmit} className="space-y-5 animate-in fade-in slide-in-from-right-2 duration-200">
                {/* Entered Email Badge with "Change" Button */}
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs shrink-0">
                      {email.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
                      {email}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleChangeEmail}
                    className="text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline shrink-0"
                  >
                    Change
                  </button>
                </div>

                {/* Password Input */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                      Master Password
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowForgotModal(true)}
                      className="text-xs font-semibold text-blue-600 hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoFocus
                      autoComplete="current-password"
                      placeholder="••••••••••••"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (displayedError) clearError();
                      }}
                      disabled={isLoading}
                      className="w-full pl-4 pr-11 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-mono shadow-inner"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 focus:outline-none"
                      tabIndex={-1}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Unlock Button */}
                <Button
                  type="submit"
                  isLoading={isLoading}
                  disabled={isLoading}
                  className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-600/25 transition-all gap-2"
                >
                  <Lock className="w-4 h-4" />
                  <span>Unlock Vault</span>
                </Button>

                {/* Back to email link */}
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={handleChangeEmail}
                    className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 font-medium"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Back to email</span>
                  </button>

                  <Link to="/register" className="text-xs text-blue-600 hover:underline font-semibold">
                    Create new vault
                  </Link>
                </div>
              </form>
            )}
          </div>

          {/* Bottom Security Note */}
          <div className="pt-4 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Your vault is protected with zero-knowledge encryption.</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* RIGHT PANEL: Security Illustration & Protection Highlights */}
        {/* ========================================================================= */}
        <div className="md:col-span-5 bg-gradient-to-br from-[#f8fafc] via-[#f1f6fd] to-[#e8f1fd] p-8 sm:p-10 border-t md:border-t-0 md:border-l border-slate-200/80 flex flex-col justify-between space-y-8">
          <div className="space-y-6">
            {/* Top Badge */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100/80 border border-blue-200 text-blue-700 text-xs font-bold uppercase tracking-wider">
              <Shield className="w-3.5 h-3.5 text-blue-600" />
              <span>Zero-Knowledge Security</span>
            </div>

            {/* Headline */}
            <div className="space-y-2">
              <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                Your secrets, protected.
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Sensitive vault data is encrypted in your browser using W3C Web Cryptography. We never store or transmit your master password.
              </p>
            </div>

            {/* Security Architecture Highlights */}
            <div className="space-y-3.5 pt-2">
              <div className="p-3.5 bg-white/90 backdrop-blur-sm rounded-2xl border border-slate-200/90 shadow-sm space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                  <Lock className="w-4 h-4 text-blue-600" />
                  <span>AES-256-GCM • Client-side encryption</span>
                </div>
                <p className="text-[11px] text-slate-500 pl-6">
                  Every secret envelope uses authenticated cipher with fresh 96-bit random IV.
                </p>
              </div>

              <div className="p-3.5 bg-white/90 backdrop-blur-sm rounded-2xl border border-slate-200/90 shadow-sm space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                  <Cpu className="w-4 h-4 text-indigo-600" />
                  <span>600,000 PBKDF2 Rounds</span>
                </div>
                <p className="text-[11px] text-slate-500 pl-6">
                  Your 256-bit VaultKey is derived in volatile RAM and purged on logout.
                </p>
              </div>

              <div className="p-3.5 bg-white/90 backdrop-blur-sm rounded-2xl border border-slate-200/90 shadow-sm space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                  <KeyRound className="w-4 h-4 text-emerald-600" />
                  <span>Zero Backend Plaintext</span>
                </div>
                <p className="text-[11px] text-slate-500 pl-6">
                  Servers store only encrypted ciphertext. Decryption happens only on your device.
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Security Guarantee */}
          <div className="pt-4 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-500 font-medium">
            <span className="flex items-center gap-1 text-emerald-700 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              W3C Standard
            </span>
            <span>RSA-OAEP 2048-bit Sharing</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* FORGOT PASSWORD SECURITY NOTICE MODAL */}
      {/* ========================================================================= */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl border border-slate-200 shadow-2xl p-6 sm:p-8 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2 text-amber-600 font-bold text-base">
                <Info className="w-5 h-5" />
                <span>Zero-Knowledge Recovery</span>
              </div>
              <button
                onClick={() => setShowForgotModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
              <p>
                Because Webteam Vault operates with <strong>strict zero-knowledge client-side encryption</strong>, your Master Password is never transmitted to or stored on our servers.
              </p>
              <p>
                Consequently, our servers cannot reset or view your master password. If you lose your master password, your encrypted vault data cannot be recovered without your master credential.
              </p>
            </div>

            <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-900">
              <strong>Tip:</strong> Ensure you keep your master password memorized or stored in a secure physical location.
            </div>

            <div className="pt-2 flex justify-end">
              <Button size="sm" onClick={() => setShowForgotModal(false)} className="px-5">
                Understood
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

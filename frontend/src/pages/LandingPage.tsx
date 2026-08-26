import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Shield,
  Lock,
  KeyRound,
  ShieldCheck,
  Share2,
  History,
  FolderLock,
  Cpu,
  ArrowRight,
  CheckCircle2,
  Menu,
  X,
  Star,
  RefreshCw,
  Copy,
  Check,
  FileText,
  Globe,
  Sliders,
  Sparkles,
  Search,
  AlertTriangle,
  Clock,
  ChevronRight,
  Eye,
  EyeOff,
  AlertCircle,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { generateSecurePassword, PasswordGeneratorOptions } from '../lib/passwordGenerator';
import { evaluatePasswordStrength } from '../lib/passwordStrength';
import { useAuthStore } from '../stores/authStore';

const ROTATING_WORDS = ['passwords', 'passkeys', 'cards', 'notes'];

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeShowcaseTab, setActiveShowcaseTab] = useState<'vault' | 'health' | 'generator' | 'sharing' | 'audit'>('vault');

  // Rotating Word in Hero
  const [rotatingIndex, setRotatingIndex] = useState(0);
  const [isWordFading, setIsWordFading] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const interval = setInterval(() => {
      setIsWordFading(true);
      setTimeout(() => {
        setRotatingIndex((prev) => (prev + 1) % ROTATING_WORDS.length);
        setIsWordFading(false);
      }, 250);
    }, 2800);

    return () => clearInterval(interval);
  }, []);

  // Hero Quick Registration Form State
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regAgreed, setRegAgreed] = useState(true);
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regLocalError, setRegLocalError] = useState<string | null>(null);

  const { register, isLoading: isRegistering, error: authError, clearError } = useAuthStore();

  const handleHeroRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegLocalError(null);
    clearError();

    if (!regEmail.trim()) {
      setRegLocalError('Please enter a valid email address.');
      return;
    }
    if (regPassword.length < 8) {
      setRegLocalError('Master password must be at least 8 characters.');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setRegLocalError('Passwords do not match.');
      return;
    }
    if (!regAgreed) {
      setRegLocalError('Please accept the terms to continue.');
      return;
    }

    const defaultName = regEmail.split('@')[0] || 'User';

    try {
      await register({
        name: defaultName,
        email: regEmail.trim(),
        password: regPassword,
      });
      navigate('/vault', { replace: true });
    } catch {
      // Auth error handled by authStore
    }
  };

  const displayedRegError = regLocalError || authError;

  // Interactive Live Password Generator state for demo section
  const [genOptions, setGenOptions] = useState<PasswordGeneratorOptions>({
    length: 18,
    includeUppercase: true,
    includeLowercase: true,
    includeNumbers: true,
    includeSymbols: true,
    excludeAmbiguous: false,
  });
  const [generatedPassword, setGeneratedPassword] = useState('');
  const [hasCopiedGen, setHasCopiedGen] = useState(false);

  const handleGenerate = useCallback(() => {
    const pwd = generateSecurePassword(genOptions);
    setGeneratedPassword(pwd);
    setHasCopiedGen(false);
  }, [genOptions]);

  useEffect(() => {
    handleGenerate();
  }, [handleGenerate]);

  const handleCopyPassword = async () => {
    if (!generatedPassword) return;
    await navigator.clipboard.writeText(generatedPassword);
    setHasCopiedGen(true);
    setTimeout(() => setHasCopiedGen(false), 2000);
  };

  const strength = evaluatePasswordStrength(generatedPassword);

  return (
    <div className="min-h-screen bg-white text-slate-900 selection:bg-blue-600 selection:text-white font-sans antialiased">
      {/* ========================================================================= */}
      {/* 1. HEADER (STICKY RESPONSIVE NAVBAR) */}
      {/* ========================================================================= */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-white/95 border-b border-slate-200/80 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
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

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-blue-600 transition-colors">
              Features
            </a>
            <a href="#security" className="hover:text-blue-600 transition-colors">
              Security
            </a>
            <a href="#sharing" className="hover:text-blue-600 transition-colors">
              Sharing
            </a>
            <a href="#password-health" className="hover:text-blue-600 transition-colors">
              Password Health
            </a>
            <a href="#generator" className="hover:text-blue-600 transition-colors">
              Generator
            </a>
          </nav>

          {/* Right Action CTAs */}
          <div className="hidden md:flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm" className="text-slate-700 hover:text-slate-900 hover:bg-slate-100 font-semibold">
                Sign In
              </Button>
            </Link>
            <Link to="/register">
              <Button size="sm" className="gap-1.5 shadow-md shadow-blue-600/20 bg-blue-600 hover:bg-blue-700 font-semibold">
                <span>Get Started</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>

          {/* Mobile Hamburger Toggle */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-slate-600 hover:text-slate-900 md:hidden rounded-lg hover:bg-slate-100 transition-colors"
            aria-label="Toggle navigation menu"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-b border-slate-200 bg-white/98 backdrop-blur-xl px-4 pt-3 pb-6 space-y-4 shadow-lg animate-in slide-in-from-top-2 duration-200">
            <div className="flex flex-col space-y-2 text-sm font-medium text-slate-700">
              <a
                href="#features"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors"
              >
                Features
              </a>
              <a
                href="#security"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors"
              >
                Security Architecture
              </a>
              <a
                href="#sharing"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors"
              >
                Encrypted Sharing
              </a>
              <a
                href="#password-health"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors"
              >
                Password Health
              </a>
              <a
                href="#generator"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors"
              >
                Password Generator
              </a>
            </div>

            <div className="flex flex-col gap-2 pt-3 border-t border-slate-100">
              <Link to="/login" onClick={() => setIsMobileMenuOpen(false)}>
                <Button variant="outline" className="w-full justify-center text-slate-700">
                  Sign In
                </Button>
              </Link>
              <Link to="/register" onClick={() => setIsMobileMenuOpen(false)}>
                <Button className="w-full justify-center bg-blue-600 shadow-md shadow-blue-600/20">
                  Get Started Free
                </Button>
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* ========================================================================= */}
      {/* 2. HERO SECTION (2-COLUMN EDITORIAL HEADLINE & REGISTRATION CARD) */}
      {/* ========================================================================= */}
      <section className="relative overflow-hidden pt-10 pb-16 lg:pt-16 lg:pb-24 bg-gradient-to-b from-[#f8fafc] via-[#f1f6fd] to-[#e8f1fd] border-b border-slate-200/60 min-h-[75vh] lg:min-h-[85vh] flex items-center">
        {/* Soft Ambient Radial Accents */}
        <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-blue-200/30 blur-[130px] rounded-full pointer-events-none -z-10" />
        <div className="absolute bottom-0 left-10 w-[500px] h-[500px] bg-sky-200/25 blur-[120px] rounded-full pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* LEFT COLUMN: Large Editorial Headline & CTAs */}
            <div className="lg:col-span-7 space-y-6">
              {/* Trust Pill */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-blue-200/80 text-blue-700 text-xs font-semibold shadow-sm backdrop-blur-sm">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                <span>Zero-Knowledge Architecture • Client-Side Encryption</span>
              </div>

              {/* Large Editorial Headline with Stable First 2 Lines & Rotating Word */}
              <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight text-slate-900 leading-[1.12]">
                The safest way <br />
                to manage your <br />
                <span
                  className={`inline-block text-blue-600 transition-all duration-250 ease-out transform ${
                    isWordFading ? 'opacity-0 -translate-y-2' : 'opacity-100 translate-y-0'
                  }`}
                >
                  {ROTATING_WORDS[rotatingIndex]}
                </span>
              </h1>

              {/* Supporting Text */}
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Secure your passwords, notes, cards, identities, and other sensitive information in one protected vault.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link to="/register">
                  <Button size="lg" className="gap-2 text-base px-7 h-12 bg-blue-600 hover:bg-blue-700 shadow-xl shadow-blue-600/25 font-bold">
                    <span>Get Started</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link to="/login">
                  <Button
                    size="lg"
                    variant="outline"
                    className="gap-2 text-base px-7 h-12 border-slate-300 bg-white/90 hover:bg-white text-slate-700 font-semibold shadow-sm"
                  >
                    <Lock className="w-4 h-4 text-blue-600" />
                    <span>Sign In</span>
                  </Button>
                </Link>
              </div>

              {/* Cryptographic Trust Badges */}
              <div className="pt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-slate-200/70 max-w-lg">
                <div>
                  <p className="text-base font-extrabold text-slate-900">600,000</p>
                  <p className="text-[11px] text-slate-500 font-medium">PBKDF2 Rounds</p>
                </div>
                <div>
                  <p className="text-base font-extrabold text-slate-900">AES-256-GCM</p>
                  <p className="text-[11px] text-slate-500 font-medium">Client Cipher</p>
                </div>
                <div>
                  <p className="text-base font-extrabold text-slate-900">RSA-OAEP</p>
                  <p className="text-[11px] text-slate-500 font-medium">2048-bit Sharing</p>
                </div>
                <div>
                  <p className="text-base font-extrabold text-slate-900">100% Volatile</p>
                  <p className="text-[11px] text-slate-500 font-medium">In-Memory RAM</p>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Large White "Get started today!" Registration Card */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-2xl shadow-blue-900/5 relative">
                {/* Card Header */}
                <div className="space-y-1 pb-4 border-b border-slate-100">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                    Get started today!
                  </h2>
                  <p className="text-xs text-slate-500">
                    Create your free, zero-knowledge encrypted vault.
                  </p>
                </div>

                {/* Form */}
                <form onSubmit={handleHeroRegister} className="mt-5 space-y-4">
                  {displayedRegError && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2 text-xs text-red-700">
                      <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                      <span>{displayedRegError}</span>
                    </div>
                  )}

                  {/* Email */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">
                      Email
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="you@company.com"
                      value={regEmail}
                      onChange={(e) => {
                        setRegEmail(e.target.value);
                        if (displayedRegError) clearError();
                      }}
                      disabled={isRegistering}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                    />
                  </div>

                  {/* Password */}
                  <div className="space-y-1.5 relative">
                    <label className="block text-xs font-bold text-slate-700">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        type={showRegPassword ? 'text' : 'password'}
                        required
                        placeholder="••••••••••••"
                        value={regPassword}
                        onChange={(e) => {
                          setRegPassword(e.target.value);
                          if (displayedRegError) clearError();
                        }}
                        disabled={isRegistering}
                        className="w-full pl-3.5 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPassword(!showRegPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                        tabIndex={-1}
                      >
                        {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Confirm Password */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">
                      Confirm Password
                    </label>
                    <input
                      type={showRegPassword ? 'text' : 'password'}
                      required
                      placeholder="••••••••••••"
                      value={regConfirmPassword}
                      onChange={(e) => {
                        setRegConfirmPassword(e.target.value);
                        if (displayedRegError) clearError();
                      }}
                      disabled={isRegistering}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-mono"
                    />
                  </div>

                  {/* Terms & Privacy Checkbox */}
                  <label className="flex items-start gap-2.5 cursor-pointer pt-1 text-xs text-slate-600 select-none">
                    <input
                      type="checkbox"
                      checked={regAgreed}
                      onChange={(e) => setRegAgreed(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300"
                    />
                    <span>
                      I agree to the <span className="text-blue-600 font-semibold">Terms of Service</span> and{' '}
                      <span className="text-blue-600 font-semibold">Privacy Policy</span>.
                    </span>
                  </label>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    isLoading={isRegistering}
                    disabled={isRegistering}
                    className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm uppercase tracking-wider rounded-xl shadow-lg shadow-blue-600/25 transition-all mt-2"
                  >
                    CREATE YOUR VAULT
                  </Button>

                  {/* Already have an account */}
                  <p className="text-xs text-center text-slate-500 pt-2">
                    Already have an account?{' '}
                    <Link to="/login" className="text-blue-600 hover:underline font-bold">
                      Sign In
                    </Link>
                  </p>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. PRODUCT SHOWCASE (DASHBOARD PREVIEW & FLOATING CARDS) */}
      {/* ========================================================================= */}
      <section id="showcase" className="py-20 lg:py-24 bg-slate-50/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600">
              <Sparkles className="w-4 h-4" />
              <span>Interactive Product Overview</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Designed for effortless security.
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              A modern, intuitive interface equipped with real-time health checks, generator, and encrypted sharing.
            </p>
          </div>

          {/* Main Mockup Container */}
          <div className="relative rounded-2xl bg-white border border-slate-200/80 p-2 sm:p-4 shadow-2xl shadow-slate-300/50">
            {/* Browser Window Bar */}
            <div className="h-11 bg-slate-100/90 border border-slate-200/80 rounded-t-xl px-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-400" />
                <div className="w-3 h-3 rounded-full bg-amber-400" />
                <div className="w-3 h-3 rounded-full bg-emerald-400" />
                <div className="hidden sm:flex items-center gap-2 ml-4 px-3 py-1 bg-white rounded-md border border-slate-200 text-xs text-slate-600 font-mono">
                  <Lock className="w-3 h-3 text-emerald-600" />
                  <span>app.webteamvault.local/vault</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[11px] gap-1 font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Vault Unlocked (AES-256-GCM)</span>
                </Badge>
              </div>
            </div>

            {/* Showcase Tab Nav */}
            <div className="bg-slate-50 border-x border-b border-slate-200/80 px-4 py-2 flex items-center gap-2 overflow-x-auto">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-2 shrink-0">
                Live Preview:
              </span>
              <button
                onClick={() => setActiveShowcaseTab('vault')}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all shrink-0 ${
                  activeShowcaseTab === 'vault'
                    ? 'bg-white text-blue-700 shadow-sm border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Vault Dashboard
              </button>
              <button
                onClick={() => setActiveShowcaseTab('health')}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all shrink-0 ${
                  activeShowcaseTab === 'health'
                    ? 'bg-white text-blue-700 shadow-sm border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Password Health
              </button>
              <button
                onClick={() => setActiveShowcaseTab('generator')}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all shrink-0 ${
                  activeShowcaseTab === 'generator'
                    ? 'bg-white text-blue-700 shadow-sm border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Generator
              </button>
              <button
                onClick={() => setActiveShowcaseTab('sharing')}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all shrink-0 ${
                  activeShowcaseTab === 'sharing'
                    ? 'bg-white text-blue-700 shadow-sm border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Shared Items
              </button>
              <button
                onClick={() => setActiveShowcaseTab('audit')}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all shrink-0 ${
                  activeShowcaseTab === 'audit'
                    ? 'bg-white text-blue-700 shadow-sm border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Audit Logs
              </button>
            </div>

            {/* Tab Content Display */}
            <div className="p-4 sm:p-6 bg-white rounded-b-xl border-x border-b border-slate-200/80 min-h-[420px]">
              {/* 1. VAULT DASHBOARD TAB */}
              {activeShowcaseTab === 'vault' && (
                <div className="space-y-6">
                  {/* Top Stats */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Total Items</span>
                      <p className="text-2xl font-extrabold text-slate-900 mt-1">32</p>
                      <p className="text-[11px] text-blue-600 font-medium">Encrypted in browser</p>
                    </div>
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Folders</span>
                      <p className="text-2xl font-extrabold text-slate-900 mt-1">6</p>
                      <p className="text-[11px] text-slate-500 font-medium">Organized vaults</p>
                    </div>
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Favorites</span>
                      <p className="text-2xl font-extrabold text-amber-600 mt-1">8</p>
                      <p className="text-[11px] text-slate-500 font-medium">Quick access</p>
                    </div>
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Health Score</span>
                      <p className="text-2xl font-extrabold text-emerald-600 mt-1">92%</p>
                      <p className="text-[11px] text-slate-500 font-medium">Optimal security</p>
                    </div>
                  </div>

                  {/* Search and Filters Bar */}
                  <div className="flex items-center justify-between gap-3 p-2 bg-slate-50 rounded-xl border border-slate-200">
                    <div className="flex items-center gap-2 pl-2 w-full max-w-sm">
                      <Search className="w-4 h-4 text-slate-400" />
                      <span className="text-xs text-slate-400 font-medium">Search vault items, credentials, folders...</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-semibold text-slate-700 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                        All Types (32)
                      </span>
                    </div>
                  </div>

                  {/* Vault Items List Mockup */}
                  <div className="rounded-xl border border-slate-200 bg-white overflow-hidden text-xs">
                    <div className="bg-slate-50/80 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                      <span>Title & Service</span>
                      <span className="hidden sm:inline">Username / Account</span>
                      <span className="hidden md:inline">Folder</span>
                      <span>Encryption</span>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {[
                        { title: 'AWS Production Cloud', user: 'admin@webteam.io', folder: 'Infrastructure', type: 'LOGIN', star: true },
                        { title: 'GitHub Enterprise Token', user: 'lead-dev@webteam.io', folder: 'Development', type: 'LOGIN', star: true },
                        { title: 'Stripe Live Gateway API', user: 'stripe_superadmin', folder: 'Finance', type: 'NOTE', star: true },
                        { title: 'Corporate VPN Access', user: 'ops-internal@webteam.io', folder: 'Infrastructure', type: 'LOGIN', star: false },
                        { title: 'Disaster Recovery Root Key', user: 'ops-root-vault', folder: 'Security', type: 'NOTE', star: false },
                      ].map((row, i) => (
                        <div key={i} className="px-4 py-3 flex items-center justify-between hover:bg-slate-50/80 transition-colors">
                          <div className="flex items-center gap-3">
                            <Star className={`w-4 h-4 ${row.star ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                              {row.type === 'NOTE' ? <FileText className="w-4 h-4" /> : <KeyRound className="w-4 h-4" />}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-900 text-xs sm:text-sm">{row.title}</p>
                              <p className="text-[11px] text-slate-400 sm:hidden">{row.user}</p>
                            </div>
                          </div>
                          <span className="hidden sm:inline text-slate-600 font-mono text-xs">{row.user}</span>
                          <span className="hidden md:inline text-slate-500 font-medium">{row.folder}</span>
                          <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-200 text-[10px] font-semibold">
                            AES-256-GCM
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* 2. PASSWORD HEALTH TAB */}
              {activeShowcaseTab === 'health' && (
                <div className="space-y-6">
                  <div className="p-4 sm:p-6 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200 shadow-sm shrink-0">
                        <ShieldCheck className="w-8 h-8" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-3xl font-extrabold text-slate-900">92%</span>
                          <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                            Excellent Health
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1">
                          Calculated client-side in RAM. 28 of 30 login credentials meet security standards.
                        </p>
                      </div>
                    </div>
                    <div className="w-full sm:w-48 space-y-1.5">
                      <div className="flex justify-between text-xs text-slate-500 font-semibold">
                        <span>Health Score</span>
                        <span className="text-slate-800">92 / 100</span>
                      </div>
                      <div className="h-2.5 w-full bg-slate-200 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: '92%' }} />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3.5 bg-white border border-slate-200 rounded-xl shadow-sm">
                      <span className="text-[11px] font-bold text-slate-500 uppercase">Strong</span>
                      <p className="text-xl font-bold text-emerald-600 mt-1">28</p>
                      <p className="text-[10px] text-slate-400">High-entropy passwords</p>
                    </div>
                    <div className="p-3.5 bg-white border border-slate-200 rounded-xl shadow-sm">
                      <span className="text-[11px] font-bold text-slate-500 uppercase">Weak</span>
                      <p className="text-xl font-bold text-rose-600 mt-1">1</p>
                      <p className="text-[10px] text-slate-400">Short or predictable</p>
                    </div>
                    <div className="p-3.5 bg-white border border-slate-200 rounded-xl shadow-sm">
                      <span className="text-[11px] font-bold text-slate-500 uppercase">Reused</span>
                      <p className="text-xl font-bold text-orange-600 mt-1">1</p>
                      <p className="text-[10px] text-slate-400">Duplicate across sites</p>
                    </div>
                    <div className="p-3.5 bg-white border border-slate-200 rounded-xl shadow-sm">
                      <span className="text-[11px] font-bold text-slate-500 uppercase">Old (&gt;90d)</span>
                      <p className="text-xl font-bold text-amber-600 mt-1">2</p>
                      <p className="text-[10px] text-slate-400">Recommended update</p>
                    </div>
                  </div>
                </div>
              )}

              {/* 3. GENERATOR TAB */}
              {activeShowcaseTab === 'generator' && (
                <div className="space-y-4 max-w-xl mx-auto py-2">
                  <div className="bg-slate-50 border border-slate-300 rounded-xl p-4 flex items-center justify-between gap-3 shadow-inner">
                    <span className="font-mono text-base sm:text-lg font-bold text-slate-900 tracking-wider truncate">
                      x9#mQ2$vL8!pZ4w@7K
                    </span>
                    <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 text-xs shrink-0">
                      Very Strong
                    </Badge>
                  </div>

                  <div className="space-y-3 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                    <div className="flex justify-between text-xs font-semibold text-slate-700">
                      <span>Password Length</span>
                      <span className="text-blue-600 font-bold">18 characters</span>
                    </div>
                    <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-600 rounded-full" style={{ width: '45%' }} />
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 pt-2">
                      <div className="flex items-center gap-1.5 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Uppercase (A-Z)</span>
                      </div>
                      <div className="flex items-center gap-1.5 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Lowercase (a-z)</span>
                      </div>
                      <div className="flex items-center gap-1.5 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Numbers (0-9)</span>
                      </div>
                      <div className="flex items-center gap-1.5 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Symbols (!@#$)</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 4. SHARING TAB */}
              {activeShowcaseTab === 'sharing' && (
                <div className="space-y-4">
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between text-xs text-blue-900">
                    <div className="flex items-center gap-2">
                      <Share2 className="w-4 h-4 text-blue-600 shrink-0" />
                      <span>Public-key asymmetric wrapping with RSA-OAEP 2048-bit.</span>
                    </div>
                    <Badge className="bg-blue-600 text-white text-[10px]">End-to-End Encrypted</Badge>
                  </div>

                  <div className="rounded-xl border border-slate-200 overflow-hidden text-xs">
                    <table className="w-full text-left">
                      <thead className="bg-slate-50 text-slate-500 font-semibold uppercase text-[11px] border-b border-slate-200">
                        <tr>
                          <th className="py-2.5 px-4">Item</th>
                          <th className="py-2.5 px-3">Shared With / By</th>
                          <th className="py-2.5 px-3">Permission</th>
                          <th className="py-2.5 px-4 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700">
                        <tr>
                          <td className="py-3 px-4 font-semibold text-slate-900">Stripe Live Gateway API</td>
                          <td className="py-3 px-3">lead-architect@webteam.io</td>
                          <td className="py-3 px-3"><Badge variant="secondary" className="text-[10px]">View Only</Badge></td>
                          <td className="py-3 px-4 text-right text-emerald-600 font-semibold">Decrypted locally</td>
                        </tr>
                        <tr>
                          <td className="py-3 px-4 font-semibold text-slate-900">Corporate AWS Console</td>
                          <td className="py-3 px-3">devops-lead@webteam.io</td>
                          <td className="py-3 px-3"><Badge variant="secondary" className="text-[10px]">View Only</Badge></td>
                          <td className="py-3 px-4 text-right text-emerald-600 font-semibold">Active Share</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 5. AUDIT LOGS TAB */}
              {activeShowcaseTab === 'audit' && (
                <div className="space-y-3">
                  <div className="rounded-xl border border-slate-200 overflow-hidden text-xs">
                    <table className="w-full text-left">
                      <thead className="bg-slate-50 text-slate-500 font-semibold uppercase text-[11px] border-b border-slate-200">
                        <tr>
                          <th className="py-2.5 px-4">Event</th>
                          <th className="py-2.5 px-3">Resource</th>
                          <th className="py-2.5 px-3">Device / Client</th>
                          <th className="py-2.5 px-4 text-right">Timestamp</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700">
                        <tr>
                          <td className="py-3 px-4 flex items-center gap-2 font-semibold text-emerald-700">
                            <Lock className="w-3.5 h-3.5" /> User Signed In
                          </td>
                          <td className="py-3 px-3">Master Auth Verified</td>
                          <td className="py-3 px-3 text-slate-500">Chrome (Desktop)</td>
                          <td className="py-3 px-4 text-right text-slate-400">Just now</td>
                        </tr>
                        <tr>
                          <td className="py-3 px-4 flex items-center gap-2 font-semibold text-blue-700">
                            <KeyRound className="w-3.5 h-3.5" /> Vault Item Created
                          </td>
                          <td className="py-3 px-3">AWS Production Cloud</td>
                          <td className="py-3 px-3 text-slate-500">Chrome (Desktop)</td>
                          <td className="py-3 px-4 text-right text-slate-400">2 mins ago</td>
                        </tr>
                        <tr>
                          <td className="py-3 px-4 flex items-center gap-2 font-semibold text-indigo-700">
                            <Share2 className="w-3.5 h-3.5" /> Item Shared
                          </td>
                          <td className="py-3 px-3">Stripe Live Gateway API</td>
                          <td className="py-3 px-3 text-slate-500">Chrome (Desktop)</td>
                          <td className="py-3 px-4 text-right text-slate-400">10 mins ago</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* FLOATING PRODUCT HIGHLIGHT BADGES */}
          <div className="hidden lg:flex absolute top-16 -left-6 bg-white/95 backdrop-blur-md p-3.5 rounded-2xl border border-slate-200 shadow-xl items-center gap-3 animate-pulse">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase text-slate-400 block">Status</span>
              <span className="text-xs font-extrabold text-slate-900">Vault Encrypted</span>
            </div>
          </div>

          <div className="hidden lg:flex absolute top-16 -right-6 bg-white/95 backdrop-blur-md p-3.5 rounded-2xl border border-slate-200 shadow-xl items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase text-slate-400 block">Cipher</span>
              <span className="text-xs font-extrabold text-slate-900">AES-256-GCM</span>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. SECURITY / ZERO-KNOWLEDGE SECTION (HIGH-IMPACT DARK SECTION) */}
      {/* ========================================================================= */}
      <section id="security" className="py-20 lg:py-28 bg-slate-950 text-white relative overflow-hidden">
        {/* Background glow lines */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-blue-600/10 blur-[150px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative space-y-16">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-bold uppercase tracking-wider">
              <Shield className="w-3.5 h-3.5" />
              <span>Zero-Knowledge Core</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
              Security without compromise.
            </h2>
            <p className="text-slate-400 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto">
              Webteam Vault was designed so that we never hold the keys to your kingdom. Your master password and plaintext credentials never touch our servers.
            </p>
          </div>

          {/* 3 Core Security Feature Blocks */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* 1. Client-Side Encryption */}
            <div className="p-8 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-blue-500/50 transition-all space-y-4 shadow-xl">
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">Client-Side Encryption</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Sensitive vault data is encrypted in the browser before being sent to the backend. Encryption and decryption occur locally inside your device using standard W3C Web Cryptography APIs.
              </p>
              <div className="pt-2 text-xs text-blue-400 font-mono flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-blue-400" />
                <span>Zero plaintext transmitted over network</span>
              </div>
            </div>

            {/* 2. Zero-Knowledge Architecture */}
            <div className="p-8 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-indigo-500/50 transition-all space-y-4 shadow-xl">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
                <Cpu className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">Zero-Knowledge Architecture</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                The backend stores encrypted data and does not need plaintext vault secrets. Even in the event of an infrastructure breach, your vault payloads remain completely indecipherable.
              </p>
              <div className="pt-2 text-xs text-indigo-400 font-mono flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-indigo-400" />
                <span>Database holds only ciphertext blobs</span>
              </div>
            </div>

            {/* 3. Strong Cryptography */}
            <div className="p-8 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-emerald-500/50 transition-all space-y-4 shadow-xl">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <KeyRound className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">Strong Cryptography</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Built strictly with industry-proven algorithms: AES-256-GCM authenticated cipher, PBKDF2-HMAC-SHA-256 (600,000 rounds) key derivation, and RSA-OAEP 2048-bit asymmetric sharing.
              </p>
              <div className="pt-2 text-xs text-emerald-400 font-mono flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>Standard Web Crypto primitives</span>
              </div>
            </div>
          </div>

          {/* Cryptographic Pipeline Visualizer */}
          <div className="p-6 sm:p-8 rounded-2xl bg-slate-900/50 border border-slate-800">
            <h4 className="text-center text-xs font-bold uppercase tracking-wider text-slate-400 mb-6">
              How Your Secrets Flow Through Webteam Vault
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                <span className="text-xs font-bold text-blue-400 uppercase">1. Browser Client</span>
                <p className="text-xs text-slate-300 font-mono">MasterPassword + Salt → PBKDF2 (600k)</p>
                <p className="text-[11px] text-slate-500">Generates 256-bit VaultKey in volatile RAM</p>
              </div>
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                <span className="text-xs font-bold text-indigo-400 uppercase">2. Client Encryption</span>
                <p className="text-xs text-slate-300 font-mono">AES-256-GCM(Secret, IV, Key)</p>
                <p className="text-[11px] text-slate-500">Produces authenticated encrypted payload v1:iv:tag:data</p>
              </div>
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                <span className="text-xs font-bold text-emerald-400 uppercase">3. Backend Storage</span>
                <p className="text-xs text-slate-300 font-mono">PostgreSQL Ciphertext Sync</p>
                <p className="text-[11px] text-slate-500">Server stores encrypted envelope. No master keys held.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. FEATURES SECTION */}
      {/* ========================================================================= */}
      <section id="features" className="py-20 lg:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600">
              <Sparkles className="w-4 h-4" />
              <span>Full Capability Suite</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Everything you need to stay secure.
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              A comprehensive toolkit engineered to make credential storage, organization, and generation effortless.
            </p>
          </div>

          {/* 8 Application Feature Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Feature 1: Password Management */}
            <div className="p-6 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:bg-white hover:border-blue-300 hover:shadow-lg transition-all space-y-3 group">
              <div className="w-11 h-11 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Password Management</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Securely store and manage login credentials, accounts, and website URLs with instant copy shortcuts.
              </p>
            </div>

            {/* Feature 2: Password Generator */}
            <div className="p-6 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:bg-white hover:border-purple-300 hover:shadow-lg transition-all space-y-3 group">
              <div className="w-11 h-11 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                <KeyRound className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Password Generator</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Generate strong passwords with configurable length, character options, and zero modulo bias rejection sampling.
              </p>
            </div>

            {/* Feature 3: Password Health */}
            <div className="p-6 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:bg-white hover:border-emerald-300 hover:shadow-lg transition-all space-y-3 group">
              <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Password Health</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Identify weak, reused, and old passwords and provide actionable security recommendations in real time.
              </p>
            </div>

            {/* Feature 4: Secure Notes */}
            <div className="p-6 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:bg-white hover:border-amber-300 hover:shadow-lg transition-all space-y-3 group">
              <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Secure Notes</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Store sensitive freeform notes, server recovery keys, and confidential snippets in encrypted form.
              </p>
            </div>

            {/* Feature 5: Folders & Organization */}
            <div className="p-6 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:bg-white hover:border-indigo-300 hover:shadow-lg transition-all space-y-3 group">
              <div className="w-11 h-11 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                <FolderLock className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Folders & Organization</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Organize vault items into custom folders with live item counters and structured categorization.
              </p>
            </div>

            {/* Feature 6: Favorites */}
            <div className="p-6 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:bg-white hover:border-yellow-300 hover:shadow-lg transition-all space-y-3 group">
              <div className="w-11 h-11 rounded-xl bg-yellow-100 text-yellow-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Star className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Favorites</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Quickly star and access your most frequently used credentials and sensitive items with a single click.
              </p>
            </div>

            {/* Feature 7: Secure Sharing */}
            <div className="p-6 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:bg-white hover:border-sky-300 hover:shadow-lg transition-all space-y-3 group">
              <div className="w-11 h-11 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Share2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Secure Sharing</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Share vault items using end-to-end encrypted sharing with recipient public-key wrapping and view-only permissions.
              </p>
            </div>

            {/* Feature 8: Audit Logs */}
            <div className="p-6 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:bg-white hover:border-cyan-300 hover:shadow-lg transition-all space-y-3 group">
              <div className="w-11 h-11 rounded-xl bg-cyan-100 text-cyan-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                <History className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Audit Logs</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Track security-related activity such as login, vault modifications, sharing actions, and permission revocations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6. SHARING SECTION (END-TO-END ASYMMETRIC ENCRYPTED SHARING) */}
      {/* ========================================================================= */}
      <section id="sharing" className="py-20 lg:py-28 bg-slate-50 border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600">
              <Share2 className="w-4 h-4" />
              <span>Public-Key Cryptography</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Share secrets without exposing them.
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Share vault credentials securely with trusted users using public-key encryption while keeping sensitive secrets protected.
            </p>
          </div>

          {/* Visual Step Flow Cards */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
            {/* Step 1 */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2 text-center">
              <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center mx-auto text-xs">
                1
              </div>
              <p className="text-xs font-bold text-slate-900">User A (Sender)</p>
              <p className="text-[11px] text-slate-500">Selects credential in vault and specifies recipient email</p>
            </div>

            <div className="hidden md:flex justify-center text-slate-300">
              <ChevronRight className="w-6 h-6" />
            </div>

            {/* Step 2 */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2 text-center">
              <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center mx-auto text-xs">
                2
              </div>
              <p className="text-xs font-bold text-slate-900">Wrap with RSA-OAEP</p>
              <p className="text-[11px] text-slate-500">Wraps sharing key with recipient's 2048-bit public key</p>
            </div>

            <div className="hidden md:flex justify-center text-slate-300">
              <ChevronRight className="w-6 h-6" />
            </div>

            {/* Step 3 */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2 text-center">
              <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center mx-auto text-xs">
                3
              </div>
              <p className="text-xs font-bold text-slate-900">User B (Recipient)</p>
              <p className="text-[11px] text-slate-500">Unwraps key with private key in browser RAM & reads secret</p>
            </div>
          </div>

          {/* Sharing UI Mockup Card */}
          <div className="max-w-3xl mx-auto rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden">
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Share2 className="w-5 h-5 text-blue-400" />
                <span className="font-bold text-sm">Secure Share Preview</span>
              </div>
              <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-xs">
                E2E Encrypted Payload
              </Badge>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <span className="text-[11px] font-bold text-slate-400 uppercase">Recipient</span>
                  <p className="text-sm font-semibold text-slate-900">devops-architect@webteam.io</p>
                  <span className="text-[11px] text-emerald-600 font-medium">RSA Public Key Verified</span>
                </div>
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <span className="text-[11px] font-bold text-slate-400 uppercase">Access Permission</span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800 text-xs font-bold">
                      View Only
                    </Badge>
                    <span className="text-[11px] text-slate-500">Recipient cannot edit or re-share</span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-xl flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-emerald-800 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Item shared successfully. Recipient can decrypt only with their private key.</span>
                </div>
                <Button size="sm" variant="outline" className="text-xs text-rose-600 border-rose-200 hover:bg-rose-50 h-8">
                  Revoke Share
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 7. PASSWORD GENERATOR SHOWCASE (INTERACTIVE LIVE WIDGET) */}
      {/* ========================================================================= */}
      <section id="generator" className="py-20 lg:py-28 bg-white border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left side: Heading & Pitch */}
            <div className="lg:col-span-5 space-y-6">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600">
                <KeyRound className="w-4 h-4" />
                <span>Zero-Modulo Bias</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Create stronger passwords in seconds.
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Generate high-entropy passwords tailored to your exact security requirements. Our generator uses true cryptographic randomness with Web Crypto and Fisher-Yates shuffle.
              </p>

              <div className="space-y-3 pt-2">
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3 h-3" />
                  </div>
                  <p className="text-xs text-slate-600 font-medium">
                    <strong className="text-slate-900 font-semibold">Configurable Length:</strong> Choose anywhere from 8 to 64 high-entropy characters.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3 h-3" />
                  </div>
                  <p className="text-xs text-slate-600 font-medium">
                    <strong className="text-slate-900 font-semibold">Custom Character Sets:</strong> Mix uppercase, lowercase, digits, and special characters.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3 h-3" />
                  </div>
                  <p className="text-xs text-slate-600 font-medium">
                    <strong className="text-slate-900 font-semibold">No Server Ingestion:</strong> Generated exclusively within your browser window.
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <Link to="/register">
                  <Button size="sm" className="gap-1.5 shadow-md shadow-blue-600/20 bg-blue-600">
                    <span>Create Vault to Save Passwords</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            </div>

            {/* Right side: Functional Generator Card Widget */}
            <div className="lg:col-span-7">
              <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-2xl shadow-slate-200/70 space-y-6">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                      <KeyRound className="w-4 h-4" />
                    </div>
                    <span className="font-bold text-slate-900 text-base">Interactive Generator</span>
                  </div>
                  <span className={`text-xs font-bold ${strength.color}`}>{strength.label}</span>
                </div>

                {/* Live Password Display Box */}
                <div className="bg-slate-50 border border-slate-300 rounded-2xl p-4 flex items-center justify-between gap-3 shadow-inner">
                  <input
                    type="text"
                    readOnly
                    value={generatedPassword}
                    className="w-full font-mono text-base sm:text-lg font-bold text-slate-900 bg-transparent focus:outline-none select-all tracking-wider"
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
                    <Button size="sm" variant="outline" onClick={handleCopyPassword} className="gap-1.5">
                      {hasCopiedGen ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                      <span>{hasCopiedGen ? 'Copied' : 'Copy'}</span>
                    </Button>
                  </div>
                </div>

                {/* Strength Meter */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-slate-500 font-medium">
                    <span>Entropy Rating</span>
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

                {/* Controls */}
                <div className="space-y-5 pt-2 border-t border-slate-100">
                  {/* Slider */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold text-slate-800">
                      <span>Length</span>
                      <span className="px-2.5 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xs font-bold border border-blue-200">
                        {genOptions.length} characters
                      </span>
                    </div>
                    <input
                      type="range"
                      min="8"
                      max="64"
                      value={genOptions.length}
                      onChange={(e) =>
                        setGenOptions({ ...genOptions, length: parseInt(e.target.value, 10) })
                      }
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                  </div>

                  {/* Checkboxes */}
                  <div className="grid grid-cols-2 gap-3">
                    <label className="flex items-center gap-2.5 p-2.5 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-100/70 transition-colors text-xs font-semibold text-slate-800">
                      <input
                        type="checkbox"
                        checked={genOptions.includeUppercase}
                        onChange={(e) =>
                          setGenOptions({ ...genOptions, includeUppercase: e.target.checked })
                        }
                        className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                      />
                      <span>Uppercase (A-Z)</span>
                    </label>

                    <label className="flex items-center gap-2.5 p-2.5 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-100/70 transition-colors text-xs font-semibold text-slate-800">
                      <input
                        type="checkbox"
                        checked={genOptions.includeLowercase}
                        onChange={(e) =>
                          setGenOptions({ ...genOptions, includeLowercase: e.target.checked })
                        }
                        className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                      />
                      <span>Lowercase (a-z)</span>
                    </label>

                    <label className="flex items-center gap-2.5 p-2.5 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-100/70 transition-colors text-xs font-semibold text-slate-800">
                      <input
                        type="checkbox"
                        checked={genOptions.includeNumbers}
                        onChange={(e) =>
                          setGenOptions({ ...genOptions, includeNumbers: e.target.checked })
                        }
                        className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                      />
                      <span>Numbers (0-9)</span>
                    </label>

                    <label className="flex items-center gap-2.5 p-2.5 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-100/70 transition-colors text-xs font-semibold text-slate-800">
                      <input
                        type="checkbox"
                        checked={genOptions.includeSymbols}
                        onChange={(e) =>
                          setGenOptions({ ...genOptions, includeSymbols: e.target.checked })
                        }
                        className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                      />
                      <span>Symbols (!@#$)</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 8. PASSWORD HEALTH SECTION */}
      {/* ========================================================================= */}
      <section id="password-health" className="py-20 lg:py-28 bg-slate-50 border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600">
              <ShieldCheck className="w-4 h-4" />
              <span>In-Memory Security Audit</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Know your security health.
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              Webteam Vault continuously monitors credential vulnerabilities without transmitting plaintext over the network.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Scorecard Visual (Clearly marked as Demo) */}
            <div className="lg:col-span-5 p-8 rounded-3xl bg-white border border-slate-200 shadow-xl space-y-6 text-center">
              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold uppercase tracking-wider">
                Example Account Demonstration
              </div>

              <div className="relative w-40 h-40 mx-auto flex items-center justify-center">
                {/* SVG Progress Ring */}
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    className="stroke-slate-100"
                    strokeWidth="8"
                    fill="transparent"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    className="stroke-emerald-500"
                    strokeWidth="8"
                    fill="transparent"
                    strokeDasharray="251.2"
                    strokeDashoffset="20"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-3xl font-extrabold text-slate-900">92%</span>
                  <span className="text-[11px] font-bold text-emerald-600 uppercase">Optimal</span>
                </div>
              </div>

              <div className="space-y-1">
                <h4 className="text-base font-bold text-slate-900">92 / 100 Security Score</h4>
                <p className="text-xs text-slate-500 max-w-xs mx-auto">
                  Instant client-side entropy & hygiene calculations performed directly in browser memory.
                </p>
              </div>
            </div>

            {/* 4 Health Metrics Cards */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-slate-500">Strong Passwords</span>
                  <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-2xl font-extrabold text-slate-900">28</p>
                <p className="text-xs text-slate-500">Robust and resilient against dictionary attacks</p>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-slate-500">Weak Passwords</span>
                  <div className="p-2 rounded-xl bg-rose-50 text-rose-600">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-2xl font-extrabold text-slate-900">1</p>
                <p className="text-xs text-slate-500">Vulnerable to automated credential stuffing</p>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-slate-500">Reused Passwords</span>
                  <div className="p-2 rounded-xl bg-orange-50 text-orange-600">
                    <Copy className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-2xl font-extrabold text-slate-900">1</p>
                <p className="text-xs text-slate-500">Identical password shared across multiple sites</p>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-slate-500">Old Passwords</span>
                  <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
                    <Clock className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-2xl font-extrabold text-slate-900">2</p>
                <p className="text-xs text-slate-500">Unchanged for more than 90 consecutive days</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 9. WHY WEBTEAM VAULT? (COMPARISON MATRIX SECTION) */}
      {/* ========================================================================= */}
      <section id="why-us" className="py-20 lg:py-28 bg-white border-t border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600">
              <Shield className="w-4 h-4" />
              <span>Architectural Advantage</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Why Webteam Vault?
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              A transparent breakdown of Webteam Vault's comprehensive security capabilities.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-semibold text-[11px] tracking-wider">
                  <tr>
                    <th className="py-4 px-6">Capability / Feature</th>
                    <th className="py-4 px-6 text-blue-600 font-bold bg-blue-50/50">Webteam Vault</th>
                    <th className="py-4 px-6 text-slate-500 font-semibold">Standard Cloud Notes/Storage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {[
                    { feature: 'Secure Vault Storage', status: '✓ Full Client-Side Encrypted Envelope', legacy: 'Server-side standard DB' },
                    { feature: 'Client-Side Encryption', status: '✓ W3C Web Crypto in Browser', legacy: 'Server decrypts data' },
                    { feature: 'Password Generator', status: '✓ High-Entropy Rejection Sampling', legacy: 'Basic random strings' },
                    { feature: 'Password Health', status: '✓ In-Memory Client Analysis', legacy: 'None / Server-scanned' },
                    { feature: 'Encrypted Sharing', status: '✓ RSA-OAEP Asymmetric E2E', legacy: 'Access list reassignment' },
                    { feature: 'Secure Notes', status: '✓ AES-256-GCM Encrypted Notes', legacy: 'Plaintext notes' },
                    { feature: 'Folders & Organization', status: '✓ Folder Management with Live Counts', legacy: 'Basic directories' },
                    { feature: 'Favorites', status: '✓ Starred Quick-Access Items', legacy: 'Basic bookmarks' },
                    { feature: 'Security Audit Logs', status: '✓ Sanitized Immutable Event Trail', legacy: 'Server access logs only' },
                    { feature: 'AES-256-GCM Encryption', status: '✓ 128-bit Auth Tag + 96-bit IV', legacy: 'Unauthenticated ciphers' },
                  ].map((row, i) => (
                    <tr key={i} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3.5 px-6 font-semibold text-slate-900">{row.feature}</td>
                      <td className="py-3.5 px-6 text-emerald-600 font-semibold bg-blue-50/30 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                        <span>{row.status}</span>
                      </td>
                      <td className="py-3.5 px-6 text-slate-400">{row.legacy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 10. SECURITY ARCHITECTURE SECTION (TECHNICAL CRYTPO DEEP DIVE) */}
      {/* ========================================================================= */}
      <section className="py-20 lg:py-28 bg-slate-950 text-white border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-400">
              <Cpu className="w-4 h-4" />
              <span>Technical Standards</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Cryptographic Architecture
            </h2>
            <p className="text-slate-400 text-sm sm:text-base">
              Built on recognized cryptographic specifications and open standards.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Card 1 */}
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-blue-500/50 transition-all space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center font-bold">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">AES-256-GCM</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Authenticated encryption for vault secrets. Employs a fresh random 96-bit IV and 128-bit authentication tag for every secret modification.
              </p>
            </div>

            {/* Card 2 */}
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 transition-all space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold">
                <Cpu className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">PBKDF2-HMAC-SHA-256</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Derives a strong 256-bit VaultKey from the master password using 600,000 computation rounds and a unique 128-bit user salt.
              </p>
            </div>

            {/* Card 3 */}
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-purple-500/50 transition-all space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center font-bold">
                <Share2 className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">RSA-OAEP 2048-bit</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Protects sharing keys during secure item sharing using recipient-specific asymmetric keys with SHA-256 hashing.
              </p>
            </div>

            {/* Card 4 */}
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-emerald-500/50 transition-all space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold">
                <Globe className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">Web Crypto API</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                All cryptographic operations execute within the browser sandbox via hardware-accelerated W3C Web Cryptography.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 11. AUDIT LOGS SECTION (SECURITY TIMELINE) */}
      {/* ========================================================================= */}
      <section id="audit-logs" className="py-20 lg:py-28 bg-slate-50 border-t border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600">
              <History className="w-4 h-4" />
              <span>Sanitized Security Activity</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Know what's happening in your vault.
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              Webteam Vault maintains an audit log of essential security events without recording plaintext secrets or master passwords.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xl space-y-4">
            {[
              {
                event: 'User Signed In',
                desc: 'Master authentication completed and session initialized',
                icon: Lock,
                color: 'text-emerald-700 bg-emerald-50',
                client: 'Chrome on macOS',
                time: '2 minutes ago',
              },
              {
                event: 'Vault Item Created',
                desc: 'Production AWS Cloud (Infrastructure)',
                icon: KeyRound,
                color: 'text-blue-700 bg-blue-50',
                client: 'Chrome on macOS',
                time: '15 minutes ago',
              },
              {
                event: 'Vault Item Updated',
                desc: 'GitHub Deployment Keys updated with rotated credentials',
                icon: Sliders,
                color: 'text-amber-700 bg-amber-50',
                client: 'Chrome on macOS',
                time: '1 hour ago',
              },
              {
                event: 'Item Shared',
                desc: 'Shared "Stripe Gateway API" with view-only permission to lead@webteam.io',
                icon: Share2,
                color: 'text-indigo-700 bg-indigo-50',
                client: 'Chrome on macOS',
                time: 'Yesterday',
              },
              {
                event: 'Share Revoked',
                desc: 'Terminated access for external staging key share',
                icon: X,
                color: 'text-rose-700 bg-rose-50',
                client: 'Chrome on macOS',
                time: '3 days ago',
              },
            ].map((log, idx) => {
              const Icon = log.icon;
              return (
                <div key={idx} className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-100 hover:bg-slate-100/70 transition-colors">
                  <div className="flex items-center gap-3.5">
                    <div className={`p-2 rounded-xl ${log.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 text-xs sm:text-sm">{log.event}</p>
                      <p className="text-xs text-slate-500">{log.desc}</p>
                    </div>
                  </div>
                  <div className="text-right hidden sm:block">
                    <p className="text-xs font-semibold text-slate-700">{log.client}</p>
                    <p className="text-[11px] text-slate-400">{log.time}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 12. FINAL CTA SECTION */}
      {/* ========================================================================= */}
      <section className="py-20 lg:py-28 bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 text-white relative overflow-hidden text-center">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/10 blur-[150px] rounded-full pointer-events-none" />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 relative">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-blue-500/30">
            <Shield className="w-6 h-6" />
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Take control of your digital security.
          </h2>

          <p className="text-slate-300 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Store, protect, generate, and securely share your sensitive information with Webteam Vault.
          </p>

          <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto px-8 h-12 bg-blue-600 hover:bg-blue-700 shadow-xl shadow-blue-600/30 text-base font-bold">
                Create Your Vault
              </Button>
            </Link>
            <Link to="/login" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="w-full sm:w-auto px-8 h-12 border-slate-700 bg-slate-900/60 hover:bg-slate-800 text-white font-semibold">
                Sign In
              </Button>
            </Link>
          </div>

          <p className="text-xs text-slate-500 pt-2">
            No credit card required • Client-side encryption • W3C Web Cryptography API
          </p>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 13. FOOTER */}
      {/* ========================================================================= */}
      <footer className="border-t border-slate-200 bg-white py-14 text-slate-600 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8">
            {/* Column 1: Brand Info */}
            <div className="col-span-2 sm:col-span-1 space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                  <Shield className="w-4 h-4" />
                </div>
                <span className="font-bold text-slate-900 text-sm">Webteam Vault</span>
              </div>
              <p className="text-slate-500 text-xs leading-relaxed">
                Zero-knowledge, client-side encrypted password manager built with modern Web Cryptography standards.
              </p>
            </div>

            {/* Column 2: Product Links */}
            <div className="space-y-3">
              <span className="font-bold text-slate-900 text-xs uppercase tracking-wider block">
                Product
              </span>
              <ul className="space-y-2">
                <li><a href="#features" className="hover:text-blue-600 transition-colors">Features</a></li>
                <li><a href="#password-health" className="hover:text-blue-600 transition-colors">Password Health</a></li>
                <li><a href="#generator" className="hover:text-blue-600 transition-colors">Generator</a></li>
                <li><a href="#sharing" className="hover:text-blue-600 transition-colors">Sharing</a></li>
                <li><a href="#audit-logs" className="hover:text-blue-600 transition-colors">Audit Logs</a></li>
              </ul>
            </div>

            {/* Column 3: Security Links */}
            <div className="space-y-3">
              <span className="font-bold text-slate-900 text-xs uppercase tracking-wider block">
                Security
              </span>
              <ul className="space-y-2">
                <li><a href="#security" className="hover:text-blue-600 transition-colors">Encryption Model</a></li>
                <li><a href="#security" className="hover:text-blue-600 transition-colors">Zero-Knowledge Core</a></li>
                <li><a href="#why-us" className="hover:text-blue-600 transition-colors">Security Architecture</a></li>
                <li><a href="#why-us" className="hover:text-blue-600 transition-colors">Comparison</a></li>
              </ul>
            </div>

            {/* Column 4: Account Links */}
            <div className="space-y-3">
              <span className="font-bold text-slate-900 text-xs uppercase tracking-wider block">
                Account
              </span>
              <ul className="space-y-2">
                <li><Link to="/login" className="hover:text-blue-600 transition-colors">Sign In</Link></li>
                <li><Link to="/register" className="hover:text-blue-600 transition-colors">Get Started</Link></li>
                <li><Link to="/vault" className="hover:text-blue-600 transition-colors">Vault Dashboard</Link></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500">
            <p>© {new Date().getFullYear()} Webteam Vault. All rights reserved.</p>
            <div className="flex items-center gap-4 text-[11px]">
              <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                AES-256-GCM + PBKDF2
              </span>
              <span>•</span>
              <span>W3C Web Cryptography API</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

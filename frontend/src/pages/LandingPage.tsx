import React, { useState } from 'react';
import { Link } from 'react-router-dom';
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
  Sparkles,
  Menu,
  X,
  Star,
  Zap,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

export const LandingPage: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 selection:bg-blue-500 selection:text-white font-sans">
      {/* 1. TOP NAVIGATION */}
      <nav className="sticky top-0 z-50 backdrop-blur-md bg-slate-900/80 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo Branding */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/25 group-hover:scale-105 transition-transform">
              <Shield className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-white text-base tracking-tight leading-tight">
                Webteam Vault
              </span>
              <span className="text-[10px] uppercase font-bold text-blue-400 tracking-wider">
                Client-Side Encrypted
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <a href="#security" className="hover:text-white transition-colors">
              Security Architecture
            </a>
            <a href="#how-it-works" className="hover:text-white transition-colors">
              How It Works
            </a>
            <a href="#comparison" className="hover:text-white transition-colors">
              Comparison
            </a>
          </div>

          {/* Action CTAs */}
          <div className="hidden md:flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm" className="text-slate-300 hover:text-white hover:bg-slate-800">
                Sign In
              </Button>
            </Link>
            <Link to="/register">
              <Button size="sm" className="gap-1.5 shadow-lg shadow-blue-600/30">
                <span>Get Started Free</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-slate-400 hover:text-white md:hidden rounded-lg hover:bg-slate-800"
            aria-label="Toggle Navigation"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-b border-slate-800 bg-slate-900/95 px-4 pt-2 pb-6 space-y-4">
            <div className="flex flex-col space-y-3 text-sm font-medium text-slate-300">
              <a
                href="#features"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-slate-800 hover:text-white"
              >
                Features
              </a>
              <a
                href="#security"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-slate-800 hover:text-white"
              >
                Security Architecture
              </a>
              <a
                href="#how-it-works"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-slate-800 hover:text-white"
              >
                How It Works
              </a>
              <a
                href="#comparison"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-slate-800 hover:text-white"
              >
                Comparison
              </a>
            </div>
            <div className="flex flex-col gap-2 pt-2 border-t border-slate-800">
              <Link to="/login" onClick={() => setIsMobileMenuOpen(false)}>
                <Button variant="outline" className="w-full justify-center border-slate-700 text-slate-200">
                  Sign In
                </Button>
              </Link>
              <Link to="/register" onClick={() => setIsMobileMenuOpen(false)}>
                <Button className="w-full justify-center shadow-lg shadow-blue-600/30">
                  Get Started Free
                </Button>
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* 2. HERO SECTION */}
      <section className="relative overflow-hidden pt-16 pb-24 lg:pt-24 lg:pb-32">
        {/* Background Glow Accents */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/15 blur-[140px] rounded-full pointer-events-none" />
        <div className="absolute top-1/3 left-1/4 w-[350px] h-[350px] bg-indigo-600/10 blur-[120px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            {/* Security Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold backdrop-blur-sm">
              <ShieldCheck className="w-4 h-4 text-blue-400" />
              <span>Client-Side End-to-End Encryption • Zero Backend Plaintext</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.1]">
              Your Digital Life. <br />
              <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-blue-500 bg-clip-text text-transparent">
                Secured in One Vault.
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-slate-400 leading-relaxed max-w-2xl mx-auto">
              Store and manage passwords, financial cards, identity documents, and sensitive notes with client-side AES-256-GCM encryption. Your master password and encryption keys never touch our servers.
            </p>

            {/* Hero CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <Link to="/register" className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto gap-2 text-base px-8 h-12 shadow-xl shadow-blue-600/30">
                  <span>Get Started Free</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <a href="#security" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto gap-2 text-base px-8 h-12 border-slate-700 bg-slate-800/60 hover:bg-slate-800 text-slate-200"
                >
                  <Shield className="w-4 h-4 text-blue-400" />
                  <span>Explore Security</span>
                </Button>
              </a>
            </div>

            {/* Trust Highlights */}
            <div className="pt-8 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center border-t border-slate-800/80 max-w-3xl mx-auto">
              <div>
                <p className="text-lg sm:text-xl font-bold text-white">600,000</p>
                <p className="text-xs text-slate-500">PBKDF2 Rounds</p>
              </div>
              <div>
                <p className="text-lg sm:text-xl font-bold text-white">AES-256-GCM</p>
                <p className="text-xs text-slate-500">Authenticated Cipher</p>
              </div>
              <div>
                <p className="text-lg sm:text-xl font-bold text-white">RSA-OAEP</p>
                <p className="text-xs text-slate-500">E2E Shared Keys</p>
              </div>
              <div>
                <p className="text-lg sm:text-xl font-bold text-white">100% Volatile</p>
                <p className="text-xs text-slate-500">In-Memory RAM Keys</p>
              </div>
            </div>
          </div>

          {/* 3. PRODUCT UI PREVIEW */}
          <div className="mt-16 sm:mt-20 max-w-5xl mx-auto">
            <div className="relative rounded-2xl bg-slate-800/50 border border-slate-700 p-2 sm:p-4 shadow-2xl backdrop-blur-xl">
              <div className="rounded-xl bg-slate-950 border border-slate-800 overflow-hidden shadow-inner">
                {/* Simulated Window Bar */}
                <div className="h-10 bg-slate-900 border-b border-slate-800 px-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                    <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                    <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                    <span className="text-xs font-mono text-slate-500 ml-2">app.webteamvault.local/vault</span>
                  </div>
                  <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-[10px] gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    <span>Vault Unlocked (AES-256-GCM)</span>
                  </Badge>
                </div>

                {/* Simulated Dashboard Contents */}
                <div className="p-4 sm:p-6 space-y-6">
                  {/* Top Stats Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Items</span>
                      <p className="text-xl font-bold text-white mt-1">28</p>
                      <p className="text-[10px] text-blue-400">Encrypted in browser</p>
                    </div>
                    <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Security Score</span>
                      <p className="text-xl font-bold text-emerald-400 mt-1">94%</p>
                      <p className="text-[10px] text-slate-500">Optimal health</p>
                    </div>
                    <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Folders</span>
                      <p className="text-xl font-bold text-white mt-1">6</p>
                      <p className="text-[10px] text-slate-500">Organized vaults</p>
                    </div>
                    <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Shared Items</span>
                      <p className="text-xl font-bold text-indigo-400 mt-1">4</p>
                      <p className="text-[10px] text-slate-500">VIEW-only E2E</p>
                    </div>
                  </div>

                  {/* Simulated Vault Table */}
                  <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden text-xs">
                    <div className="bg-slate-900/90 px-4 py-2.5 border-b border-slate-800 flex items-center justify-between text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                      <span>Credential & Title</span>
                      <span className="hidden sm:inline">Username / Account</span>
                      <span className="hidden md:inline">Folder</span>
                      <span>Security</span>
                    </div>
                    <div className="divide-y divide-slate-800/60">
                      {[
                        { title: 'AWS Production Cloud', user: 'admin@webteam.io', folder: 'Infrastructure', star: true },
                        { title: 'Stripe Live Gateway API', user: 'stripe_superadmin', folder: 'Finance', star: true },
                        { title: 'GitHub Enterprise Org', user: 'lead-architect', folder: 'Development', star: false },
                        { title: 'Production SSH Root Keys', user: 'root@10.0.4.12', folder: 'Servers', star: false },
                      ].map((row, i) => (
                        <div key={i} className="px-4 py-3 flex items-center justify-between hover:bg-slate-800/40 transition-colors">
                          <div className="flex items-center gap-3">
                            <Star className={`w-3.5 h-3.5 ${row.star ? 'fill-amber-400 text-amber-400' : 'text-slate-600'}`} />
                            <div className="w-7 h-7 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
                              <Lock className="w-3.5 h-3.5" />
                            </div>
                            <div>
                              <p className="font-semibold text-white">{row.title}</p>
                              <p className="text-[11px] text-slate-400 sm:hidden">{row.user}</p>
                            </div>
                          </div>
                          <span className="hidden sm:inline text-slate-300 font-mono">{row.user}</span>
                          <span className="hidden md:inline text-slate-400">{row.folder}</span>
                          <Badge variant="secondary" className="bg-blue-500/10 text-blue-400 border-blue-500/20 text-[10px]">
                            AES-GCM
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SECURITY HIGHLIGHTS SECTION */}
      <section id="security" className="py-20 lg:py-28 bg-slate-950 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-400">
              <ShieldCheck className="w-4 h-4" />
              <span>Cryptographic Guarantee</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
              Engineered with Zero Backend Plaintext
            </h2>
            <p className="text-slate-400 text-sm sm:text-base">
              Webteam Vault was architected from the ground up on standard W3C Web Cryptography primitives. Your secrets are encrypted before they ever leave your browser.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Card 1: AES-256-GCM */}
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-blue-500/50 transition-colors space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
                <KeyRound className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">AES-256-GCM Encryption</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Every secret payload is encrypted with Galois/Counter Mode using a fresh 96-bit random IV and a 128-bit authentication tag to prevent tampering.
              </p>
            </div>

            {/* Card 2: PBKDF2 */}
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-blue-500/50 transition-colors space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
                <Cpu className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">600,000 PBKDF2 Iterations</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Derives your 256-bit VaultKey using PBKDF2-HMAC-SHA-256 with an individual 128-bit random salt, protecting your vault against brute-force attacks.
              </p>
            </div>

            {/* Card 3: Volatile Memory */}
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-blue-500/50 transition-colors space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">Volatile In-Memory Keys</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Your VaultKey and RSA private keys exist strictly in browser RAM during an unlocked session. They are immediately purged upon locking, logout, or refresh.
              </p>
            </div>

            {/* Card 4: RSA-OAEP Sharing */}
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-blue-500/50 transition-colors space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
                <Share2 className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">RSA-OAEP 2048-bit E2E Sharing</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Shared items are wrapped using recipient-specific asymmetric RSA keys. Intermediaries and servers cannot inspect or decrypt shared credentials.
              </p>
            </div>

            {/* Card 5: Password Health */}
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-blue-500/50 transition-colors space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">In-Memory Password Health</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Identifies weak, reused, and aging credentials entirely in browser memory. Plaintext passwords are never transmitted across the network for analysis.
              </p>
            </div>

            {/* Card 6: Audit Logs */}
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-blue-500/50 transition-colors space-y-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
                <History className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">Sanitized Security Audit Logs</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Maintains a comprehensive event log of logins, item accesses, and shares. All audit metadata is strictly sanitized to exclude passwords and tokens.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. HOW IT WORKS SECTION */}
      <section id="how-it-works" className="py-20 lg:py-28 bg-slate-900 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-400">
              <Sparkles className="w-4 h-4" />
              <span>Step-by-Step Workflow</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
              How Client-Side Encryption Works
            </h2>
            <p className="text-slate-400 text-sm sm:text-base">
              A transparent, zero-knowledge cryptographic pipeline that keeps you in total control.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Step 1 */}
            <div className="relative p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
              <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-sm shadow-md shadow-blue-500/25">
                1
              </div>
              <h3 className="text-base font-bold text-white">Derive In-Memory VaultKey</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                When you log in, your browser executes 600,000 PBKDF2 rounds with your unique 128-bit salt to produce a 256-bit AES-GCM VaultKey in memory.
              </p>
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-mono text-blue-300">
                MasterPassword + Salt → VaultKey (RAM)
              </div>
            </div>

            {/* Step 2 */}
            <div className="relative p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
              <div className="w-10 h-10 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-md shadow-indigo-500/25">
                2
              </div>
              <h3 className="text-base font-bold text-white">Client-Side Encryption</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                When saving a credential or note, your browser generates a fresh 12-byte random IV and encrypts your secret payload using AES-256-GCM.
              </p>
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-mono text-indigo-300">
                AES_GCM(Secret, Key, IV) → v1:iv:tag:data
              </div>
            </div>

            {/* Step 3 */}
            <div className="relative p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
              <div className="w-10 h-10 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-sm shadow-md shadow-emerald-500/25">
                3
              </div>
              <h3 className="text-base font-bold text-white">Ciphertext Cloud Storage</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Only the versioned ciphertext payload is sent to PostgreSQL. Because the server never possesses your VaultKey, server administrators cannot decrypt your data.
              </p>
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-mono text-emerald-300">
                Database Stores 100% Ciphertext
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. COMPLETE FEATURES GRID */}
      <section id="features" className="py-20 lg:py-28 bg-slate-950 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-400">
              <Shield className="w-4 h-4" />
              <span>Full Capability Suite</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
              Everything You Need for Enterprise-Grade Security
            </h2>
            <p className="text-slate-400 text-sm sm:text-base">
              Built to provide seamless credential management without compromising cryptographic rigor.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-2.5">
              <Lock className="w-6 h-6 text-blue-400" />
              <h3 className="text-base font-bold text-white">Multi-Type Vault Items</h3>
              <p className="text-xs text-slate-400">
                Manage Logins, Encrypted Notes, Payment Cards, and Identity Documents with tailored schema fields.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-2.5">
              <KeyRound className="w-6 h-6 text-purple-400" />
              <h3 className="text-base font-bold text-white">Cryptographic Generator</h3>
              <p className="text-xs text-slate-400">
                Generate high-entropy passwords with custom length, character sets, and zero-bias rejection sampling.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-2.5">
              <ShieldCheck className="w-6 h-6 text-emerald-400" />
              <h3 className="text-base font-bold text-white">Password Health Dashboard</h3>
              <p className="text-xs text-slate-400">
                Instant visual security scores, reused password cluster grouping, and age alerts with direct update shortcuts.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-2.5">
              <Share2 className="w-6 h-6 text-indigo-400" />
              <h3 className="text-base font-bold text-white">VIEW-Only E2E Sharing</h3>
              <p className="text-xs text-slate-400">
                Share passwords with colleagues securely. Recipients can view credentials without modifying or re-sharing.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-2.5">
              <History className="w-6 h-6 text-cyan-400" />
              <h3 className="text-base font-bold text-white">Immutable Audit Trail</h3>
              <p className="text-xs text-slate-400">
                Track every authentication attempt, credential lookup, folder change, and share creation with IP and device logs.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-2.5">
              <FolderLock className="w-6 h-6 text-amber-400" />
              <h3 className="text-base font-bold text-white">Folder Categorization</h3>
              <p className="text-xs text-slate-400">
                Organize credentials into customizable folders with live counts and safe cascade deletion protection.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. COMPARISON TABLE */}
      <section id="comparison" className="py-20 lg:py-28 bg-slate-900 border-t border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-3">
            <h2 className="text-3xl font-extrabold text-white">
              Why Webteam Vault?
            </h2>
            <p className="text-slate-400 text-sm">
              See the architectural difference between client-side encryption and standard cloud storage.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 overflow-hidden shadow-xl text-xs sm:text-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-900 text-slate-400 border-b border-slate-800 uppercase font-semibold text-[11px] tracking-wider">
                  <tr>
                    <th className="py-4 px-6">Security Dimension</th>
                    <th className="py-4 px-6 text-blue-400">Webteam Vault</th>
                    <th className="py-4 px-6 text-slate-500">Traditional Cloud Apps</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 text-slate-300">
                  <tr>
                    <td className="py-4 px-6 font-semibold text-white">Encryption Location</td>
                    <td className="py-4 px-6 text-emerald-400 font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Browser Client-Side (Web Crypto)</span>
                    </td>
                    <td className="py-4 px-6 text-slate-400">Server-Side (Backend decrypts)</td>
                  </tr>
                  <tr>
                    <td className="py-4 px-6 font-semibold text-white">Master Password Transmission</td>
                    <td className="py-4 px-6 text-emerald-400 font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Never Sent to Server</span>
                    </td>
                    <td className="py-4 px-6 text-slate-400">Sent across network</td>
                  </tr>
                  <tr>
                    <td className="py-4 px-6 font-semibold text-white">Key Storage in Database</td>
                    <td className="py-4 px-6 text-emerald-400 font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Zero Plaintext Keys Stored</span>
                    </td>
                    <td className="py-4 px-6 text-slate-400">Keys stored in KMS / DB</td>
                  </tr>
                  <tr>
                    <td className="py-4 px-6 font-semibold text-white">Key Derivation Rounds</td>
                    <td className="py-4 px-6 text-emerald-400 font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>600,000 PBKDF2 Iterations</span>
                    </td>
                    <td className="py-4 px-6 text-slate-400">Standard single-pass</td>
                  </tr>
                  <tr>
                    <td className="py-4 px-6 font-semibold text-white">Credential Sharing Security</td>
                    <td className="py-4 px-6 text-emerald-400 font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>RSA-OAEP + AES-GCM Hybrid E2E</span>
                    </td>
                    <td className="py-4 px-6 text-slate-400">Server database re-assignment</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* 8. FINAL CTA SECTION */}
      <section className="py-20 lg:py-28 bg-gradient-to-b from-slate-950 to-slate-900 border-t border-slate-800 text-center relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-600/10 blur-[130px] rounded-full pointer-events-none" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 relative">
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Take control of your digital security.
          </h2>
          <p className="text-slate-400 text-sm sm:text-base max-w-xl mx-auto">
            Experience effortless, uncompromising client-side encrypted password management with Webteam Vault.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto px-8 h-12 shadow-xl shadow-blue-600/40 text-base">
                Create Free Account
              </Button>
            </Link>
            <Link to="/login" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="w-full sm:w-auto px-8 h-12 border-slate-700 bg-slate-800/40 text-slate-200">
                Sign In to Vault
              </Button>
            </Link>
          </div>
          <p className="text-[11px] text-slate-500">
            No credit card required • Client-side encryption • W3C Web Cryptography API
          </p>
        </div>
      </section>

      {/* 9. PROFESSIONAL FOOTER */}
      <footer className="border-t border-slate-800 bg-slate-950 py-12 text-slate-400 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white">
              <Shield className="w-4 h-4" />
            </div>
            <span className="font-bold text-white text-sm">Webteam Vault</span>
            <span className="text-slate-600">•</span>
            <span>Enterprise-Grade Security MVP</span>
          </div>

          {/* Quick Links */}
          <div className="flex items-center gap-6">
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <a href="#security" className="hover:text-white transition-colors">
              Security
            </a>
            <a href="#how-it-works" className="hover:text-white transition-colors">
              How It Works
            </a>
            <Link to="/login" className="hover:text-white transition-colors">
              Sign In
            </Link>
            <Link to="/register" className="hover:text-white transition-colors">
              Sign Up
            </Link>
          </div>

          {/* Copyright */}
          <div>
            <p>© {new Date().getFullYear()} Webteam Vault. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

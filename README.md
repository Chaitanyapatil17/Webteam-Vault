# Webteam Vault

> **Enterprise-grade, client-side encrypted password and digital identity manager inspired by Zoho Vault.**

[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18-61dafb.svg)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-5-646cff.svg)](https://vitejs.dev/)
[![Express](https://img.shields.io/badge/Express-4.19-lightgrey.svg)](https://expressjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-5.18-2D3748.svg)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791.svg)](https://www.postgresql.org/)
[![Redis](https://img.shields.io/badge/Redis-7-dc382d.svg)](https://redis.io/)

---

## 🔒 Security & Zero-Knowledge Architecture

Webteam Vault is engineered with a **Zero-Backend-Plaintext architecture**. Sensitive data is encrypted and decrypted exclusively in the browser using the W3C Web Cryptography API before transit.

- **Key Derivation**: **PBKDF2-HMAC-SHA-256** with **600,000 iterations** and a unique 128-bit random salt per user to derive a 256-bit `VaultKey`.
- **Symmetric Cipher**: **AES-256-GCM** with fresh 96-bit random IVs and 128-bit integrity tags (`v1:base64(iv):base64(ciphertext)`).
- **Volatile In-Memory Lifecycle**: `VaultKey` and private keys exist only in browser RAM during an active unlocked session. Keys are wiped immediately upon locking, logout, or browser refresh.
- **VIEW-Only E2E Sharing**: Hybrid **RSA-OAEP 2048-bit (SHA-256) + AES-GCM** asymmetric key wrapping.
- **In-Memory Password Health**: Security scores, reused password cluster detection, and age tracking evaluated 100% client-side in RAM.
- **Sanitized Security Audit Trail**: Comprehensive event logging (16 action types, IP, User-Agent) with recursive stripping of sensitive secrets and tokens.

---

## ✨ Features

- 🛡️ **Public Landing Page**: Modern, responsive landing page with live cryptographic highlights and feature walkthrough.
- 🔑 **Multi-Type Vault Items**: Secure storage for Logins, Encrypted Notes, Credit Cards, and Identity Profiles.
- 🎲 **Cryptographic Password Generator**: Configurable length (8–64), character sets, and zero-modulo-bias rejection sampling.
- 🩺 **Password Health Dashboard**: Live security scores, reused password cluster detection, and one-click update actions.
- 👥 **VIEW-Only E2E Sharing**: Securely share credentials without revealing plaintext to intermediaries or servers.
- 📜 **Security Audit Logs**: Tamper-evident timeline of authentication, credential accesses, and share modifications.
- 📁 **Folders & Organization**: Custom folder categorization with live item counts and safe cascade deletion protection.
- 📱 **Responsive Design**: Mobile drawer navigation, dark theme accents, and horizontal table scrolling.

---

## 🛠️ Tech Stack

- **Monorepo**: npm workspaces (`shared`, `backend`, `frontend`)
- **Frontend**: React 18, TypeScript, Tailwind CSS, React Router v6, TanStack Query v5, Zustand, Lucide Icons, Vite
- **Backend**: Node.js, Express, TypeScript, Prisma ORM, PostgreSQL 16, Redis 7, Zod, Bcrypt (Cost 12)
- **Infrastructure**: Docker Compose (PostgreSQL on port 5433, Redis on port 6379)
- **Cryptography**: W3C Web Cryptography API (Client-side)

---

## 🚀 Getting Started

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v20+ or v22+)
- [Docker Desktop](https://www.docker.com/) (or Docker Engine)
- [npm](https://www.npmjs.com/) (v10+)

### 2. Environment Configuration
```bash
cp .env.example .env
```

### 3. Start Database & Redis Services
```bash
npm run docker:up
```

### 4. Install Dependencies
```bash
npm install
```

### 5. Run Database Migrations & Generate Prisma Client
```bash
npm run prisma:generate
npm run prisma:migrate
```

### 6. Start Development Servers
```bash
# Start both backend and frontend concurrently:
npm run dev

# Or run separately:
npm run dev:backend   # Express API on http://localhost:5000
npm run dev:frontend  # React SPA on http://localhost:5173
```

---

## 🧪 Verification & Testing

```bash
# Run TypeScript typechecks across all workspaces:
npm run typecheck

# Run production build:
npm run build
```

---

## 📄 License

MIT © Webteam Vault

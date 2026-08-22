---
name: auth-frontend-migration
description: |
  Comprehensive guide and master prompt for migrating the FreeFireServer static
  frontend (euxiss, download, login, register, keys) into a unified Vite + React + TypeScript
  application with multi-domain routing, zero UI/visual changes, and clean architecture.
triggers:
  - "migrate auth frontend"
  - "convert frontend to vite react"
  - "auth frontend migration"
  - "vite typescript react frontend"
---

# Master Prompt & Migration Guide: Static Frontend to Vite + React + TypeScript

## 🎯 Project Objective
Migrate the existing multi-page static frontend located at `C:\Users\SoFaygo\Desktop\FreeFireServer\auth\frontend` into a modern, unified **Vite + React + TypeScript** Single Page Application (SPA) / Multi-Domain Application.

The final product must be **100% pixel-perfect with ZERO visual or behavioral deviations** from the original design, while establishing a clean, scalable, type-safe modular architecture.

---

## 📂 Source Structure to Migrate
1. **`euxiss/index.html`** → Main Portal & Landing Page (Hero, Feature cards, Server Status, Community showcase, Multilingual links).
2. **`download/download.html`** → Game Client & APK Download Center (Download countdown/triggers, Mirrors, Version cards, File checksums).
3. **`login/index.html`** → Authentication & Sign-in portal (Forms, Remember me, Social/OAuth logins, Error handling, Animations).
4. **`register/index.html`** → User Registration portal (Form validations, Password strength, Terms checkbox, Feedback toasts).
5. **`keys/index.html`** → License & Activation Key Portal (Key generator/redeem UI, Clipboard copy animations, Validity checkers).
6. **`robots.txt` & `sitemap.xml`** → Public SEO assets to be placed in Vite's `public/` directory.

---

## 🛠️ Target Tech Stack
- **Bundler & Core**: Vite + React 18/19 + TypeScript (Strict mode enabled)
- **Routing**: `react-router-dom` (supporting both Path Routing and Subdomain / Hostname Routing)
- **Styling**: Modular CSS / Vanilla CSS extracted cleanly into `src/styles/` (Preserve all Google Fonts: *Albert Sans, Cairo, Orbitron*, custom glows, glassmorphism, keyframe animations, and themes).
- **Icons & Assets**: SVG / Lucide-React / External CDN assets with local fallback support.
- **SEO & Meta**: `react-helmet-async` for page titles, OpenGraph meta tags, and favicons.
- **State & API**: React Context / Custom Hooks + Axios / Fetch client for FreeFireServer Auth APIs.

---

## 🏗️ Target Project Architecture
```
frontend/
├── public/
│   ├── favicon.ico
│   ├── robots.txt
│   ├── sitemap.xml
│   └── assets/
├── src/
│   ├── assets/               # Brand logos, banners, icons
│   ├── components/
│   │   ├── common/           # Navbar, Footer, Buttons, Modals, Toasts, GlassCards
│   │   ├── layout/           # Domain/Page Layout wrappers
│   │   └── seo/              # MetaHead / SEO Helmet components
│   ├── context/              # AuthContext, ThemeContext, LanguageContext
│   ├── hooks/                # Custom hooks (useAuth, useClipboard, useDownloadCountdown, useDomain)
│   ├── pages/
│   │   ├── Euxiss/           # Landing Portal Page & Sections
│   │   ├── Download/         # Download Center Page
│   │   ├── Login/            # Sign In Page
│   │   ├── Register/         # Registration Page
│   │   └── Keys/             # Keys & License Redemption Page
│   ├── routes/
│   │   ├── AppRoutes.tsx     # Combined Router (Subdomain detection + fallback path routing)
│   │   └── DomainRouter.tsx  # Hostname-based resolver (euxiss.*, download.*, auth.*)
│   ├── services/
│   │   ├── api.ts            # Axios instance with interceptors & base URLs
│   │   ├── authService.ts    # Login, Register, Refresh Token endpoints
│   │   └── keysService.ts    # Activation & Key generation endpoints
│   ├── styles/
│   │   ├── index.css         # Global variables, typography, resets
│   │   ├── animations.css    # Glows, pulse, float, particle keyframes
│   │   ├── components/       # Component-specific styles
│   │   └── pages/            # Page-specific extracted styles
│   ├── types/
│   │   ├── auth.ts           # User, LoginPayload, RegisterPayload types
│   │   ├── keys.ts           # LicenseKey, KeyStatus types
│   │   └── index.ts
│   ├── App.tsx
│   └── main.tsx
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 🌐 Routing & Multi-Domain Requirements
The application must seamlessly support **two deployment modes**:

1. **Path-Based Routing (Local Development & Default Domain)**:
   - `/` → `EuxissPortalPage`
   - `/download` → `DownloadPage`
   - `/login` → `LoginPage`
   - `/register` → `RegisterPage`
   - `/keys` → `KeysPage`

2. **Subdomain / Hostname Routing (Production Multi-Domain)**:
   - `euxiss.11-eleven.xyz` → Direct to `EuxissPortalPage`
   - `download.11-eleven.xyz` → Direct to `DownloadPage`
   - `auth.11-eleven.xyz/login` → Direct to `LoginPage`
   - `auth.11-eleven.xyz/register` → Direct to `RegisterPage`
   - `auth.11-eleven.xyz/keys` → Direct to `KeysPage`

### Hostname Resolution Pattern (`DomainRouter.tsx`)
```typescript
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { EuxissPortalPage } from '../pages/Euxiss';
import { DownloadPage } from '../pages/Download';
import { LoginPage } from '../pages/Login';
import { RegisterPage } from '../pages/Register';
import { KeysPage } from '../pages/Keys';

export const DomainRouter: React.FC = () => {
  const hostname = window.location.hostname.toLowerCase();

  // Handle subdomain specific entrypoints
  if (hostname.startsWith('download.')) {
    return (
      <Routes>
        <Route path="/" element={<DownloadPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  if (hostname.startsWith('auth.')) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/keys" element={<KeysPage />} />
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  // Default / Path-based fallback (for localhost and main portal)
  return (
    <Routes>
      <Route path="/" element={<EuxissPortalPage />} />
      <Route path="/download" element={<DownloadPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/keys" element={<KeysPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
```

---

## ⚡ Technical Migration Rules & Constraints

### 1. 100% Visual Fidelity (Zero UI Changes)
- **Do not alter colors, margins, paddings, fonts, borders, or animations.**
- Preserve the exact custom scrollbars, gradient glows, neon effects, dark-mode themes, and mobile responsive behavior.
- Ensure all Google Font links (`Albert Sans`, `Cairo`, `Orbitron`) and character encodings are preserved.

### 2. Logic & Script Extraction
- Extract all inline `<script>` logic from the original HTML files into reusable React Hooks:
  - Form validation & async submission logic → `useForm` / `authService`.
  - Countdown timers & auto-downloads in `download.html` → `useCountdown` hook.
  - One-click copy buttons in `keys/index.html` → `useClipboard` hook.
  - Interactive background particles / canvas / floating elements → Dedicated React Canvas / SVG components.

### 3. State Management & API Integration
- Connect forms to typed API services with loading states, disabled buttons during fetch, and proper error message banners/toasts.
- Centralize API base URLs via Vite Environment Variables (`VITE_API_BASE_URL`, `VITE_CDN_URL`).

### 4. SEO & Dynamic Metadata
- Wrap each page with `<SEOHead title="..." description="..." ogImage="..." />` using `react-helmet-async` to replicate the original `<meta>`, OpenGraph, Twitter cards, and `robots` tags.

---

## 🚀 Execution Steps for the AI / Engineer
1. **Initialize Project**: Scaffold Vite + React + TypeScript with standard ESLint & TypeScript configs.
2. **Port Global Assets & Styles**: Extract base styles, typography, animations, and icons into `src/styles/`.
3. **Decompose Pages into Components**:
   - Convert `euxiss/index.html` into `src/pages/Euxiss/` with modular section components.
   - Convert `download/download.html` into `src/pages/Download/`.
   - Convert `login/index.html` into `src/pages/Login/`.
   - Convert `register/index.html` into `src/pages/Register/`.
   - Convert `keys/index.html` into `src/pages/Keys/`.
4. **Implement Routing**: Configure `DomainRouter` & `AppRoutes` in `src/routes/`.
5. **Types & API Layer**: Create TypeScript interfaces and API handler services in `src/types/` and `src/services/`.
6. **Validation & Verification**: Run `npm run build` and `tsc` to ensure zero compilation errors and test responsive viewports on desktop and mobile.

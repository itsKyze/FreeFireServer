import { Routes, Route, Navigate } from 'react-router-dom';
import { EuxissPortalPage } from '@/pages/Euxiss';
import { DownloadPage } from '@/pages/Download';
import { LoginPage } from '@/pages/Login';
import { RegisterPage } from '@/pages/Register';
import { KeysPage } from '@/pages/Keys';
import { AppRoutes } from './AppRoutes';

/**
 * Resolves which page(s) a hostname should serve in production:
 * - euxiss.11-eleven.xyz          → EuxissPortalPage (with support for /download, /keys, /login, /register)
 * - download.11-eleven.xyz        → DownloadPage (with support for fallback routes)
 * - auth.11-eleven.xyz            → LoginPage / RegisterPage / KeysPage / DownloadPage
 * - anything else (localhost, previews) → path-based AppRoutes
 */
export function DomainRouter() {
  const hostname = window.location.hostname.toLowerCase();

  if (hostname.startsWith('download.')) {
    return (
      <Routes>
        <Route path="/" element={<DownloadPage />} />
        <Route path="/download" element={<DownloadPage />} />
        <Route path="/download.html" element={<DownloadPage />} />
        <Route path="/keys" element={<KeysPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  if (hostname.startsWith('auth.') || hostname.startsWith('login.')) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/keys" element={<KeysPage />} />
        <Route path="/download" element={<DownloadPage />} />
        <Route path="/dash" element={<Navigate to="/login" replace />} />
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  if (hostname.startsWith('euxiss.')) {
    return (
      <Routes>
        <Route path="/" element={<EuxissPortalPage />} />
        <Route path="/download" element={<DownloadPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/keys" element={<KeysPage />} />
        <Route path="/dash" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  // Default / path-based fallback (for localhost and main portal).
  return <AppRoutes />;
}


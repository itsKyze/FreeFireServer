import { Routes, Route, Navigate } from 'react-router-dom';
import { EuxissPortalPage } from '@/pages/Euxiss';
import { DownloadPage } from '@/pages/Download';
import { LoginPage } from '@/pages/Login';
import { RegisterPage } from '@/pages/Register';
import { KeysPage } from '@/pages/Keys';

/** Default / path-based routing — used for localhost, previews, and any hostname that isn't a known subdomain. */
export function AppRoutes() {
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


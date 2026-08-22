import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SEOHead } from '@/components/seo/SEOHead';
import { PageFonts, FONT_QUERIES } from '@/components/seo/PageFonts';
import { AuthPageLayout, AuthCardHeading } from '@/components/layout/AuthPageLayout';
import { AlertBanner, type AlertType } from '@/components/common/AlertBanner';
import { IconInput, PasswordField, MailIcon, LockIcon } from '@/components/common/FormFields';
import { LOGIN_ACTION_URL } from '@/services/authService';
import type { OAuthPairData } from '@/types';
import '@/styles/pages/Login.css';

/**
 * The original page posts natively to /panel/login (server-rendered
 * redirect + session cookie), it does not use fetch/JSON — so this stays a
 * real <form method="POST" action="..."> rather than an intercepted submit.
 */
export function LoginPage() {
  const [searchParams] = useSearchParams();
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState<{ type: AlertType; message: string }>({ type: null, message: '' });
  const [pairId, setPairId] = useState('');

  useEffect(() => {
    if (searchParams.get('error') === 'invalid') {
      setAlert({ type: 'error', message: 'Invalid email or password.' });
    }
  }, [searchParams]);

  useEffect(() => {
    const oauthAttr = document.body.getAttribute('data-oauth');
    if (!oauthAttr) return;
    try {
      const parsed = JSON.parse(decodeURIComponent(oauthAttr)) as OAuthPairData;
      if (parsed.pairId) setPairId(parsed.pairId);
    } catch {
      // ignore malformed data-oauth payload, matching original try/catch
    }
  }, []);

  return (
    <AuthPageLayout>
      <SEOHead
        title="EUXISS SERVER — Sign In"
        description="Sign in to your EUXISS Free Fire Private Server account. Manage your profile, view stats, and access exclusive server features."
        keywords="EUXISS Login, Free Fire Server Login, Free Fire Private Server Login, EUXISS Account, Free Fire Private Server Sign In"
        canonical="https://auth.11-eleven.xyz/login"
      />
      <PageFonts family={FONT_QUERIES.auth} />

      <AuthCardHeading logoAlt="Euxiss" heading="Welcome Back" subtitle="Sign in to your account" />

      <AlertBanner type={alert.type} message={alert.message} />

      <form id="loginForm" method="POST" action={LOGIN_ACTION_URL} onSubmit={() => setSubmitting(true)}>
        <input type="hidden" name="pair_id" value={pairId} />

        <div className="form-group">
          <label className="form-label" htmlFor="userEmail">
            Email Address
          </label>
          <IconInput
            icon={<MailIcon />}
            type="email"
            id="userEmail"
            name="username"
            required
            placeholder="you@email.com"
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="userPassword">
            Password
          </label>
          <PasswordField
            icon={<LockIcon />}
            id="userPassword"
            name="password"
            required
            placeholder="••••••••"
          />
        </div>

        <button type="submit" className={`btn-submit${submitting ? ' loading' : ''}`}>
          <span className="btn-spinner" />
          <span>Enter Game Server</span>
        </button>
      </form>
    </AuthPageLayout>
  );
}

import { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { SEOHead } from '@/components/seo/SEOHead';
import { PageFonts, FONT_QUERIES } from '@/components/seo/PageFonts';
import { AuthPageLayout, AuthCardHeading } from '@/components/layout/AuthPageLayout';
import { AlertBanner, type AlertType } from '@/components/common/AlertBanner';
import { IconInput, PasswordField, UserIcon, MailIcon, LockIcon, KeyIcon } from '@/components/common/FormFields';
import { usePasswordStrength } from '@/hooks/usePasswordStrength';
import { authService } from '@/services/authService';
import { ApiError } from '@/services/api';
import '@/styles/pages/Register.css';

export function RegisterPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [accessKey, setAccessKey] = useState(searchParams.get('key') ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState<{ type: AlertType; message: string }>({ type: null, message: '' });

  const strength = usePasswordStrength(password);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();

    if (password !== confirmPassword) {
      setAlert({ type: 'error', message: 'Passwords do not match.' });
      return;
    }

    setSubmitting(true);
    try {
      await authService.register({
        username: username.trim(),
        email: email.trim(),
        password,
        key: accessKey.trim(),
      });
      setAlert({ type: 'success', message: 'Account registered successfully! Redirecting to login...' });
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Network error. Please try again.';
      setAlert({ type: 'error', message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthPageLayout>
      <SEOHead
        title="EUXISS SERVER — Create Account"
        description="Register for EUXISS Free Fire Private Server using your access key. Join matches, unlock skins, and play on dedicated high-speed servers."
        keywords="EUXISS Register, Create Free Fire Server Account, Free Fire Private Server Register, EUXISS Account Registration, Play Free Fire Private Server"
        canonical="https://auth.11-eleven.xyz/register"
      />
      <PageFonts family={FONT_QUERIES.auth} />

      <AuthCardHeading
        logoAlt="Project Euxiss"
        heading="Create Account"
        subtitle="Enter your details and access key to register"
      />

      <AlertBanner type={alert.type} message={alert.message} />

      <form id="registerForm" onSubmit={handleRegister}>
        <div className="form-group">
          <label className="form-label" htmlFor="username">
            Username
          </label>
          <IconInput
            icon={<UserIcon />}
            type="text"
            id="username"
            required
            placeholder="GamerName"
            minLength={3}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="email">
            Email Address
          </label>
          <IconInput
            icon={<MailIcon />}
            type="email"
            id="email"
            required
            placeholder="you@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="password">
            Password
          </label>
          <PasswordField
            icon={<LockIcon />}
            id="password"
            required
            placeholder="••••••••"
            minLength={4}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <div className="strength-wrapper">
            <div className="strength-meter">
              <div
                className="strength-fill"
                style={{ width: `${strength.score}%`, backgroundColor: strength.color }}
              />
            </div>
            <span className="strength-text" style={{ color: strength.color }}>
              {strength.label}
            </span>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="confirmPassword">
            Confirm Password
          </label>
          <PasswordField
            icon={<LockIcon />}
            id="confirmPassword"
            required
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="accessKey">
            Access Key
          </label>
          <IconInput
            icon={<KeyIcon />}
            type="text"
            id="accessKey"
            required
            placeholder="Paste your access key here"
            value={accessKey}
            onChange={(e) => setAccessKey(e.target.value)}
          />
        </div>

        <button type="submit" className={`btn-register-submit${submitting ? ' loading' : ''}`}>
          <span className="btn-spinner" />
          <span>Create Account</span>
        </button>
      </form>
    </AuthPageLayout>
  );
}

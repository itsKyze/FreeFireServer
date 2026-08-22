import { SEOHead } from '@/components/seo/SEOHead';
import { PageFonts, FONT_QUERIES } from '@/components/seo/PageFonts';
import { AuthPageLayout, AuthCardHeading } from '@/components/layout/AuthPageLayout';
import { useKeysFlow } from '@/hooks/useKeysFlow';
import { useClipboard } from '@/hooks/useClipboard';
import '@/styles/pages/Keys.css';

const DISCORD_ICON_PATH =
  'M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.42 0 1.333-.947 2.418-2.157 2.418z';

export function KeysPage() {
  const { state, user, keyCode, statusMessage } = useKeysFlow();
  const { copied, copy } = useClipboard();

  const userDisplayName = user?.username || user?.name || 'Discord User';
  const userAvatar = user?.avatar || 'https://cdn.discordapp.com/embed/avatars/0.png';

  return (
    <AuthPageLayout>
      <SEOHead
        title="EUXISS SERVER — Access Keys"
        description="Generate or redeem access keys for EUXISS Free Fire Private Server. Join our Discord community for instant free access keys."
        keywords="EUXISS Keys, Free Fire Private Server Keys, Free Fire Server Key, Free Fire Access Code, Free Fire Access Key, EUXISS Discord"
        canonical="https://auth.11-eleven.xyz/keys"
      />
      <PageFonts family={FONT_QUERIES.auth} />

      <AuthCardHeading logoAlt="EUXISS" heading="Access Keys" subtitle="Free Fire Private Server" />

      <div className="status-badge-container">
        <div className="capacity-badge">
          <span className="pulse-dot" />
          <span>Free access keys available</span>
        </div>
      </div>

      {(state === 'pending' || state === 'verified') && (
        <div className="user-info active">
          <img
            className="user-avatar"
            src={userAvatar}
            alt="Discord Avatar"
            onError={(e) => {
              e.currentTarget.src = 'https://cdn.discordapp.com/embed/avatars/0.png';
            }}
          />
          <div className="user-details">
            <div className="user-name">{userDisplayName}</div>
            <div className="user-tag">✓ Discord Linked</div>
          </div>
        </div>
      )}

      {state === 'pending' && (
        <div className="pending-box active">
          <div className="pending-spinner-wrap">
            <div className="pending-spinner" />
          </div>
          <div className="status-msg">{statusMessage}</div>
        </div>
      )}

      {state === 'verified' && keyCode && (
        <div className="key-card active">
          <div className="key-label">✓ VERIFIED SUCCESSFULLY</div>
          <div className="key-title">YOUR ACCESS KEY</div>
          <div className="key-code-wrap">
            <div className="key-code" onClick={() => copy(keyCode)} title="Click to copy">
              {copied ? '✓ COPIED!' : keyCode}
            </div>
          </div>
          <p className="key-hint">Click the code to copy, then proceed to registration.</p>
          <a href={`/register?key=${encodeURIComponent(keyCode)}`} className="btn-primary">
            <span>Proceed to Registration</span>
            <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </a>
        </div>
      )}

      {state === 'unauthenticated' && (
        <div className="steps-box active">
          <div className="step-item">
            <span className="step-num">1</span>
            <div className="step-text">
              <strong>Link Discord:</strong> Connect your Discord account securely.
            </div>
          </div>
          <div className="step-item">
            <span className="step-num">2</span>
            <div className="step-text">
              <strong>Complete Verification:</strong> Visit the blog and follow all steps.
            </div>
          </div>
          <div className="step-item">
            <span className="step-num">3</span>
            <div className="step-text">
              <strong>Claim Key:</strong> Receive your private access key automatically.
            </div>
          </div>
        </div>
      )}

      {state === 'unauthenticated' && (
        <div id="actionBox">
          <div>
            <a href="/auth/discord/keys" className="btn-discord">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d={DISCORD_ICON_PATH} />
              </svg>
              <span>Connect with Discord</span>
            </a>
            <div className="or-divider">or</div>
            <p style={{ fontSize: 12, color: 'var(--text-dim)', marginBottom: 8 }}>
              Don&apos;t have a Discord account?{' '}
              <a href="/register" style={{ color: 'var(--cyan)', textDecoration: 'none' }}>
                Register with email
              </a>
            </p>
          </div>
        </div>
      )}
    </AuthPageLayout>
  );
}

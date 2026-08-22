import { SEOHead } from '@/components/seo/SEOHead';
import { PageFonts, FONT_QUERIES } from '@/components/seo/PageFonts';
import { TopBar } from '@/components/layout/TopBar';
import { MobileNav } from '@/components/layout/MobileNav';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { useMobileMenu } from '@/hooks/useMobileMenu';
import '@/styles/pages/Download.css';

const OG_IMAGES = [
  { url: 'https://cdn.11-eleven.xyz/assets/branding/banner-main.png', alt: 'EUXISS Free Fire Private Server Banner 1' },
  { url: 'https://cdn.11-eleven.xyz/assets/branding/banner-secondary.png', alt: 'EUXISS Free Fire Private Server Banner 2' },
];

const DOWNLOAD_URL = 'https://cdn.11-eleven.xyz/downloads/Euxiss%20Server%202022.xapk';

export function DownloadPage() {
  const { open, toggle } = useMobileMenu();

  return (
    <>
      <SEOHead
        title="EUXISS SERVER — Download Client"
        description="Download the official modified client APK for EUXISS Free Fire Private Server. Fast direct download and mirrors available."
        keywords="Download EUXISS, EUXISS APK, Free Fire Private Server APK, Download Free Fire Server, FF APK, Free Fire Mod APK"
        canonical="https://download.11-eleven.xyz/"
        ogImages={OG_IMAGES}
      />
      <PageFonts family={FONT_QUERIES.download} />

      <div className="bg-grid" aria-hidden="true" />
      <div className="bg-glow" aria-hidden="true" />

      <TopBar menuOpen={open} onToggleMenu={toggle} />
      <MobileNav open={open} />

      <main className="page-wrap" role="main">
        <div className="page-header">
          <span className="page-badge">Custom Build</span>
          <h1 className="page-title">Download EUXISS Server</h1>
          <p className="page-desc">
            Get the official modified client for EUXISS Private Server and enjoy all exclusive features
          </p>
        </div>

        <div className="download-grid">
          <div className="card">
            <div className="meta-bar">
              <div className="meta-item">
                <span className="meta-lbl">Version</span>
                <span className="meta-val">OB32 (2022)</span>
              </div>
              <div className="meta-item">
                <span className="meta-lbl">Size</span>
                <span className="meta-val">~648 MB (XAPK)</span>
              </div>
              <div className="meta-item">
                <span className="meta-lbl">System</span>
                <span className="meta-val">Android 7.0+</span>
              </div>
            </div>

            <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, color: 'var(--ink)' }}>
              Direct Download Options
            </h2>

            <a href={DOWNLOAD_URL} className="btn-dl btn-dl-main" download="Euxiss Server 2022.xapk">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}>
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1={12} y1={15} x2={12} y2={3} />
              </svg>
              <span>Download Euxiss Server 2022 (XAPK)</span>
            </a>

            <div className="notes-box">
              <p>
                <strong>Note:</strong> After installing the app, you will need an Access Key to log in to the
                private server.
              </p>
            </div>
          </div>

          <div className="card">
            <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12, color: 'var(--ink)' }}>How to Install</h2>
            <ul className="steps-list">
              <li className="step-item">
                <span className="step-num">1</span>
                <div className="step-text">
                  <strong>Download APK:</strong> Click the direct download button above to save the file to your
                  device.
                </div>
              </li>
              <li className="step-item">
                <span className="step-num">2</span>
                <div className="step-text">
                  <strong>Allow Install:</strong> Enable &quot;Install from unknown sources&quot; in your phone&apos;s
                  security settings if prompted.
                </div>
              </li>
              <li className="step-item">
                <span className="step-num">3</span>
                <div className="step-text">
                  <strong>Get Access Key:</strong> Visit the Keys page to retrieve your personal access key.
                </div>
              </li>
              <li className="step-item">
                <span className="step-num">4</span>
                <div className="step-text">
                  <strong>Launch &amp; Play:</strong> Sign in with your account credentials and start playing right
                  away.
                </div>
              </li>
            </ul>

            <div style={{ marginTop: 24, display: 'flex', gap: 10 }}>
              <a href="https://auth.11-eleven.xyz/keys" className="btn-dl btn-dl-mirror" style={{ marginBottom: 0 }}>
                <span>Get Access Key</span>
              </a>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}

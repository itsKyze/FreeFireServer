import { ASSETS } from '@/assets';

export function SiteFooter() {
  return (
    <footer role="contentinfo">
      <a href="https://euxiss.11-eleven.xyz" className="footer-brand">
        <img src={ASSETS.logo} alt="euxiss" className="footer-logo" />
        <span className="footer-name">
          euxiss <em>SERVER</em>
        </span>
      </a>
      <nav className="footer-links" aria-label="Footer links">
        <a href="https://euxiss.11-eleven.xyz">Home</a>
        <a href="https://auth.11-eleven.xyz/keys">Keys</a>
        <a href="https://auth.11-eleven.xyz/login">Login</a>
        <a href="https://auth.11-eleven.xyz/register">Register</a>
      </nav>
      <p className="footer-disc">
        Independent community project — not affiliated with <strong>Garena</strong> or <strong>Free Fire</strong>.
      </p>
    </footer>
  );
}

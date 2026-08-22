import { ASSETS } from '@/assets';
import { HomeIcon, DlKeyIcon, LoginIcon, RegisterIcon, HamburgerIcon } from '@/components/common/NavIcons';

interface TopBarProps {
  menuOpen: boolean;
  onToggleMenu: () => void;
}

export function TopBar({ menuOpen, onToggleMenu }: TopBarProps) {
  return (
    <header className="topbar" role="banner">
      <a href="https://euxiss.11-eleven.xyz" className="topbar-brand" aria-label="EUXISS SERVER">
        <img src={ASSETS.logo} alt="euxiss" className="topbar-logo" />
        <span className="topbar-name">
          euxiss <em>SERVER</em>
        </span>
      </a>

      <nav className="topbar-nav" aria-label="Primary navigation">
        <a href="https://euxiss.11-eleven.xyz" className="nav-link">
          <HomeIcon />
          <span>Home</span>
        </a>
        <a href="https://auth.11-eleven.xyz/keys" className="nav-link">
          <DlKeyIcon />
          <span>Keys</span>
        </a>
        <a href="https://auth.11-eleven.xyz/login" className="nav-link">
          <LoginIcon />
          <span>Sign In</span>
        </a>
        <a href="https://auth.11-eleven.xyz/register" className="nav-link accent">
          <RegisterIcon />
          <span>Register</span>
        </a>
      </nav>

      <button
        className="hamburger"
        aria-label="Toggle navigation"
        aria-expanded={menuOpen}
        onClick={onToggleMenu}
      >
        <HamburgerIcon />
      </button>
    </header>
  );
}

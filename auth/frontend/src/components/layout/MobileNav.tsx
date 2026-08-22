import { HomeIcon, DlKeyIcon, LoginIcon, RegisterIcon } from '@/components/common/NavIcons';

interface MobileNavProps {
  open: boolean;
}

export function MobileNav({ open }: MobileNavProps) {
  return (
    <nav className={`mobile-nav${open ? ' open' : ''}`} aria-label="Mobile navigation">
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
  );
}

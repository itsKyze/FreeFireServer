import type { ReactNode } from 'react';
import { ASSETS } from '@/assets';
import { BrandHeader } from '@/components/common/BrandHeader';
import { CardFooter } from '@/components/common/CardFooter';
import { Disclaimer } from '@/components/common/Disclaimer';

interface AuthPageLayoutProps {
  children: ReactNode;
}

/** Shared page chrome for /login, /register, /keys: header, .page-container, .auth-card, footer nav, disclaimer. */
export function AuthPageLayout({ children }: AuthPageLayoutProps) {
  return (
    <>
      <BrandHeader />
      <main className="page-container">
        <div className="auth-card">
          {children}
          <CardFooter />
        </div>
        <Disclaimer />
      </main>
    </>
  );
}

interface AuthCardHeadingProps {
  logoAlt: string;
  heading: string;
  subtitle: string;
}

/** The logo glow + "PROJECT EUXISS" badge + <h1> + subtitle block repeated at the top of every auth card. */
export function AuthCardHeading({ logoAlt, heading, subtitle }: AuthCardHeadingProps) {
  return (
    <>
      <div className="logo-wrapper">
        <div className="logo-glow" />
        <div className="logo-container">
          <img
            src={ASSETS.logo}
            alt={logoAlt}
            width={48}
            height={48}
            style={{ objectFit: 'contain', borderRadius: 10 }}
          />
        </div>
      </div>

      <div className="brand-badge">PROJECT EUXISS</div>
      <h1 className="main-heading">{heading}</h1>
      <p className="subtitle">{subtitle}</p>
    </>
  );
}

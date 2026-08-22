import { ASSETS } from '@/assets';

export function BrandHeader() {
  return (
    <header className="header-bar" role="banner">
      <a href="/" className="brand-link">
        <div className="brand-icon-wrapper">
          <img
            src={ASSETS.logo}
            alt="Euxiss"
            width={24}
            height={24}
            style={{ objectFit: 'contain', borderRadius: 6 }}
          />
        </div>
        <div className="brand-title">
          EUXISS <span>SERVER</span>
        </div>
      </a>
    </header>
  );
}

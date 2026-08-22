const CDN_BASE = import.meta.env.VITE_CDN_URL || 'https://cdn.11-eleven.xyz';

export const ASSETS = {
  logo: `${CDN_BASE}/assets/branding/logo.png`,
  logoPng: `${CDN_BASE}/assets/branding/logo.png`,
  bannerMain: `${CDN_BASE}/assets/branding/banner-main.png`,
  bannerSecondary: `${CDN_BASE}/assets/branding/banner-secondary.png`,
  cdnLogo: `${CDN_BASE}/assets/branding/logo.png`,
  cdnBannerMain: `${CDN_BASE}/assets/branding/banner-main.png`,
  cdnBannerSecondary: `${CDN_BASE}/assets/branding/banner-secondary.png`,
};

export default ASSETS;

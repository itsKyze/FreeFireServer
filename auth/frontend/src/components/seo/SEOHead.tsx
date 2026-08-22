import { Helmet } from 'react-helmet-async';

export interface SEOHeadProps {
  title: string;
  description: string;
  canonical: string;
  ogImages?: Array<{ url: string; alt: string }>;
  keywords?: string;
}

const DEFAULT_OG_IMAGES = [
  { url: 'https://cdn.11-eleven.xyz/assets/branding/banner-main.png', alt: 'EUXISS Free Fire Private Server Banner 1' },
  { url: 'https://cdn.11-eleven.xyz/assets/branding/banner-secondary.png', alt: 'EUXISS Free Fire Private Server Banner 2' },
];

/**
 * Replicates the per-page <title>, description, keywords, canonical, and
 * OpenGraph/Twitter meta tags that were hand-written in each original
 * <head> block.
 */
export function SEOHead({ title, description, canonical, ogImages = DEFAULT_OG_IMAGES, keywords }: SEOHeadProps) {
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      {keywords && <meta name="keywords" content={keywords} />}
      <link rel="canonical" href={canonical} />

      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="EUXISS SERVER" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />
      {ogImages.map((img) => (
        <meta key={img.url} property="og:image" content={img.url} />
      ))}

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
    </Helmet>
  );
}

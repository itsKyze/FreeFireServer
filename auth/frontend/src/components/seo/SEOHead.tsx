import { Helmet } from 'react-helmet-async';

export interface OGImageItem {
  url: string;
  alt: string;
  width?: number;
  height?: number;
  type?: string;
}

export interface SEOHeadProps {
  title: string;
  description: string;
  canonical: string;
  ogImages?: OGImageItem[];
  keywords?: string;
  themeColor?: string;
}

const DEFAULT_OG_IMAGES: OGImageItem[] = [
  {
    url: 'https://cdn.11-eleven.xyz/assets/branding/banner-main.png',
    alt: 'EUXISS Free Fire Private Server Banner 1',
    width: 1200,
    height: 630,
    type: 'image/png',
  },
  {
    url: 'https://cdn.11-eleven.xyz/assets/branding/banner-secondary.png',
    alt: 'EUXISS Free Fire Private Server Banner 2',
    width: 1200,
    height: 630,
    type: 'image/png',
  },
];

/**
 * Full OpenGraph, Twitter Card, and SEO metadata manager
 */
export function SEOHead({
  title,
  description,
  canonical,
  ogImages = DEFAULT_OG_IMAGES,
  keywords,
  themeColor = '#00f8b9',
}: SEOHeadProps) {
  const primaryImage = ogImages[0] || DEFAULT_OG_IMAGES[0];

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      {keywords && <meta name="keywords" content={keywords} />}
      <meta name="theme-color" content={themeColor} />
      <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
      <meta name="author" content="EUXISS SERVER" />
      <link rel="canonical" href={canonical} />

      {/* Open Graph / Facebook / Discord */}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="EUXISS SERVER" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />

      {ogImages.map((img, idx) => (
        <Helmet key={`og-img-${idx}`}>
          <meta property="og:image" content={img.url} />
          <meta property="og:image:secure_url" content={img.url} />
          <meta property="og:image:type" content={img.type || 'image/png'} />
          <meta property="og:image:width" content={String(img.width || 1200)} />
          <meta property="og:image:height" content={String(img.height || 630)} />
          <meta property="og:image:alt" content={img.alt} />
        </Helmet>
      ))}

      {/* Twitter Cards */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={primaryImage.url} />
      <meta name="twitter:image:alt" content={primaryImage.alt} />
    </Helmet>
  );
}

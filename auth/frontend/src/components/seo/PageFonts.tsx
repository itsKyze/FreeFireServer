import { Helmet } from 'react-helmet-async';

interface PageFontsProps {
  /** The `family=...` query portion of the fonts.googleapis.com/css2 URL, exactly as the original page requested it. */
  family: string;
}

export function PageFonts({ family }: PageFontsProps) {
  return (
    <Helmet>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link href={`https://fonts.googleapis.com/css2?family=${family}&display=swap`} rel="stylesheet" />
    </Helmet>
  );
}

/** Exact font queries copied from each original <head>. */
export const FONT_QUERIES = {
  auth: 'Albert+Sans:wght@300;400;500;600;700;800', // login, register, keys
  download: 'Albert+Sans:ital,wght@0,300..900;1,300..900',
  euxiss: 'Albert+Sans:ital,wght@0,300..900;1,300..900&family=Cairo:wght@400;600;700;900&family=Orbitron:wght@600;800;900',
} as const;

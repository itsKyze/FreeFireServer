import { useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { SEOHead } from '@/components/seo/SEOHead';
import { PageFonts, FONT_QUERIES } from '@/components/seo/PageFonts';
import '@/styles/pages/Euxiss.css';

import euxissBodyHtml from './assets/euxiss-body.html?raw';
import euxissScripts from './assets/euxiss-scripts.js?raw';
import euxissJsonLd from './assets/euxiss-jsonld.json?raw';

/**
 * ⚠️ INTERIM IMPLEMENTATION — not yet decomposed per the target architecture.
 *
 * The original euxiss/index.html is ~9,000 lines of CSS and ~2,600 lines of
 * vanilla JS (physics-based falling text via matter-js, WebGL/canvas globe
 * animations via cobe, IntersectionObserver-driven lazy loading, a live
 * GitHub star-count widget, a dismissible campaign banner, and a
 * click-to-load YouTube facade) driving ~1,170 lines of markup.
 *
 * To ship a *working, pixel- and behavior-identical* page now rather than
 * risk subtly breaking any of that logic in a hand port, this component
 * renders the original markup verbatim and re-executes the original scripts
 * unmodified, instead of the hooks/section-component breakdown used for
 * Login/Register/Keys/Download.
 *
 * Follow-up (recommended in Claude Code, where `npm run build` + visual
 * diffing can validate each step): split euxiss-body.html into
 * src/pages/Euxiss/sections/* components (Hero, FeatureCards, ServerStatus,
 * CommunityShowcase, etc.), and port euxiss-scripts.js into
 * src/hooks/useGithubStars, useCampaignBanner, useLazyMedia,
 * useFallingTextPhysics, useContributorGlobes, useHeroVideoFacade.
 *
 * Also note: the original page's <link rel="canonical"> pointed at
 * https://auth.11-eleven.xyz/ rather than https://euxiss.11-eleven.xyz/ —
 * kept as-is below for fidelity, but that looks like a bug worth checking
 * with whoever owns the SEO tags.
 */
export function EuxissPortalPage() {
  const scriptContainerRef = useRef<HTMLDivElement>(null);
  const hasRunScripts = useRef(false);

  useEffect(() => {
    if (hasRunScripts.current) return;
    hasRunScripts.current = true;

    const container = scriptContainerRef.current;
    if (!container) return;

    // innerHTML-inserted <script> tags never execute, so the concatenated
    // original scripts are injected as a real <script> element instead,
    // after the markup above has painted (matches original load order:
    // scripts ran inline, in DOM order, after their preceding markup).
    const script = document.createElement('script');
    script.text = euxissScripts;
    container.appendChild(script);

    return () => {
      container.innerHTML = '';
    };
  }, []);

  return (
    <>
      <SEOHead
        title="EUXISS SERVER — Official Portal | Free Fire Private Server"
        description="Official portal for EUXISS Free Fire Private Server — Download game client, generate access keys, sign in, register, and join the exclusive gaming community."
        keywords="EUXISS, EUXISS SERVER, Free Fire Private Server, Free Fire Server, Free Fire Server APK, Free Fire Private, Download Free Fire Server, FF Private Server, Download Free Fire Server, EUXISS APK, EUXISS Keys, Free Fire Custom Servers"
        canonical="https://auth.11-eleven.xyz/"
      />
      <PageFonts family={FONT_QUERIES.euxiss} />
      <Helmet>
        <script type="application/ld+json">{euxissJsonLd}</script>
      </Helmet>

      {/* eslint-disable-next-line react/no-danger */}
      <div dangerouslySetInnerHTML={{ __html: euxissBodyHtml }} />
      <div ref={scriptContainerRef} style={{ display: 'none' }} />
    </>
  );
}

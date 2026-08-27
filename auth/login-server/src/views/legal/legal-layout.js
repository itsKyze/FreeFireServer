"use strict";

const config = require("./config");
const { escapeHtml } = require("../_util");

/**
 * Shared Legal Layout Generator
 * ==============================================================================
 * Renders an xAI / Linear / Stripe inspired legal documentation container with:
 * - Responsive 2-column layout (Sticky TOC sidebar + Main reading container)
 * - Central Legal Navigation tabs (Terms, Privacy, Cookies)
 * - Mobile-friendly collapsible table of contents
 * - Active scroll-spy for sections
 * - Rich metadata bar with print, share, and date badges
 * - Accessible, semantic HTML5 structure with light/dark theme support
 */

function renderLegalLayout({
  activePage, // 'terms' | 'privacy' | 'cookies'
  title,
  subtitle,
  pageDescription,
  readingTime = "6 min read",
  toc = [], // Array of { id: string, title: string, badge?: string }
  contentHtml = "",
  prevDoc = null, // { title: string, href: string, label: string }
  nextDoc = null, // { title: string, href: string, label: string }
}) {
  const currentCanonicalUrl = `${config.homeUrl}${config.routes[activePage] || ""}`;

  const navItems = [
    { key: "terms", label: "Terms of Service", href: config.routes.terms },
    { key: "privacy", label: "Privacy Policy", href: config.routes.privacy },
    { key: "cookies", label: "Cookie Policy", href: config.routes.cookies },
  ];

  return `<!doctype html>
<html lang="en" dir="ltr">
<head>
  <script>
    (function () {
      var S = ["en","zh","ja","ko","de","fr","ru","es","pt-br","it","tr","ar"];
      function norm(r){ if(!r) return ""; r=String(r).toLowerCase().trim();
        if(r==="zh-cn"||r==="zh-hans"||r==="zh_cn") return "zh";
        if(r==="pt"||r==="pt-pt"||r==="pt_br") return "pt-br"; return r; }
      var loc = "";
      var seg = norm((location.pathname||"/").toLowerCase().split("/")[1]||"");
      if (S.indexOf(seg)!==-1) loc = seg;
      if (!loc){ try{ var q=norm(new URLSearchParams(location.search).get("lang")||""); if(S.indexOf(q)!==-1) loc=q; }catch(e){} }
      if (!loc){ try{ var sv=norm(localStorage.getItem("euxiss_lang")||""); if(S.indexOf(sv)!==-1) loc=sv; }catch(e){} }
      if (!loc) loc = "en";
      var h = document.documentElement;
      h.setAttribute("lang", loc==="pt-br" ? "pt-BR" : loc);
      h.setAttribute("dir", loc==="ar" ? "rtl" : "ltr");
    })();
  </script>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" media="(prefers-color-scheme: light)" content="#fafafa">
  <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#090a0f">

  <title>${escapeHtml(title)} | ${escapeHtml(config.appName)}</title>
  <meta name="description" content="${escapeHtml(pageDescription || subtitle)}">
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
  <link rel="canonical" href="${escapeHtml(currentCanonicalUrl)}">

  <!-- Open Graph / Meta -->
  <meta property="og:type" content="article">
  <meta property="og:title" content="${escapeHtml(title)} | ${escapeHtml(config.appName)}">
  <meta property="og:description" content="${escapeHtml(pageDescription || subtitle)}">
  <meta property="og:url" content="${escapeHtml(currentCanonicalUrl)}">
  <meta property="og:site_name" content="${escapeHtml(config.appName)}">
  <meta property="og:image" content="${escapeHtml(config.logoUrl)}">

  <!-- Twitter Meta -->
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="${escapeHtml(title)} | ${escapeHtml(config.appName)}">
  <meta name="twitter:description" content="${escapeHtml(pageDescription || subtitle)}">
  <meta name="twitter:image" content="${escapeHtml(config.logoUrl)}">

  <!-- Google Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Albert+Sans:ital,wght@0,300..900;1,300..900&family=Outfit:wght@500;600;700;800&family=Space+Grotesk:wght@500;600;700&family=Noto+Sans+KR:wght@400;600;700;900&family=Noto+Sans+SC:wght@400;600;700;900&family=Noto+Sans+JP:wght@400;600;700;900&display=swap" rel="stylesheet">
  <link rel="icon" type="image/png" href="${escapeHtml(config.logoUrl)}">

  <!-- Cookie / Privacy Preferences System -->
  <link rel="stylesheet" href="/static/site-prefs.css">
  <link rel="stylesheet" href="/static/euxiss-ui.css">
  <link rel="stylesheet" href="/static/cookie-consent.css">

  <style>
    /* ── Reset & Color Tokens ── */
    *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }

    :root {
      color-scheme: light dark;
      --bg-base: #f8fafc;
      --bg-surface: #ffffff;
      --bg-surface-alt: #f1f5f9;
      --bg-surface-raised: #e2e8f0;

      --text-main: #0f172a;
      --text-muted: #334155;
      --text-subtle: #64748b;
      --text-faint: #94a3b8;

      --primary: #00bf8a;
      --primary-hover: #00a877;
      --primary-subtle: rgba(0, 191, 138, 0.08);
      --primary-border: rgba(0, 191, 138, 0.28);

      --accent: #00f8b9;
      --accent-glow: rgba(0, 248, 185, 0.15);

      --border-subtle: #e2e8f0;
      --border-strong: #cbd5e1;

      --topbar-h: 70px;
      --legal-tabs-h: 56px;
      --topbar-bg: rgba(248, 250, 252, 0.82);

      --card-radius: 16px;
      --pill-radius: 9999px;

      --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
      --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.07), 0 2px 4px -2px rgba(0, 0, 0, 0.05);
      --shadow-lg: 0 20px 30px -10px rgba(0, 0, 0, 0.07), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
      --shadow-glow: 0 0 35px -5px rgba(0, 248, 185, 0.2);

      --code-bg: #eef2f6;
      --code-text: #0f172a;
      --code-border: #cbd5e1;
    }

    @media (prefers-color-scheme: dark) {
      :root {
        --bg-base: #07090e;
        --bg-surface: #0f131a;
        --bg-surface-alt: #161c26;
        --bg-surface-raised: #1c2430;

        --text-main: #f8fafc;
        --text-muted: #cbd5e1;
        --text-subtle: #94a3b8;
        --text-faint: #64748b;

        --primary: #00f8b9;
        --primary-hover: #4effcb;
        --primary-subtle: rgba(0, 248, 185, 0.08);
        --primary-border: rgba(0, 248, 185, 0.25);

        --accent: #00f8b9;
        --accent-glow: rgba(0, 248, 185, 0.12);

        --border-subtle: #1f2937;
        --border-strong: #334155;

        --topbar-bg: rgba(7, 9, 14, 0.85);

        --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.6);
        --shadow-md: 0 4px 10px rgba(0, 0, 0, 0.7);
        --shadow-lg: 0 25px 40px -12px rgba(0, 0, 0, 0.85);

        --code-bg: #141923;
        --code-text: #38bdf8;
        --code-border: #1e293b;
      }
    }

    html {
      scroll-behavior: smooth;
      scroll-padding-top: calc(var(--topbar-h) + var(--legal-tabs-h) + 24px);
    }

    body {
      min-height: 100vh;
      background-color: var(--bg-base);
      color: var(--text-muted);
      font-family: 'Albert Sans', 'Noto Sans KR', 'Malgun Gothic', 'Apple SD Gothic Neo', 'NanumGothic', 'Dotum', 'Noto Sans JP', 'Meiryo', 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 15.5px;
      line-height: 1.75;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
      position: relative;
    }

    /* ── Language-specific font overrides ── */
    html[lang="ko"] body {
      font-family: 'Noto Sans KR', 'Malgun Gothic', 'Apple SD Gothic Neo', 'NanumGothic', 'Dotum', 'Albert Sans', sans-serif !important;
    }
    html[lang="ja"] body {
      font-family: 'Noto Sans JP', 'Meiryo', 'Hiragino Sans', 'Albert Sans', sans-serif !important;
    }
    html[lang="zh"] body {
      font-family: 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', 'SimHei', 'Albert Sans', sans-serif !important;
    }
    html[lang="ar"] body {
      font-family: 'Cairo', 'Albert Sans', sans-serif !important;
    }

    /* ── Universal Dropdown Item Fonts: Each language label renders in its native font ── */
    .locale-menu {
      font-family: 'Albert Sans', 'Noto Sans KR', 'Malgun Gothic', 'Apple SD Gothic Neo', 'NanumGothic', 'Dotum', 'Noto Sans JP', 'Meiryo', 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
    }
    .locale-menu-label[lang="ko"], [lang="ko"] {
      font-family: 'Noto Sans KR', 'Malgun Gothic', 'Apple SD Gothic Neo', 'NanumGothic', 'Dotum', sans-serif !important;
    }
    .locale-menu-label[lang="ja"], [lang="ja"] {
      font-family: 'Noto Sans JP', 'Meiryo', 'Hiragino Sans', sans-serif !important;
    }
    .locale-menu-label[lang="zh"], [lang="zh"] {
      font-family: 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', 'SimHei', sans-serif !important;
    }
    .locale-menu-label[lang="ar"], [lang="ar"] {
      font-family: 'Cairo', 'Segoe UI', Tahoma, sans-serif !important;
    }

    /* ── Navbar RTL Protection: Keep Logo on Left & Nav/Actions on Right in Arabic ── */
    html[dir="rtl"] .topbar,
    html[dir="rtl"] .topbar-nav,
    html[dir="rtl"] .topbar-brand,
    html[dir="rtl"] .legal-nav-strip,
    html[dir="rtl"] .legal-nav-inner {
      direction: ltr !important;
    }
    html[dir="rtl"] .locale-menu {
      direction: ltr !important;
      text-align: left !important;
      right: 0 !important;
      left: auto !important;
    }

    /* ── Ambient Background Lighting ── */
    .bg-mesh {
      position: fixed;
      inset: 0;
      z-index: 0;
      pointer-events: none;
      background:
        radial-gradient(ellipse 60% 45% at 50% 0%, var(--accent-glow) 0%, transparent 70%),
        radial-gradient(ellipse 40% 30% at 85% 90%, rgba(0, 191, 138, 0.05) 0%, transparent 60%),
        radial-gradient(ellipse 35% 25% at 10% 40%, rgba(0, 248, 185, 0.04) 0%, transparent 60%);
    }

    /* ── Global Header (Topbar) ── */
    .topbar {
      position: sticky;
      top: 0;
      left: 0;
      right: 0;
      height: var(--topbar-h);
      background: var(--topbar-bg);
      border-bottom: 1px solid var(--border-subtle);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      z-index: 100;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 clamp(16px, 4vw, 48px);
      transition: border-color 0.2s ease, background 0.2s ease;
    }

    .topbar-brand {
      display: flex;
      align-items: center;
      gap: 12px;
      text-decoration: none;
      color: var(--text-main);
      font-weight: 800;
      font-family: 'Outfit', sans-serif;
      font-size: 16px;
      letter-spacing: -0.2px;
    }

    .topbar-logo {
      height: 34px;
      width: 34px;
      border-radius: 8px;
      object-fit: contain;
    }

    .brand-title-badge {
      font-size: 10px;
      font-family: 'Space Grotesk', sans-serif;
      font-weight: 700;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      padding: 2px 7px;
      border-radius: var(--pill-radius);
      background: var(--primary-subtle);
      color: var(--primary);
      border: 1px solid var(--primary-border);
      margin-left: 4px;
    }

    .topbar-nav {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .nav-item {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 7px 14px;
      border-radius: var(--pill-radius);
      color: var(--text-subtle);
      font-size: 13.5px;
      font-weight: 600;
      text-decoration: none;
      transition: all 0.2s ease;
      border: 1px solid transparent;
    }

    .nav-item:hover {
      color: var(--text-main);
      background: var(--bg-surface-alt);
      border-color: var(--border-subtle);
    }

    .nav-item.nav-accent {
      background: var(--text-main);
      color: var(--bg-surface);
      border-color: var(--text-main);
      box-shadow: var(--shadow-sm);
    }

    .nav-item.nav-accent:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    /* ── Language Switcher & Locale Menu ── */
    .locale-switch {
      display: inline-block;
      position: relative;
    }

    .locale-trigger {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      cursor: pointer;
      color: var(--text-subtle);
      list-style: none;
      padding: 7px 12px;
      border-radius: var(--pill-radius);
      border: 1px solid transparent;
      transition: all 0.2s ease;
      user-select: none;
      outline: none;
    }

    .locale-trigger::-webkit-details-marker {
      display: none;
    }

    .locale-trigger:hover,
    .locale-switch[open] > .locale-trigger {
      color: var(--text-main);
      background: var(--bg-surface-alt);
      border-color: var(--border-subtle);
    }

    .locale-trigger-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: var(--text-subtle);
      transition: color 0.16s ease;
    }

    .locale-trigger:hover .locale-trigger-icon,
    .locale-switch[open] > .locale-trigger .locale-trigger-icon,
    .locale-switch:hover > .locale-trigger .locale-trigger-icon {
      color: var(--primary);
    }

    .locale-menu {
      position: absolute;
      top: calc(100% + 8px);
      right: 0;
      z-index: 999;
      display: none;
      grid-template-columns: repeat(2, minmax(168px, 1fr));
      gap: 2px 4px;
      padding: 10px;
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: 12px;
      box-shadow: var(--shadow-lg);
      font-family: 'Albert Sans', sans-serif;
      letter-spacing: normal;
      text-transform: none;
      animation: locale-menu-in 0.18s cubic-bezier(0.23, 1, 0.32, 1);
      backdrop-filter: blur(16px);
    }

    .locale-switch[open] > .locale-menu,
    .locale-switch:hover > .locale-menu,
    .locale-switch:focus-within > .locale-menu {
      display: grid;
    }

    .locale-menu:before {
      content: "";
      position: absolute;
      top: -12px;
      left: 0;
      right: 0;
      height: 12px;
    }

    @keyframes locale-menu-in {
      0% {
        opacity: 0;
        transform: translateY(-4px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .locale-menu-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px 12px;
      color: var(--text-main);
      text-decoration: none;
      font-size: 13px;
      line-height: 1.2;
      border-radius: 6px;
      transition: background 0.14s ease, color 0.14s ease;
    }

    .locale-menu-item:hover {
      background: var(--primary-subtle);
      color: var(--text-main);
    }

    .locale-menu-item:hover .locale-menu-code {
      color: var(--primary);
    }

    .locale-menu-item.is-active {
      background: var(--primary-subtle);
      color: var(--text-main);
      font-weight: 600;
    }

    .locale-menu-item.is-active .locale-menu-code {
      color: var(--primary);
    }

    .locale-menu-code {
      flex-shrink: 0;
      min-width: 46px;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--text-faint);
      transition: color 0.14s ease;
    }

    .locale-menu-label {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    @media (max-width: 520px) {
      .locale-menu {
        grid-template-columns: 1fr;
        min-width: 240px;
      }
    }

    .hamburger-btn {
      display: none;
      background: transparent;
      border: 1px solid var(--border-subtle);
      border-radius: 8px;
      padding: 7px;
      color: var(--text-main);
      cursor: pointer;
    }

    .mobile-menu-drawer {
      display: none;
      position: fixed;
      top: var(--topbar-h);
      left: 0;
      right: 0;
      background: var(--bg-surface);
      border-bottom: 1px solid var(--border-subtle);
      padding: 20px 24px;
      flex-direction: column;
      gap: 12px;
      z-index: 99;
      box-shadow: var(--shadow-lg);
    }

    .mobile-menu-drawer.open {
      display: flex;
    }

    .mobile-menu-drawer a {
      color: var(--text-main);
      text-decoration: none;
      font-size: 14.5px;
      font-weight: 600;
      padding: 10px 0;
      border-bottom: 1px solid var(--border-subtle);
    }

    /* ── Sub-Header: Legal Center Navigation Bar ── */
    .legal-nav-strip {
      position: sticky;
      top: var(--topbar-h);
      z-index: 90;
      background: var(--bg-surface);
      border-bottom: 1px solid var(--border-subtle);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      padding: 0 clamp(16px, 4vw, 48px);
    }

    .legal-nav-inner {
      max-width: 1320px;
      margin: 0 auto;
      height: var(--legal-tabs-h);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      overflow-x: auto;
      scrollbar-width: none;
    }
    .legal-nav-inner::-webkit-scrollbar { display: none; }

    .legal-nav-badge {
      display: flex;
      align-items: center;
      gap: 8px;
      font-family: 'Space Grotesk', sans-serif;
      font-size: 11.5px;
      font-weight: 700;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      color: var(--text-subtle);
      white-space: nowrap;
    }

    .legal-nav-badge svg {
      width: 14px;
      height: 14px;
      color: var(--primary);
    }

    .legal-tabs {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .legal-tab-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 14px;
      border-radius: var(--pill-radius);
      font-size: 13px;
      font-weight: 600;
      text-decoration: none;
      color: var(--text-subtle);
      border: 1px solid transparent;
      transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
      white-space: nowrap;
    }

    .legal-tab-pill:hover {
      color: var(--text-main);
      background: var(--bg-surface-alt);
    }

    .legal-tab-pill.active {
      color: var(--primary);
      background: var(--primary-subtle);
      border-color: var(--primary-border);
      font-weight: 700;
    }

    .legal-tab-pill svg {
      width: 15px;
      height: 15px;
      flex-shrink: 0;
    }

    /* ── Main Layout Frame (2 Columns) ── */
    .legal-page-container {
      position: relative;
      z-index: 1;
      max-width: 1320px;
      margin: 0 auto;
      padding: 44px clamp(16px, 4vw, 48px) 100px;
    }

    /* ── Document Hero Header ── */
    .doc-hero {
      margin-bottom: 40px;
      padding-bottom: 32px;
      border-bottom: 1px solid var(--border-subtle);
    }

    .doc-eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-family: 'Space Grotesk', sans-serif;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 2px;
      text-transform: uppercase;
      color: var(--primary);
      margin-bottom: 12px;
    }

    .doc-title {
      font-family: 'Outfit', sans-serif;
      font-size: clamp(30px, 4.5vw, 44px);
      font-weight: 800;
      color: var(--text-main);
      letter-spacing: -0.8px;
      line-height: 1.15;
      margin-bottom: 14px;
    }

    .doc-subtitle {
      font-size: clamp(16px, 1.8vw, 18px);
      color: var(--text-subtle);
      line-height: 1.6;
      max-width: 820px;
      margin-bottom: 24px;
    }

    .doc-meta-strip {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 16px;
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--card-radius);
      padding: 14px 20px;
      box-shadow: var(--shadow-sm);
    }

    .doc-meta-group {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 18px;
      font-size: 12.5px;
      color: var(--text-subtle);
    }

    .doc-meta-item {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .doc-meta-item strong {
      color: var(--text-main);
      font-weight: 600;
    }

    .doc-meta-item svg {
      width: 15px;
      height: 15px;
      color: var(--text-faint);
    }

    .doc-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .action-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: var(--bg-surface-alt);
      border: 1px solid var(--border-subtle);
      color: var(--text-main);
      font-size: 12.5px;
      font-weight: 600;
      padding: 6px 12px;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.18s ease;
      text-decoration: none;
    }

    .action-btn:hover {
      background: var(--bg-surface-raised);
      border-color: var(--border-strong);
    }

    .action-btn svg {
      width: 14px;
      height: 14px;
    }

    /* ── 2-Column Grid Layout (Sidebar + Content) ── */
    .legal-grid {
      display: grid;
      grid-template-columns: 280px minmax(0, 1fr);
      gap: 56px;
      align-items: start;
    }

    /* ── Sticky Sidebar TOC (Desktop) ── */
    .sidebar-toc-wrapper {
      position: sticky;
      top: calc(var(--topbar-h) + var(--legal-tabs-h) + 24px);
      max-height: calc(100vh - var(--topbar-h) - var(--legal-tabs-h) - 48px);
      overflow-y: auto;
      scrollbar-width: thin;
      padding-right: 8px;
    }

    .sidebar-toc-wrapper::-webkit-scrollbar {
      width: 4px;
    }
    .sidebar-toc-wrapper::-webkit-scrollbar-thumb {
      background: var(--border-subtle);
      border-radius: 4px;
    }

    .toc-title {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 11.5px;
      font-weight: 700;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      color: var(--text-subtle);
      margin-bottom: 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .toc-count-badge {
      background: var(--bg-surface-alt);
      color: var(--text-subtle);
      padding: 2px 7px;
      border-radius: var(--pill-radius);
      font-size: 10px;
    }

    .toc-list {
      list-style: none;
      position: relative;
      border-left: 1px solid var(--border-subtle);
      padding-left: 0;
    }

    .toc-item {
      position: relative;
    }

    .toc-link {
      display: block;
      padding: 6px 14px;
      color: var(--text-subtle);
      font-size: 13.5px;
      line-height: 1.45;
      text-decoration: none;
      border-left: 2px solid transparent;
      margin-left: -1px;
      transition: all 0.18s ease;
    }

    .toc-link:hover {
      color: var(--text-main);
    }

    .toc-link.active {
      color: var(--primary);
      font-weight: 600;
      border-left-color: var(--primary);
      background: var(--primary-subtle);
      border-radius: 0 6px 6px 0;
    }

    /* Sidebar Help Card */
    .sidebar-help-card {
      margin-top: 28px;
      padding: 16px;
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: 12px;
      font-size: 13px;
    }

    .sidebar-help-card h4 {
      font-family: 'Outfit', sans-serif;
      font-size: 14px;
      font-weight: 700;
      color: var(--text-main);
      margin-bottom: 6px;
    }

    .sidebar-help-card p {
      color: var(--text-subtle);
      font-size: 12px;
      line-height: 1.5;
      margin-bottom: 10px;
    }

    .sidebar-help-card a {
      color: var(--primary);
      font-weight: 600;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }

    .sidebar-help-card a:hover {
      text-decoration: underline;
    }

    /* ── Mobile Collapsible "On this page" TOC ── */
    .mobile-toc-accordion {
      display: none;
      margin-bottom: 28px;
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--card-radius);
      overflow: hidden;
    }

    .mobile-toc-trigger {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 18px;
      background: transparent;
      border: none;
      color: var(--text-main);
      font-family: 'Albert Sans', sans-serif;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
    }

    .mobile-toc-trigger svg {
      transition: transform 0.2s ease;
      width: 18px;
      height: 18px;
    }

    .mobile-toc-trigger.expanded svg {
      transform: rotate(180deg);
    }

    .mobile-toc-panel {
      display: none;
      padding: 10px 18px 18px;
      border-top: 1px solid var(--border-subtle);
      background: var(--bg-surface-alt);
    }

    .mobile-toc-panel.open {
      display: block;
    }

    .mobile-toc-panel .toc-link {
      padding: 8px 0;
      border-left: none;
      margin-left: 0;
      border-bottom: 1px dashed var(--border-subtle);
    }
    .mobile-toc-panel .toc-link:last-child {
      border-bottom: none;
    }

    /* ── Main Prose Content ── */
    .prose-content {
      min-width: 0;
    }

    .prose-content section {
      margin-bottom: 48px;
      scroll-margin-top: calc(var(--topbar-h) + var(--legal-tabs-h) + 24px);
    }

    .section-header-wrap {
      display: flex;
      align-items: baseline;
      gap: 12px;
      margin-bottom: 14px;
      padding-bottom: 8px;
      border-bottom: 1px solid var(--border-subtle);
    }

    .section-num {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 13px;
      font-weight: 700;
      color: var(--primary);
      background: var(--primary-subtle);
      border: 1px solid var(--primary-border);
      padding: 2px 8px;
      border-radius: var(--pill-radius);
      flex-shrink: 0;
    }

    .section-heading {
      font-family: 'Outfit', sans-serif;
      font-size: clamp(20px, 2.5vw, 24px);
      font-weight: 700;
      color: var(--text-main);
      letter-spacing: -0.4px;
      line-height: 1.3;
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
    }

    .section-anchor-link {
      color: var(--text-faint);
      opacity: 0;
      text-decoration: none;
      font-size: 16px;
      margin-left: 8px;
      transition: opacity 0.15s ease, color 0.15s ease;
    }

    .section-heading:hover .section-anchor-link {
      opacity: 1;
    }

    .section-anchor-link:hover {
      color: var(--primary);
    }

    .prose-content h3 {
      font-family: 'Outfit', sans-serif;
      font-size: 17px;
      font-weight: 700;
      color: var(--text-main);
      margin: 24px 0 10px;
    }

    .prose-content p {
      margin-bottom: 16px;
      color: var(--text-muted);
      font-size: 15px;
      line-height: 1.75;
    }

    .prose-content ul, .prose-content ol {
      margin: 14px 0 20px;
      padding-left: 24px;
    }

    .prose-content li {
      margin-bottom: 10px;
      color: var(--text-muted);
      line-height: 1.7;
    }

    .prose-content li strong {
      color: var(--text-main);
    }

    .prose-content a {
      color: var(--primary);
      text-decoration: none;
      font-weight: 600;
      transition: color 0.15s ease;
    }

    .prose-content a:hover {
      text-decoration: underline;
    }

    code {
      font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
      font-size: 13px;
      background: var(--code-bg);
      color: var(--code-text);
      border: 1px solid var(--code-border);
      padding: 2px 6px;
      border-radius: 6px;
    }

    /* ── Rich Callout Boxes ── */
    .callout-box {
      margin: 24px 0;
      padding: 20px 22px;
      border-radius: var(--card-radius);
      border: 1px solid var(--border-subtle);
      background: var(--bg-surface);
      box-shadow: var(--shadow-sm);
    }

    .callout-box.info {
      background: var(--primary-subtle);
      border-color: var(--primary-border);
    }

    .callout-box.warning {
      background: rgba(245, 158, 11, 0.08);
      border-color: rgba(245, 158, 11, 0.28);
    }

    .callout-box.danger {
      background: rgba(239, 68, 68, 0.08);
      border-color: rgba(239, 68, 68, 0.25);
    }

    .callout-header {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 8px;
      font-family: 'Outfit', sans-serif;
      font-size: 15px;
      font-weight: 700;
      color: var(--text-main);
    }

    .callout-header svg {
      width: 18px;
      height: 18px;
      flex-shrink: 0;
    }

    .callout-box.info .callout-header { color: var(--primary); }
    .callout-box.warning .callout-header { color: #d97706; }
    .callout-box.danger .callout-header { color: #ef4444; }

    .callout-box p {
      margin: 0;
      font-size: 14px;
      line-height: 1.65;
    }

    /* ── Data & Cookie Tables ── */
    .table-container {
      margin: 24px 0;
      border: 1px solid var(--border-subtle);
      border-radius: var(--card-radius);
      overflow-x: auto;
      background: var(--bg-surface);
      box-shadow: var(--shadow-sm);
    }

    .legal-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13.5px;
      text-align: left;
    }

    .legal-table th {
      background: var(--bg-surface-alt);
      color: var(--text-main);
      font-weight: 700;
      font-family: 'Outfit', sans-serif;
      padding: 12px 16px;
      border-bottom: 1px solid var(--border-subtle);
      white-space: nowrap;
    }

    .legal-table td {
      padding: 14px 16px;
      border-bottom: 1px solid var(--border-subtle);
      color: var(--text-muted);
      vertical-align: top;
      line-height: 1.55;
    }

    .legal-table tr:last-child td {
      border-bottom: none;
    }

    .legal-table tr:hover td {
      background: var(--bg-surface-alt);
    }

    /* ── Preference Action Trigger Banner ── */
    .pref-action-card {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-left: 4px solid var(--primary);
      border-radius: var(--card-radius);
      padding: 20px 24px;
      margin: 28px 0;
      box-shadow: var(--shadow-sm);
    }

    .pref-action-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: var(--text-main);
      color: var(--bg-surface);
      border: 1px solid var(--text-main);
      padding: 10px 20px;
      border-radius: var(--pill-radius);
      font-size: 13.5px;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.2s ease;
      box-shadow: 0 0 0 1px var(--text-main), 3px 3px 0 var(--primary);
    }

    .pref-action-btn:hover {
      transform: translate(-2px, -2px);
      box-shadow: 0 0 0 1px var(--text-main), 5px 5px 0 var(--primary);
    }

    /* ── Document Pagination / Next-Prev Cards ── */
    .doc-nav-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 16px;
      margin-top: 56px;
      padding-top: 32px;
      border-top: 1px solid var(--border-subtle);
    }

    .doc-nav-card {
      display: flex;
      flex-direction: column;
      padding: 20px;
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--card-radius);
      text-decoration: none;
      transition: all 0.2s ease;
    }

    .doc-nav-card:hover {
      border-color: var(--primary-border);
      background: var(--bg-surface-alt);
      transform: translateY(-2px);
      box-shadow: var(--shadow-md);
    }

    .doc-nav-label {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      color: var(--text-subtle);
      margin-bottom: 6px;
    }

    .doc-nav-title {
      font-family: 'Outfit', sans-serif;
      font-size: 16px;
      font-weight: 700;
      color: var(--text-main);
      display: flex;
      align-items: center;
      gap: 6px;
    }

    /* ── Footer ── */
    .site-footer {
      background: var(--bg-surface);
      border-top: 1px solid var(--border-subtle);
      padding: 64px 0 40px;
      position: relative;
      z-index: 2;
    }

    .footer-inner {
      max-width: 1320px;
      margin: 0 auto;
      padding: 0 clamp(16px, 4vw, 48px);
    }

    .footer-grid {
      display: grid;
      grid-template-columns: 2fr repeat(3, 1fr);
      gap: 40px;
      margin-bottom: 48px;
    }

    .footer-brand-title {
      font-family: 'Outfit', sans-serif;
      font-size: 16px;
      font-weight: 800;
      color: var(--text-main);
      letter-spacing: -0.2px;
      margin-bottom: 10px;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .footer-brand-desc {
      font-size: 13px;
      color: var(--text-subtle);
      line-height: 1.65;
      max-width: 320px;
    }

    .footer-col h5 {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 11.5px;
      font-weight: 700;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      color: var(--text-main);
      margin-bottom: 16px;
    }

    .footer-links {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .footer-links a {
      color: var(--text-subtle);
      text-decoration: none;
      font-size: 13.5px;
      transition: color 0.15s ease;
    }

    .footer-links a:hover {
      color: var(--primary);
    }

    .footer-bottom {
      padding-top: 24px;
      border-top: 1px solid var(--border-subtle);
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 16px;
      font-size: 12px;
      color: var(--text-faint);
    }

    .footer-bottom a {
      color: var(--primary);
      text-decoration: none;
      font-weight: 600;
    }

    /* ── Responsive Rules ── */
    @media (max-width: 1024px) {
      .legal-grid {
        grid-template-columns: 1fr;
        gap: 32px;
      }
      .sidebar-toc-wrapper {
        display: none;
      }
      .mobile-toc-accordion {
        display: block;
      }
      .footer-grid {
        grid-template-columns: 1fr 1fr;
      }
    }

    @media (max-width: 768px) {
      .topbar-nav { display: none; }
      .hamburger-btn { display: block; }
      .footer-grid { grid-template-columns: 1fr; }
      .doc-meta-strip { flex-direction: column; align-items: flex-start; }
      .doc-actions { width: 100%; justify-content: flex-start; }
    }

    /* ── Print Optimization ── */
    @media print {
      .topbar, .legal-nav-strip, .sidebar-toc-wrapper, .mobile-toc-accordion,
      .doc-actions, .pref-action-card, .doc-nav-grid, .site-footer, .bg-mesh {
        display: none !important;
      }
      body {
        background: #fff !important;
        color: #000 !important;
        font-size: 11pt;
      }
      .legal-page-container {
        padding: 0 !important;
        max-width: 100% !important;
      }
      .card, .prose-content section {
        box-shadow: none !important;
        border: none !important;
        page-break-inside: avoid;
      }
    }


    .topbar {
      background: var(--lg-m1-bg, rgba(10, 13, 18, 0.72)) !important;
      backdrop-filter: blur(24px) !important;
      -webkit-backdrop-filter: blur(24px) !important;
      border-bottom: 1px solid var(--lg-m1-border, rgba(255, 255, 255, 0.08)) !important;
    }
    .legal-nav-strip {
      background: var(--lg-m1-bg, rgba(10, 13, 18, 0.65)) !important;
      backdrop-filter: blur(20px) !important;
      -webkit-backdrop-filter: blur(20px) !important;
      border-bottom: 1px solid var(--lg-m1-border, rgba(255, 255, 255, 0.08)) !important;
    }
    .legal-tab {
      border-radius: var(--lg-radius-pill, 9999px) !important;
      transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1) !important;
    }
    .legal-tab.is-active {
      background: rgba(255, 255, 255, 0.12) !important;
      color: var(--lg-accent, #00f8b9) !important;
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25) !important;
    }
    .doc-main-card {
      background: var(--lg-m2-bg, rgba(18, 24, 34, 0.65)) !important;
      backdrop-filter: blur(28px) !important;
      -webkit-backdrop-filter: blur(28px) !important;
      border: 1px solid var(--lg-m2-border, rgba(255, 255, 255, 0.12)) !important;
      border-top: 1px solid var(--lg-m2-border-top, rgba(255, 255, 255, 0.22)) !important;
      box-shadow: 0 20px 48px -12px rgba(0, 0, 0, 0.55) !important;
      border-radius: var(--lg-radius-xl, 28px) !important;
      position: relative;
    }
    .doc-main-card::before {
      content: "";
      position: absolute;
      top: 0;
      left: 24px;
      right: 24px;
      height: 1px;
      background: linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.35) 50%, transparent 100%);
      pointer-events: none;
    }
    .sidebar-card, .sidebar-help-card {
      background: var(--lg-m2-bg, rgba(18, 24, 34, 0.65)) !important;
      backdrop-filter: blur(24px) !important;
      -webkit-backdrop-filter: blur(24px) !important;
      border: 1px solid var(--lg-m2-border, rgba(255, 255, 255, 0.1)) !important;
      border-top: 1px solid rgba(255, 255, 255, 0.2) !important;
      border-radius: var(--lg-radius-lg, 20px) !important;
    }
    .toc-item a.active {
      background: var(--lg-accent-soft, rgba(0, 248, 185, 0.12)) !important;
      color: var(--lg-accent, #00f8b9) !important;
      border-left: 3px solid var(--lg-accent, #00f8b9) !important;
    }
    .callout-box {
      border-radius: var(--lg-radius-md, 14px) !important;
      backdrop-filter: blur(16px) !important;
    }
    .doc-nav-card {
      background: var(--lg-m2-bg, rgba(18, 24, 34, 0.65)) !important;
      backdrop-filter: blur(20px) !important;
      border: 1px solid var(--lg-m2-border, rgba(255, 255, 255, 0.1)) !important;
      border-top: 1px solid rgba(255, 255, 255, 0.18) !important;
      border-radius: var(--lg-radius-lg, 20px) !important;
    }
    .legal-footer {
      background: var(--lg-m1-bg, rgba(10, 13, 18, 0.72)) !important;
      backdrop-filter: blur(24px) !important;
      -webkit-backdrop-filter: blur(24px) !important;
      border-top: 1px solid var(--lg-m1-border, rgba(255, 255, 255, 0.08)) !important;
    }

  </style>
</head>
<body>
  <div class="bg-mesh" aria-hidden="true"></div>

  <!-- Primary Topbar -->
  <header class="topbar" role="banner">
    <a href="${escapeHtml(config.homeUrl)}" class="topbar-brand" aria-label="${escapeHtml(config.appName)} Home">
      <img src="${escapeHtml(config.logoUrl)}" alt="Logo" class="topbar-logo">
      <span>${escapeHtml(config.portalName)}</span>
      <span class="brand-title-badge">LEGAL</span>
    </a>

    <nav class="topbar-nav" aria-label="Main Navigation">
      <a href="${escapeHtml(config.homeUrl)}" class="nav-item">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
        <span>Home</span>
      </a>
      <a href="${escapeHtml(config.keysUrl)}" class="nav-item">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>
        <span>Keys</span>
      </a>
      <a href="${escapeHtml(config.downloadUrl)}" class="nav-item">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        <span>Download APK</span>
      </a>
      <a href="${escapeHtml(config.loginUrl)}" class="nav-item">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>
        <span>Sign In</span>
      </a>
      <a href="${escapeHtml(config.registerUrl)}" class="nav-item nav-accent">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>
        <span>Register</span>
      </a>
      <a href="${escapeHtml(config.discordUrl)}" class="nav-item" target="_blank" rel="noopener" aria-label="Join Discord" title="Join Discord">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M20.317 4.369a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.6 12.6 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.009c.12.099.246.198.373.292a.077.077 0 0 1-.006.127c-.598.349-1.22.645-1.873.891a.076.076 0 0 0-.04.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.056c.5-5.177-.838-9.674-3.549-13.66a.06.06 0 0 0-.031-.028zM8.02 15.331c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>
      </a>
      <a href="${escapeHtml(config.twitterUrl || "https://x.com/lonowin")}" class="nav-item" target="_blank" rel="noopener" aria-label="Follow on X / Twitter" title="Follow on X">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
      </a>
      <details class="locale-switch" id="legalLocaleSwitch">
        <summary class="locale-trigger" aria-label="Change language" title="Change language">
          <span class="locale-trigger-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="m5 8 6 6"></path>
              <path d="m4 14 6-6 2-3"></path>
              <path d="M2 5h12"></path>
              <path d="M7 2h1"></path>
              <path d="m22 22-5-10-5 10"></path>
              <path d="M14 18h6"></path>
            </svg>
          </span>
        </summary>
        <div class="locale-menu" role="menu">
          <a href="?lang=en" class="locale-menu-item is-active" role="menuitem" hreflang="en">
            <span class="locale-menu-code">EN</span>
            <span class="locale-menu-label" lang="en">English</span>
          </a>
          <a href="?lang=zh" class="locale-menu-item" role="menuitem" hreflang="zh">
            <span class="locale-menu-code">ZH</span>
            <span class="locale-menu-label" lang="zh">简体中文</span>
          </a>
          <a href="?lang=ja" class="locale-menu-item" role="menuitem" hreflang="ja">
            <span class="locale-menu-code">JA</span>
            <span class="locale-menu-label" lang="ja">日本語</span>
          </a>
          <a href="?lang=ko" class="locale-menu-item" role="menuitem" hreflang="ko">
            <span class="locale-menu-code">KO</span>
            <span class="locale-menu-label" lang="ko">한국어</span>
          </a>
          <a href="?lang=de" class="locale-menu-item" role="menuitem" hreflang="de">
            <span class="locale-menu-code">DE</span>
            <span class="locale-menu-label" lang="de">Deutsch</span>
          </a>
          <a href="?lang=fr" class="locale-menu-item" role="menuitem" hreflang="fr">
            <span class="locale-menu-code">FR</span>
            <span class="locale-menu-label" lang="fr">Français</span>
          </a>
          <a href="?lang=ru" class="locale-menu-item" role="menuitem" hreflang="ru">
            <span class="locale-menu-code">RU</span>
            <span class="locale-menu-label" lang="ru">Русский</span>
          </a>
          <a href="?lang=es" class="locale-menu-item" role="menuitem" hreflang="es">
            <span class="locale-menu-code">ES</span>
            <span class="locale-menu-label" lang="es">Español</span>
          </a>
          <a href="?lang=pt-br" class="locale-menu-item" role="menuitem" hreflang="pt-BR">
            <span class="locale-menu-code">PT-BR</span>
            <span class="locale-menu-label" lang="pt-br">Português (Brasil)</span>
          </a>
          <a href="?lang=it" class="locale-menu-item" role="menuitem" hreflang="it">
            <span class="locale-menu-code">IT</span>
            <span class="locale-menu-label" lang="it">Italiano</span>
          </a>
          <a href="?lang=tr" class="locale-menu-item" role="menuitem" hreflang="tr">
            <span class="locale-menu-code">TR</span>
            <span class="locale-menu-label" lang="tr">Türkçe</span>
          </a>
          <a href="?lang=ar" class="locale-menu-item" role="menuitem" hreflang="ar">
            <span class="locale-menu-code">AR</span>
            <span class="locale-menu-label" lang="ar">العربية</span>
          </a>
        </div>
      </details>
    </nav>

    <button class="hamburger-btn" id="mobileMenuToggle" aria-label="Toggle navigation menu" onclick="document.getElementById('mobileMenuDrawer').classList.toggle('open')">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
    </button>
  </header>

  <!-- Mobile Drawer Menu -->
  <nav class="mobile-menu-drawer" id="mobileMenuDrawer" aria-label="Mobile Navigation">
    <a href="${escapeHtml(config.homeUrl)}">Home Portal</a>
    <a href="${escapeHtml(config.keysUrl)}">Access Keys</a>
    <a href="${escapeHtml(config.downloadUrl)}">Download APK</a>
    <a href="${escapeHtml(config.loginUrl)}">Sign In</a>
    <a href="${escapeHtml(config.registerUrl)}">Register Account</a>
    <a href="${escapeHtml(config.routes.terms)}">Terms of Service</a>
    <a href="${escapeHtml(config.routes.privacy)}">Privacy Policy</a>
    <a href="${escapeHtml(config.routes.cookies)}">Cookie Policy</a>
  </nav>

  <!-- Legal Navigation Sub-Bar -->
  <nav class="legal-nav-strip" aria-label="Legal Center Navigation">
    <div class="legal-nav-inner">
      <div class="legal-nav-badge">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
        <span>Legal Center</span>
      </div>

      <div class="legal-tabs" role="tablist">
        ${navItems
          .map(
            (item) => `
          <a href="${escapeHtml(item.href)}" class="legal-tab-pill ${item.key === activePage ? "active" : ""}" role="tab" aria-selected="${item.key === activePage ? "true" : "false"}">
            ${item.key === "terms" ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>` : ""}
            ${item.key === "privacy" ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>` : ""}
            ${item.key === "cookies" ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="0.8" fill="currentColor"/><circle cx="14" cy="9" r="0.8" fill="currentColor"/><circle cx="13" cy="14" r="0.8" fill="currentColor"/></svg>` : ""}
            <span>${escapeHtml(item.label)}</span>
          </a>
        `,
          )
          .join("")}
      </div>
    </div>
  </nav>

  <!-- Legal Main Container -->
  <main class="legal-page-container">
    <!-- Document Hero Header -->
    <header class="doc-hero">
      <div class="doc-eyebrow">
        <span>FreeFireServer Legal Documentation</span>
      </div>
      <h1 class="doc-title">${escapeHtml(title)}</h1>
      ${subtitle ? `<p class="doc-subtitle">${escapeHtml(subtitle)}</p>` : ""}

      <div class="doc-meta-strip">
        <div class="doc-meta-group">
          <div class="doc-meta-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            <span>Effective: <strong>${escapeHtml(config.effectiveDate)}</strong></span>
          </div>
          <div class="doc-meta-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
            <span>Last Updated: <strong>${escapeHtml(config.lastUpdated)}</strong></span>
          </div>
          <div class="doc-meta-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
            <span>${escapeHtml(readingTime)}</span>
          </div>
        </div>

        <div class="doc-actions">
          <button class="action-btn" onclick="window.print()" type="button" aria-label="Print Document">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
            <span>Print</span>
          </button>
          <button class="action-btn" id="copyDocLinkBtn" onclick="copyDocumentLink()" type="button" aria-label="Copy Document Link">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>
            <span id="copyLinkText">Share</span>
          </button>
        </div>
      </div>
    </header>

    <!-- 2-Column Content Grid -->
    <div class="legal-grid">
      <!-- Desktop Sidebar TOC -->
      <aside class="sidebar-toc-wrapper" aria-label="Table of contents">
        <div class="toc-title">
          <span>On this page</span>
          <span class="toc-count-badge">${toc.length} sections</span>
        </div>

        <ul class="toc-list" id="desktopTocList">
          ${toc
            .map(
              (item, idx) => `
            <li class="toc-item">
              <a href="#${escapeHtml(item.id)}" class="toc-link ${idx === 0 ? "active" : ""}" data-target="${escapeHtml(item.id)}">
                ${escapeHtml(item.title)}
              </a>
            </li>
          `,
            )
            .join("")}
        </ul>

        <div class="sidebar-help-card">
          <h4>Need Assistance?</h4>
          <p>Have questions regarding our legal terms or privacy practices?</p>
          <a href="${escapeHtml(config.discordUrl)}" target="_blank" rel="noopener noreferrer">
            <span>Join our Discord</span>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="7" y1="17" x2="17" y2="7"></line><polyline points="7 7 17 7 17 17"></polyline></svg>
          </a>
        </div>
      </aside>

      <!-- Main Document Content -->
      <article class="prose-content">
        <!-- Mobile Collapsible TOC -->
        <div class="mobile-toc-accordion" id="mobileTocAccordion">
          <button class="mobile-toc-trigger" id="mobileTocTrigger" type="button" aria-expanded="false" onclick="toggleMobileToc()">
            <span id="mobileTocCurrentSection">Table of Contents (${toc.length} sections)</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
          </button>
          <div class="mobile-toc-panel" id="mobileTocPanel">
            ${toc
              .map(
                (item) => `
              <a href="#${escapeHtml(item.id)}" class="toc-link" onclick="toggleMobileToc(false)">
                ${escapeHtml(item.title)}
              </a>
            `,
              )
              .join("")}
          </div>
        </div>

        <!-- Rendered Document Body Content -->
        ${contentHtml}

        <!-- Pagination / Next-Prev Cards -->
        ${
          prevDoc || nextDoc
            ? `
          <nav class="doc-nav-grid" aria-label="Legal Document Navigation">
            ${
              prevDoc
                ? `
              <a href="${escapeHtml(prevDoc.href)}" class="doc-nav-card" style="text-align: left;">
                <span class="doc-nav-label">← Previous Policy</span>
                <span class="doc-nav-title">${escapeHtml(prevDoc.title)}</span>
              </a>
            `
                : "<div></div>"
            }
            ${
              nextDoc
                ? `
              <a href="${escapeHtml(nextDoc.href)}" class="doc-nav-card" style="text-align: right; align-items: flex-end;">
                <span class="doc-nav-label">Next Policy →</span>
                <span class="doc-nav-title">${escapeHtml(nextDoc.title)}</span>
              </a>
            `
                : ""
            }
          </nav>
        `
            : ""
        }
      </article>
    </div>
  </main>

  <!-- Unified Site Footer -->
  <footer class="site-footer">
    <div class="footer-inner">
      <div class="footer-grid">
        <div>
          <div class="footer-brand-title">
            <img src="${escapeHtml(config.logoUrl)}" alt="Logo" style="height: 24px; width: auto; border-radius: 6px;">
            <span>${escapeHtml(config.portalName)}</span>
          </div>
          <p class="footer-brand-desc">
            High-performance private game server emulator, matchmaking network, and authentication infrastructure for Free Fire.
          </p>
        </div>

        <div class="footer-col">
          <h5>Portals</h5>
          <ul class="footer-links">
            <li><a href="${escapeHtml(config.homeUrl)}">Home Portal</a></li>
            <li><a href="${escapeHtml(config.downloadUrl)}">Download Client APK</a></li>
            <li><a href="${escapeHtml(config.keysUrl)}">Access Keys</a></li>
            <li><a href="${escapeHtml(config.loginUrl)}">Player Sign In</a></li>
            <li><a href="${escapeHtml(config.registerUrl)}">Register Account</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h5>Community</h5>
          <ul class="footer-links">
            <li><a href="${escapeHtml(config.discordUrl)}" target="_blank" rel="noopener noreferrer">Official Discord</a></li>
            <li><a href="${escapeHtml(config.twitterUrl || "https://x.com/lonowin")}" target="_blank" rel="noopener noreferrer">Follow on X (@lonowin)</a></li>
            <li><a href="${escapeHtml(config.homeUrl)}#faq">Server Status &amp; FAQ</a></li>
            <li><a href="mailto:${escapeHtml(config.supportEmail)}">Email Support</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h5>Legal Center</h5>
          <ul class="footer-links">
            <li><a href="${escapeHtml(config.routes.terms)}">Terms of Service</a></li>
            <li><a href="${escapeHtml(config.routes.privacy)}">Privacy Policy</a></li>
            <li><a href="${escapeHtml(config.routes.cookies)}">Cookie Policy</a></li>
            <li><a href="javascript:void(0)" onclick="window.CookieConsent && window.CookieConsent.openPreferences()" style="cursor:pointer;">Privacy Choices</a></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <p>
          &copy; ${new Date().getFullYear()} ${escapeHtml(config.legalEntity)}. Independent community research &amp; game server emulator. Not affiliated with, authorized, or endorsed by Garena International or Sea Limited.
        </p>
        <div>
          <a href="${escapeHtml(config.loginUrl)}">← Return to Login</a>
        </div>
      </div>
    </div>
  </footer>

  <!-- Scripts: Scroll-Spy & Interactive Helpers -->
  <script>
    // Copy link helper
    function copyDocumentLink() {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(window.location.href).then(function() {
          var btnText = document.getElementById('copyLinkText');
          if (btnText) {
            var orig = btnText.innerText;
            btnText.innerText = 'Copied!';
            setTimeout(function() { btnText.innerText = orig; }, 2000);
          }
        });
      }
    }

    // Mobile TOC accordion toggle
    function toggleMobileToc(forceState) {
      var trigger = document.getElementById('mobileTocTrigger');
      var panel = document.getElementById('mobileTocPanel');
      if (!trigger || !panel) return;
      var isOpen = typeof forceState === 'boolean' ? forceState : !panel.classList.contains('open');
      if (isOpen) {
        panel.classList.add('open');
        trigger.classList.add('expanded');
        trigger.setAttribute('aria-expanded', 'true');
      } else {
        panel.classList.remove('open');
        trigger.classList.remove('expanded');
        trigger.setAttribute('aria-expanded', 'false');
      }
    }

    // Scroll-Spy with IntersectionObserver
    (function initScrollSpy() {
      var sections = document.querySelectorAll('.prose-content section[id]');
      var tocLinks = document.querySelectorAll('#desktopTocList .toc-link');
      var currentLabel = document.getElementById('mobileTocCurrentSection');
      if (!sections.length || !tocLinks.length) return;

      var observer = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
          if (entry.isIntersecting) {
            var id = entry.target.getAttribute('id');
            tocLinks.forEach(function(link) {
              if (link.getAttribute('data-target') === id) {
                link.classList.add('active');
                if (currentLabel) {
                  currentLabel.innerText = link.innerText.trim();
                }
              } else {
                link.classList.remove('active');
              }
            });
          }
        });
      }, {
        rootMargin: '-10% 0px -70% 0px',
        threshold: 0
      });

      sections.forEach(function(section) {
        observer.observe(section);
      });
    })();

    // Language dropdown: hover reveal, click-outside, and dynamic URL/active state sync
    (function initLocaleDropdown() {
      var localeSwitch = document.getElementById('legalLocaleSwitch');
      if (!localeSwitch) return;

      // Hover handlers for smooth desktop UX
      var closeTimer = null;
      localeSwitch.addEventListener('mouseenter', function() {
        clearTimeout(closeTimer);
        localeSwitch.open = true;
      });
      localeSwitch.addEventListener('mouseleave', function() {
        closeTimer = setTimeout(function() {
          localeSwitch.open = false;
        }, 120);
      });

      // Click outside handler
      document.addEventListener('click', function(e) {
        if (localeSwitch.open && !localeSwitch.contains(e.target)) {
          localeSwitch.open = false;
        }
      });

      // Active language detector from URL pathname or ?lang= parameter
      var path = window.location.pathname.toLowerCase();
      var urlParams = new URLSearchParams(window.location.search);
      var langParam = (urlParams.get('lang') || '').toLowerCase();
      var savedLang = (localStorage.getItem('euxiss_lang') || '').toLowerCase();

      var currentLang = 'en';
      if (path.includes('/pt-br')) currentLang = 'pt-br';
      else if (path.includes('/zh')) currentLang = 'zh';
      else if (path.includes('/ja')) currentLang = 'ja';
      else if (path.includes('/ko')) currentLang = 'ko';
      else if (path.includes('/de')) currentLang = 'de';
      else if (path.includes('/fr')) currentLang = 'fr';
      else if (path.includes('/ru')) currentLang = 'ru';
      else if (path.includes('/es')) currentLang = 'es';
      else if (path.includes('/it')) currentLang = 'it';
      else if (path.includes('/tr')) currentLang = 'tr';
      else if (path.includes('/ar')) currentLang = 'ar';
      else if (langParam) currentLang = langParam;
      else if (savedLang) currentLang = savedLang;

      var items = localeSwitch.querySelectorAll('.locale-menu-item');
      items.forEach(function(item) {
        var codeEl = item.querySelector('.locale-menu-code');
        var code = codeEl ? codeEl.textContent.trim().toLowerCase() : '';
        if (code === currentLang || (currentLang === 'zh-cn' && code === 'zh')) {
          item.classList.add('is-active');
        } else {
          item.classList.remove('is-active');
        }

        item.addEventListener('click', function() {
          localStorage.setItem('euxiss_lang', code);
        });
      });
    })();
  </script>

  <script src="/static/legal-i18n.js"></script>
  <script src="/static/site-prefs.js"></script>
  <script src="/static/cookie-consent.js"></script>
</body>
</html>`;
}

module.exports = { renderLegalLayout };

# EUXISS Auth Frontend — Vite + React + TypeScript

Migration of the static `auth/frontend` site (euxiss, download, login,
register, keys) into a single Vite + React + TS app with path-based and
subdomain-based routing, per `SKILL.md`.

## Status

| Page | Status |
|---|---|
| `/login` | ✅ Fully migrated — form, alert banner, OAuth pair-id, native POST preserved |
| `/register` | ✅ Fully migrated — form, live password-strength meter, API-backed submit |
| `/keys` | ✅ Fully migrated — Discord-link state machine (`useKeysFlow`), clipboard copy |
| `/download` (download.\*) | ✅ Fully migrated — nav, mobile drawer, download card, install steps |
| `/` (euxiss.\*) | ⚠️ **Interim wrapper**, not yet decomposed. See below. |

Verified: `npx tsc -b` and `npm run build` both pass cleanly; all five routes
return 200 on `vite preview`.

### About the Euxiss portal page

`euxiss/index.html` was ~9,000 lines of CSS, ~1,170 lines of markup, and
~2,600 lines of vanilla JS (matter-js physics-based falling text, a
cobe-powered globe animation, a live GitHub star-count widget, a dismissible
campaign banner, IntersectionObserver-driven lazy media, and a YouTube
hero-video facade) — an order of magnitude larger than the other four pages
combined.

`EuxissPortalPage.tsx` currently renders the original markup and CSS
verbatim and re-executes the original scripts unmodified, so the page is
**fully functional and pixel/behavior-identical** to the source right now —
but it isn't yet broken into the `pages/Euxiss/*` section components and
`hooks/use*` files the rest of the app uses. Hand-porting that much
interactive JS in one pass risked silently breaking the physics/animation
code with no way to verify it here.

**Recommended next step:** finish this one in Claude Code, where each
section/hook can be extracted and immediately verified with
`npm run build` + a visual check, rather than converted blind.

## Development

```bash
npm install
cp .env.example .env   # adjust VITE_API_BASE_URL / VITE_CDN_URL if needed
npm run dev
```

## Production build

```bash
npm run build   # runs `tsc -b` then `vite build` — outputs to dist/
npm run preview
```

## Routing

- Local/default (any hostname not matched below): path-based — `/`, `/download`, `/login`, `/register`, `/keys`.
- `euxiss.11-eleven.xyz` → portal only
- `download.11-eleven.xyz` → download page only
- `auth.11-eleven.xyz/{login,register,keys}` → auth pages

See `src/routes/DomainRouter.tsx`.

# gharit-web — marketing site (gharitapp.com)

Public website for Gharit (laundry / dry-cleaning pickup). Remote `gharitapp/gharit-web`. Mid-port from hand-written root `*.html` to **Astro 4 + Tailwind 3** (static output) on `feat/astro-rebuild`. The Astro site is the website going forward. Production still serves the legacy html from `master`.

## Port status
- **In Astro (`src/pages/`)**: index, services, showroom, pricing, about-us, faq, support, careers, blog (empty journal), privacy-policy (verbatim T&C, do not reword), delete-account, plus new pages: `/app` (store redirect used by QR/print), `/tv` (shop-TV studio scene), `/style-guide` (not linked).
- **Legacy only, not ported yet**: `hello.html` (QR-scan landing + scan analytics), `login.html`, `apply-job.html`, and these, which exist **only on `master`**: `404.html` (app-link fallback), `.well-known/` (AASA + assetlinks), `_config.yaml`. `invite.html` (referral) is only on `feat/referral-links`.
- Astro ignores the root `*.html`, `script.js` and `styles.css`. It builds only `src/pages` + `public/`. Don't edit the legacy files for new work.
- `feat/astro-rebuild` is ~23 commits behind `origin/master`. Before cutover, merge master and move `.well-known/`, `404.html` (and `invite` + its AASA path) into `public/` / `src/pages`. Without them, universal/app links break.

## Commands (Node 22)
- `npm install`, then **restart `npm run dev`**. Stale Vite deps cause 504s that silently break Lenis/motion and scroll reveals.
- `npm run dev` (allows `*.trycloudflare.com` hosts for tunnel previews) · `npm run build` → `dist/` (verified, 14 pages) · `npm run preview` · `npm run check` (astro check).
- Asset scripts: `node scripts/build-hero-tiles.mjs` (catalog photos → `public/hero/*.webp`, needs `cwebp`), `node scripts/import-brand.mjs [../gharit-app]` (logos, mascots, care icons → `public/brand/`, needs ffmpeg + webp tools).

## Layout
- `src/layouts/Layout.astro`: the shell. Loads Google Fonts (Archivo / Schibsted Grotesk / Martian Mono). `Header`, `Footer`, `PageHero`, `Wordmark`, `Hero`, `Showroom`, `Studio`, `MobileBook` are in `src/components/`. SVG scenes are in `components/scenes/`.
- `src/lib/site.ts`: phone, email, store links and **service area**. Use it, never hardcode them.
- `src/lib/pricing.ts`: typed catalog from `https://api.gharitapp.com/v1/articles` (GST-inclusive rupees, passed through untouched). Falls back to `src/data/articles.snapshot.json` when the API is down, so builds never fail. Prices are pre-rendered at build and refreshed client-side via `data-price` (`scripts/prices.ts`).
- `src/data/`: `services.ts`, `rooms.ts`, `studio.ts` (static content). `src/scripts/`: client islands (motion, hero, showroom, lookbook, catalog, studio-web, `tv/`).

## Design system & motion
- "Fabric Atelier" tokens in `src/styles/tokens.css`: a single dark teal-black theme (the theme toggle was removed), brand teal accent, fluid `--step-*` type scale, `--maxw`. Colours are RGB channels, so Tailwind's `<alpha-value>` works.
- Use the Tailwind names in `tailwind.config.mjs` (`paper`, `surface`, `ink`, `muted`, `line`, `accent`, `deep`, `sky`; `font-display/sans/mono`; `ease-smooth`), not raw hex.
- `@astrojs/tailwind` uses `applyBaseStyles: false`. Base CSS lives in `src/styles/global.css`. Keep it that way (a past misconfig dropped all utilities).
- Motion (`src/scripts/motion.ts`, imported by the home page) uses Lenis plus data attributes: `data-reveal`, `data-parallax="<speed>"`, `data-hscroll`/`data-hscroll-track`, `data-count`, `data-drag`. Every effect must degrade under `prefers-reduced-motion`. Content must stay visible if JS never runs (`.reveal-on` is added by the script).

## Content rules
- Service area is **only Bhandup, some Nahur, a little Mulund**. Never frame it as Mumbai-wide or city-wide.
- No cart, bag-as-cart or checkout UI. Users **book a pickup** (in the app). Prices are informational and the final price is set at pickup.
- Brand is "Gharit" in text. "Ghar!t"/`GHAR!T` appears only in the logo/wordmark artwork.
- `privacy-policy` is legal copy: change it only when Legal updates the source. `delete-account` is still a client-side simulation (no deletion API). Flag it and don't pretend it works.

## Deploy & app links
- GitHub Pages, custom domain `gharitapp.com` (`CNAME` at root and in `public/`, which Astro copies to `dist/`). Today Pages serves `master` from the branch (Jekyll; `_config.yaml` includes `.well-known`).
- `.github/workflows/deploy.yml` builds Astro and deploys via Actions. It is **manual (`workflow_dispatch`) only** until cutover: switch Pages Source to "GitHub Actions", verify, then change the trigger to push on `master`.
- `.well-known/apple-app-site-association` (team `VWU3UNBV4Q`, bundle `com.gharitapp.gharitapp`) and `assetlinks.json` (Android package `com.gharitapp.gharitapp`) make paths such as `/home /schedule /pickup /orders/* /pricing/* /profile /support /bags/* /donate /tailor /spotlight` (+ `/invite` on the referral branch) open the app. `404.html` is the browser fallback: it rewrites to `gharit://<path>` and shows store buttons. Keep its route list in sync with the AASA. Note that `/pricing` and `/support` are both app links and Astro pages.
- Legacy URLs are `/faq.html` etc. Astro emits `/faq/`, so plan redirects or stubs at cutover.

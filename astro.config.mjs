// @ts-check
import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';

// Static output → deploys to GitHub Pages, keeps gharitapp.com (CNAME).
// The existing root *.html files are ignored by Astro (it only builds src/pages
// and public/), so the current live site is untouched until the Pages source is
// switched to GitHub Actions (see .github/workflows/deploy.yml — manual trigger).
export default defineConfig({
  site: 'https://gharitapp.com',
  base: '/',
  output: 'static',
  integrations: [tailwind({ applyBaseStyles: false })],
});

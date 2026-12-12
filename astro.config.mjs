import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://ralstonraphael.github.io',
  base: process.env.PORTFOLIO_BASE || '/',
  devToolbar: { enabled: false },
});

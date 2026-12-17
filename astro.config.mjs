import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://marcomonteiro.net',
  trailingSlash: 'ignore',
  build: { inlineStylesheets: 'never', assets: 'assets' },
  devToolbar: { enabled: false },
  // Sem scripts inline: a CSP só permite 'self'
  vite: { build: { assetsInlineLimit: 0 } },
});

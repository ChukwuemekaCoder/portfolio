// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  // TODO: set `site` once the domain is decided (needed for sitemap + OG URLs).
  output: 'static',
  vite: {
    plugins: [tailwindcss()],
  },
});

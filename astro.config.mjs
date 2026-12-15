// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { redirects } from './src/data/site.ts';

// https://astro.build/config
export default defineConfig({
  site: 'https://emxkka.dev',
  output: 'static',
  // The old pages now live on the home page.
  redirects,
  vite: {
    plugins: [tailwindcss()],
  },
});

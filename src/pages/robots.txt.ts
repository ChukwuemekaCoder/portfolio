import type { APIRoute } from 'astro';

// The Sitemap line needs an absolute URL, so it appears only when `site` is set
// in astro.config.mjs.
export const GET: APIRoute = ({ site }) => {
  const lines = ['User-agent: *', 'Allow: /'];
  lines.push(
    site
      ? `Sitemap: ${new URL('/sitemap.xml', site).href}`
      : '# TODO: Sitemap line appears once `site` is set in astro.config.mjs',
  );
  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain' } });
};

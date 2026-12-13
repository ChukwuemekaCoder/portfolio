import type { APIRoute } from 'astro';
import { pages } from '../data/site';

// Dependency-free sitemap built from the nav's page list. Sitemaps need absolute
// URLs, so without `site` in astro.config.mjs it lists no URLs, only a TODO.
export const GET: APIRoute = ({ site }) => {
  const urls = site
    ? pages.map((p) => `  <url><loc>${new URL(p.href, site).href}</loc></url>`).join('\n')
    : '  <!-- TODO: URLs appear once `site` is set in astro.config.mjs -->';
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};

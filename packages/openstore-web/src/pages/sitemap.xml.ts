// SPDX-License-Identifier: AGPL-3.0-or-later
import { getRelativeLocaleUrlList } from 'astro:i18n';

import { categories } from '@/lib/categories';
import { siteUrl } from '@/lib/site';

export const prerender = false;

const STATIC_PATHS = ['', 'about/', 'apps/', 'apps/categories/', 'badge/'];

export function GET() {
  const site = siteUrl();
  const paths = [
    ...STATIC_PATHS,
    ...categories.map((category) => `apps/${category.slug}/`),
  ];

  const urls = getRelativeLocaleUrlList().flatMap((localeUrl) =>
    paths.map((path) => new URL(`${localeUrl.replace(/\/$/, '')}/${path}`, site).href),
  );

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${url}</loc></url>`).join('\n')}
</urlset>`;

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}

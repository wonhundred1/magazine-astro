import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

const SITE = 'https://magazine.sigorhaus.com';

export const prerender = true;

export const GET: APIRoute = async () => {
  const posts = (await getCollection('posts', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );

  const urls = [
    { loc: `${SITE}/`, lastmod: posts[0]?.data.pubDate.toISOString().slice(0, 10) },
    { loc: `${SITE}/before-you-go/`, lastmod: '2026-12-10' },
    { loc: `${SITE}/about/`, lastmod: '2026-12-09' },
    { loc: `${SITE}/privacy/`, lastmod: '2026-12-09' },
    { loc: `${SITE}/terms/`, lastmod: '2026-12-11' },
    { loc: `${SITE}/contact/`, lastmod: '2026-12-09' },
    ...posts.map((post) => ({
      loc: `${SITE}/posts/${post.id}/`,
      lastmod: (post.data.updatedDate ?? post.data.pubDate).toISOString().slice(0, 10),
    })),
  ];

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) =>
      `  <url>\n    <loc>${u.loc}</loc>${u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ''}\n  </url>`
  )
  .join('\n')}
</urlset>
`;

  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};

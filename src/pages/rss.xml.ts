import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import fs from 'node:fs';
import path from 'node:path';

const SITE = 'https://magazine.sigorhaus.com';
const FEED_PATH = '/rss.xml';
const CHANNEL_TITLE = 'Sigorhaus Magazine';
const CHANNEL_DESCRIPTION =
  'A quiet English magazine of day trips and overnight stays in Busan, Geoje and the southern coast of Korea — written for people who arrive without a car.';

export const prerender = true;

const escapeXml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

// RFC 822 date, as RSS 2.0 requires.
const rfc822 = (date: Date) => date.toUTCString();

const absolute = (p: string) => new URL(p, `${SITE}/`).toString();

const mimeFor = (p: string) => {
  const ext = path.extname(p.split('?')[0]).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.gif') return 'image/gif';
  if (ext === '.avif') return 'image/avif';
  return 'image/jpeg';
};

// Byte length of a locally stored image, so <enclosure> is valid. Returns undefined
// when the image lives outside /public (for example a remote URL).
const localImageSize = (p: string): number | undefined => {
  if (/^https?:/i.test(p)) return undefined;
  try {
    const file = path.join(process.cwd(), 'public', p.replace(/^\//, ''));
    return fs.statSync(file).size;
  } catch {
    return undefined;
  }
};

export const GET: APIRoute = async () => {
  // Same filter as /sitemap.xml and the post routes: every non-draft post, nothing else.
  const posts = (await getCollection('posts', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );

  const items = posts.map((post) => {
    const link = absolute(`/posts/${post.id}/`);
    const firstImgMatch = post.body?.match(/!\[[^\]]*\]\(([^)]+)\)/);
    const imagePath = firstImgMatch?.[1] ?? '/illustrations/maemiseong-compact.jpg';
    const imageUrl = absolute(imagePath);
    const type = mimeFor(imagePath);
    const size = localImageSize(imagePath);
    const description = post.data.description;
    const category = post.data.region;
    const keywords = post.data.tags.join(', ');

    return [
      '    <item>',
      `      <title>${escapeXml(post.data.title)}</title>`,
      `      <link>${escapeXml(link)}</link>`,
      `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
      `      <pubDate>${rfc822(post.data.pubDate)}</pubDate>`,
      `      <description>${escapeXml(description)}</description>`,
      `      <category>${escapeXml(category)}</category>`,
      keywords ? `      <media:keywords>${escapeXml(keywords)}</media:keywords>` : null,
      `      <media:content url="${escapeXml(imageUrl)}" medium="image" type="${type}"${
        size ? ` fileSize="${size}"` : ''
      }>`,
      size
        ? `        <media:title type="plain">${escapeXml(post.data.title)}</media:title>`
        : null,
      '      </media:content>',
      size
        ? `      <enclosure url="${escapeXml(imageUrl)}" length="${size}" type="${type}" />`
        : null,
      `      <dc:creator>Bowan Yu</dc:creator>`,
      '    </item>',
    ]
      .filter((line): line is string => line !== null)
      .join('\n');
  });

  // Build time, not the newest post date: two posts carry a scheduled pubDate in the
  // future, and a lastBuildDate in the future reads as a broken feed.
  const lastBuildDate = rfc822(new Date());

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${escapeXml(CHANNEL_TITLE)}</title>
    <link>${SITE}/</link>
    <description>${escapeXml(CHANNEL_DESCRIPTION)}</description>
    <language>en</language>
    <copyright>© ${new Date().getFullYear()} Sigorhaus Magazine</copyright>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <generator>Astro</generator>
    <atom:link href="${SITE}${FEED_PATH}" rel="self" type="application/rss+xml" title="${escapeXml(CHANNEL_TITLE)} RSS" />
${items.join('\n')}
  </channel>
</rss>
`;

  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};

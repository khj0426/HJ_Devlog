import type { PostMetadata } from './posts';

export function escapeXml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function toRssDate(date: string) {
  return new Date(`${date}T00:00:00+09:00`).toUTCString();
}

export function generateRssFeed(posts: readonly PostMetadata[], siteUrl: string) {
  const sorted = [...posts].sort(
    (left, right) => right.date.localeCompare(left.date) || left.slug.localeCompare(right.slug, 'ko'),
  );
  const items = sorted.map((post) => {
    const url = `${siteUrl}/blog/${encodeURIComponent(post.slug)}`;
    return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <description>${escapeXml(post.description)}</description>
      <pubDate>${toRssDate(post.date)}</pubDate>
${post.tags.map((tag) => `      <category>${escapeXml(tag)}</category>`).join('\n')}
    </item>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>HJ Devlog</title>
    <link>${siteUrl}</link>
    <description>프론트엔드 개발과 제품에 대한 생각을 기록하는 공간</description>
    <language>ko</language>
    <lastBuildDate>${toRssDate(sorted[0]?.updatedAt ?? sorted[0]?.date ?? '2023-01-01')}</lastBuildDate>
    <atom:link href="${siteUrl}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;
}

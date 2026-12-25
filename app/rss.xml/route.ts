import { loadGraphPosts } from '@/content/graph';
import { generateRssFeed } from '@/content/rss';

const SITE_URL = 'https://hj-devlog.vercel.app';

export const dynamic = 'force-static';

export async function GET() {
  const posts = await loadGraphPosts();
  return new Response(generateRssFeed(posts, SITE_URL), {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  });
}

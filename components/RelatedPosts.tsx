import Link from 'next/link';

import type { RelatedPost } from '@/content/graph';

export default function RelatedPosts({ posts, title = '관련 글' }: { posts: RelatedPost[]; title?: string }) {
  if (posts.length === 0) return null;

  return (
    <section aria-labelledby="related-posts-title" className="mt-8">
      <h2 id="related-posts-title" className="text-gray-800 dark:text-zinc-200 font-medium mt-8 mb-3">{title}</h2>
      <ul className="space-y-2 text-sm">
        {posts.map((post) => (
          <li key={post.slug}>
            <Link href={`/blog/${encodeURIComponent(post.slug)}`} className="text-gray-700 hover:text-blue-500 dark:text-zinc-300 dark:hover:text-zinc-100">
              {post.title}
            </Link>
            <span className="ml-2 text-xs text-gray-400">{post.sharedTags.join(' · ')}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

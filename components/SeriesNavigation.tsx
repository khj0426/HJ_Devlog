import Link from 'next/link';

import type { PostMetadata } from '@/content/posts';

export default function SeriesNavigation({
  name,
  position,
  posts,
  currentSlug,
}: {
  name: string;
  position: number;
  posts: PostMetadata[];
  currentSlug: string;
}) {
  return (
    <nav className="series-navigation" aria-label={`${name} 시리즈`}>
      <div>
        <strong>{name}</strong>
        <span>{position} / {posts.length}</span>
      </div>
      <ol>
        {posts.map((post) => (
          <li key={post.slug}>
            <Link
              href={`/blog/${encodeURIComponent(post.slug)}`}
              aria-current={post.slug === currentSlug ? 'page' : undefined}
            >
              <span>{post.series?.order}</span>
              {post.title}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}

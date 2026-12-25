import Link from 'next/link';

import type { PostMetadata } from '@/content/posts';

export default function PostNavigation({
  previous,
  next,
}: {
  previous?: PostMetadata;
  next?: PostMetadata;
}) {
  if (!previous && !next) return null;

  return (
    <nav className="post-navigation" aria-label="이전 글과 다음 글">
      {previous ? (
        <Link href={`/blog/${encodeURIComponent(previous.slug)}`} rel="prev">
          <span>← 이전 글</span>
          <strong>{previous.title}</strong>
        </Link>
      ) : <span />}
      {next ? (
        <Link href={`/blog/${encodeURIComponent(next.slug)}`} rel="next">
          <span>다음 글 →</span>
          <strong>{next.title}</strong>
        </Link>
      ) : <span />}
    </nav>
  );
}

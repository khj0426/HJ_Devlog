import type { PostMetadata } from '@/content/posts';

const dateFormatter = new Intl.DateTimeFormat('ko-KR', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});

function formatDate(value: string) {
  return dateFormatter.format(new Date(`${value}T00:00:00+09:00`));
}

export default function PostMeta({ post }: { post: PostMetadata }) {
  return (
    <div className="post-meta" aria-label="글 정보">
      <div>
        <time dateTime={post.date}>{formatDate(post.date)}</time>
        {post.updatedAt ? <span>수정 {formatDate(post.updatedAt)}</span> : null}
      </div>
      <ul aria-label="태그">
        {post.tags.map((tag) => <li key={tag}>{tag}</li>)}
      </ul>
    </div>
  );
}

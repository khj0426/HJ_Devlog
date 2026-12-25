import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import Comments from '@/components/Comments';
import PostActions from '@/components/PostActions';
import PostMeta from '@/components/PostMeta';
import PostNavigation from '@/components/PostNavigation';
import PostGraph from '@/components/PostGraph';
import ReadingExperience from '@/components/ReadingExperience';
import RelatedPosts from '@/components/RelatedPosts';
import SeriesNavigation from '@/components/SeriesNavigation';
import { buildLocalGraph, loadGraphPosts, rankRelatedPosts } from '@/content/graph';
import { postLoaders, type PostMetadata, type PostSlug } from '@/content/posts';
import { getAdjacentPosts } from '@/content/reading';
import { getSeriesNavigation } from '@/content/series';

type PageProps = { params: Promise<{ slug: string }> };

function decodeSlug(slug: string) {
  try {
    return decodeURIComponent(slug) as PostSlug;
  } catch {
    return slug as PostSlug;
  }
}

export function generateStaticParams() {
  return Object.keys(postLoaders).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const paramsValue = await params;
  const slug = decodeSlug(paramsValue.slug);
  const loader = postLoaders[slug];
  if (!loader) return {};
  const { post: loadedPost } = await loader();
  const post: PostMetadata = loadedPost;
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/blog/${encodeURIComponent(post.slug)}` },
    openGraph: {
      type: 'article',
      publishedTime: `${post.date}T00:00:00+09:00`,
      modifiedTime: post.updatedAt ? `${post.updatedAt}T00:00:00+09:00` : undefined,
      tags: post.tags,
      images: post.image ? [post.image] : undefined,
    },
    twitter: {
      card: post.image ? 'summary_large_image' : 'summary',
      images: post.image ? [post.image] : undefined,
    },
  };
}

export default async function BlogPost({ params }: PageProps) {
  const paramsValue = await params;
  const slug = decodeSlug(paramsValue.slug);
  const loader = postLoaders[slug];
  if (!loader) notFound();
  const { default: Post, post: loadedPost } = await loader();
  const post: PostMetadata = loadedPost;
  const posts = await loadGraphPosts();
  const localGraph = buildLocalGraph(posts, post.slug);
  const relatedPosts = rankRelatedPosts(posts, post.slug);
  const adjacentPosts = getAdjacentPosts(posts, post.slug);
  const series = getSeriesNavigation(posts, post.slug);
  return (
    <>
      <nav
        aria-label="게시글 탐색"
        className="sticky top-0 z-10 -mx-8 bg-white/95 px-8 py-3 backdrop-blur-sm dark:bg-zinc-950/95"
      >
        <Link
          href="/"
          className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-blue-500 dark:text-zinc-400 dark:hover:text-zinc-200"
        >
          <span aria-hidden="true">←</span>
          <span className="ml-1">글 목록</span>
        </Link>
      </nav>
      <PostMeta post={post} />
      <ReadingExperience title={post.title} />
      <PostActions title={post.title} description={post.description} slug={post.slug} />
      {series ? <SeriesNavigation {...series} currentSlug={post.slug} /> : null}
      <article id="post-content" className="post-content">
        <Post />
      </article>
      <PostNavigation {...adjacentPosts} />
      {localGraph.links.length > 0 ? (
        <section aria-labelledby="post-graph-title" className="mt-12">
          <div className="mb-3 flex items-center justify-between gap-4">
            <h2 id="post-graph-title" className="m-0 text-gray-800 dark:text-zinc-200 font-medium">연결된 글</h2>
            <Link href="/graph" className="text-sm text-gray-500 hover:text-blue-500 dark:text-zinc-400 dark:hover:text-zinc-200">전체 그래프 보기 →</Link>
          </div>
          <PostGraph graph={localGraph} currentSlug={post.slug} mode="local" />
          <RelatedPosts posts={relatedPosts} />
        </section>
      ) : null}
      <Comments />
    </>
  );
}

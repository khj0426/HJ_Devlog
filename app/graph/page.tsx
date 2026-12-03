import type { Metadata } from 'next';
import Link from 'next/link';

import PostGraph from '@/components/PostGraph';
import { buildGlobalGraph, loadGraphPosts } from '@/content/graph';

export const metadata: Metadata = {
  title: 'Post Graph',
  description: 'HJ Devlog의 글을 주제별 관계로 탐색합니다.',
  alternates: { canonical: '/graph' },
};

export default async function GraphPage() {
  const posts = await loadGraphPosts();
  const graph = buildGlobalGraph(posts);

  return (
    <div className="relative left-1/2 w-[calc(100vw-2rem)] -translate-x-1/2 md:w-[calc(100vw-4rem)]">
      <header className="mx-auto mb-4 max-w-[72rem]">
        <Link href="/" className="text-sm text-gray-500 transition-colors hover:text-blue-500 dark:text-zinc-400 dark:hover:text-zinc-200">← 글 목록</Link>
        <div className="mt-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="m-0 text-2xl font-medium">Post Graph</h1>
            <p className="mt-2 mb-0 text-sm text-gray-500 dark:text-zinc-400">같은 태그를 가진 글이 연결됩니다. 노드를 끌거나 확대하고, 글 제목을 선택해 이동할 수 있어요.</p>
          </div>
          <span className="text-xs text-gray-400">{graph.nodes.length} posts · {graph.links.length} relations</span>
        </div>
      </header>
      <div className="mx-auto max-w-[96rem]">
        <PostGraph graph={graph} />
      </div>
      <details className="mx-auto mt-5 max-w-[72rem] rounded-lg border border-gray-200 px-4 py-3 text-sm dark:border-zinc-800">
        <summary className="cursor-pointer text-gray-600 dark:text-zinc-300">텍스트로 전체 글 보기</summary>
        <ul className="mt-4 grid list-none gap-x-8 gap-y-2 p-0 md:grid-cols-2">
          {graph.nodes.map((node) => (
            <li key={node.slug}>
              <Link href={`/blog/${encodeURIComponent(node.slug)}`} className="text-gray-700 hover:text-blue-500 dark:text-zinc-300 dark:hover:text-zinc-100">{node.title}</Link>
              <span className="ml-2 text-xs text-gray-400">{node.tags.join(' · ')}</span>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}

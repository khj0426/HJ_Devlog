import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import {
  buildGlobalGraph,
  buildLocalGraph,
  rankRelatedPosts,
  type GraphPost,
} from './graph';

const post = (slug: string, tags: string[], date = '2026-01-01'): GraphPost => ({
  slug,
  title: slug,
  description: `${slug} description`,
  date,
  tags,
});

test('does not connect posts without shared tags', () => {
  const graph = buildGlobalGraph([post('react', ['React']), post('vue', ['Vue'])]);

  assert.equal(graph.links.length, 0);
  assert.deepEqual(graph.nodes.map(({ degree }) => degree), [0, 0]);
});

test('records shared tags and relationship weight', () => {
  const graph = buildGlobalGraph([
    post('query-a', ['React', 'React Query', '상태 관리']),
    post('query-b', ['React Query', '상태 관리', '캐싱']),
  ]);

  assert.deepEqual(graph.links, [
    {
      source: 'query-a',
      target: 'query-b',
      sharedTags: ['React Query', '상태 관리'],
      weight: 2,
    },
  ]);
});

test('ranks rarer shared tags above common tags when weights match', () => {
  const posts = [
    post('current', ['common', 'rare']),
    post('common-match', ['common']),
    post('rare-match', ['rare']),
    post('another-common', ['common']),
  ];

  assert.equal(rankRelatedPosts(posts, 'current', 1)[0]?.slug, 'rare-match');
});

test('uses date and then slug as deterministic tie breakers', () => {
  const posts = [
    post('current', ['React'], '2025-01-01'),
    post('older', ['React'], '2025-03-01'),
    post('z-newer', ['React'], '2026-03-01'),
    post('a-newer', ['React'], '2026-03-01'),
  ];

  assert.deepEqual(
    rankRelatedPosts(posts, 'current', 3).map(({ slug }) => slug),
    ['a-newer', 'z-newer', 'older'],
  );
});

test('builds a local star with at most the requested neighbors', () => {
  const posts = [post('current', ['React'])];
  for (let index = 0; index < 12; index += 1) {
    posts.push(post(`neighbor-${index.toString().padStart(2, '0')}`, ['React']));
  }

  const graph = buildLocalGraph(posts, 'current', 8);

  assert.equal(graph.nodes.length, 9);
  assert.equal(graph.links.length, 8);
  assert.ok(graph.links.every(({ source }) => source === 'current'));
});

test('normalizes tags and rejects invalid metadata', () => {
  const graph = buildGlobalGraph([
    post('a', [' React ', 'React', 'Next.js']),
    post('b', ['React']),
  ]);

  assert.deepEqual(graph.nodes[0]?.tags, ['React', 'Next.js']);
  assert.throws(() => buildGlobalGraph([post('empty', [' ', ''])]), /valid tag/i);
  assert.throws(
    () => buildGlobalGraph([post('same', ['React']), post('same', ['Vue'])]),
    /duplicate slug/i,
  );
});

test('registers every MDX post with two to four tags', () => {
  const postsDirectory = join(process.cwd(), 'content', 'posts');
  const files = readdirSync(postsDirectory).filter((file) => file.endsWith('.mdx')).sort();
  const registry = readFileSync(join(process.cwd(), 'content', 'posts.ts'), 'utf8');
  const registeredFiles = [...registry.matchAll(/\.\/posts\/(\d+\.mdx)/g)]
    .map((match) => match[1])
    .sort();

  assert.deepEqual(registeredFiles, files);
  for (const file of files) {
    const source = readFileSync(join(postsDirectory, file), 'utf8');
    const match = source.match(/^\s*tags:\s*(\[[^\n]+\]),?$/m);
    assert.ok(match?.[1], `${file} must export post.tags`);
    const tags = JSON.parse(match[1]) as unknown;
    assert.ok(Array.isArray(tags), `${file} tags must be an array`);
    assert.ok(tags.length >= 2 && tags.length <= 4, `${file} must have two to four tags`);
    assert.equal(new Set(tags).size, tags.length, `${file} tags must be unique`);
  }
});

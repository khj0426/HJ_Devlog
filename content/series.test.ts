import assert from 'node:assert/strict';
import test from 'node:test';

import type { PostMetadata } from './posts';
import { getSeriesNavigation } from './series';

const post = (slug: string, order?: number): PostMetadata => ({
  slug,
  title: slug,
  description: slug,
  date: '2026-01-01',
  tags: ['test'],
  series: order ? { name: '테스트 시리즈', order } : undefined,
});

test('returns a series in declared order with the current position', () => {
  const posts = [post('third', 3), post('standalone'), post('first', 1), post('second', 2)];
  const result = getSeriesNavigation(posts, 'second');

  assert.equal(result?.name, '테스트 시리즈');
  assert.equal(result?.position, 2);
  assert.deepEqual(result?.posts.map(({ slug }) => slug), ['first', 'second', 'third']);
});

test('omits navigation for a post outside a series', () => {
  assert.equal(getSeriesNavigation([post('standalone')], 'standalone'), undefined);
});

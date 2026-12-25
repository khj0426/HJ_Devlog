import assert from 'node:assert/strict';
import test from 'node:test';

import { createHeadingId, estimateReadingMinutes, getAdjacentPosts } from './reading';
import type { PostMetadata } from './posts';

const post = (slug: string, date: string): PostMetadata => ({
  slug,
  title: slug,
  description: slug,
  date,
  tags: ['test'],
});

test('estimates at least one minute and accounts for Korean text', () => {
  assert.equal(estimateReadingMinutes(''), 1);
  assert.equal(estimateReadingMinutes('한'.repeat(501)), 2);
});

test('creates stable, unique heading ids', () => {
  const usedIds = new Set<string>();
  assert.equal(createHeadingId('읽기 경험 개선!', usedIds), '읽기-경험-개선');
  assert.equal(createHeadingId('읽기 경험 개선!', usedIds), '읽기-경험-개선-2');
});

test('finds previous and next posts in deterministic date order', () => {
  const posts = [post('new', '2026-02-01'), post('same-b', '2026-01-01'), post('same-a', '2026-01-01')];
  assert.deepEqual(getAdjacentPosts(posts, 'same-b'), {
    previous: posts[2],
    next: posts[0],
  });
});

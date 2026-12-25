import assert from 'node:assert/strict';
import test from 'node:test';

import type { PostMetadata } from './posts';
import { escapeXml, generateRssFeed } from './rss';

test('escapes XML special characters', () => {
  assert.equal(escapeXml(`A & B <C> "D" 'E'`), 'A &amp; B &lt;C&gt; &quot;D&quot; &apos;E&apos;');
});

test('generates newest-first RSS items with encoded links and categories', () => {
  const posts: PostMetadata[] = [
    { slug: '이전 글', title: '이전 글', description: '설명', date: '2026-01-01', tags: ['일상'] },
    { slug: '새 글', title: '새 & 글', description: '설명', date: '2026-02-01', tags: ['React'] },
  ];
  const rss = generateRssFeed(posts, 'https://example.com');

  assert.ok(rss.indexOf('새 &amp; 글') < rss.indexOf('이전 글'));
  assert.match(rss, /https:\/\/example\.com\/blog\/%EC%83%88%20%EA%B8%80/);
  assert.match(rss, /<category>React<\/category>/);
});

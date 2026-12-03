import assert from 'node:assert/strict';
import test from 'node:test';

import {
  getPostAssetContentType,
  getPostAssetPath,
  isPostAssetFile,
  resolvePostImageSource,
} from './post-assets';

test('rewrites a pasted image beside an MDX post to the static asset route', () => {
  assert.equal(
    resolvePostImageSource('./orca-paste-example.png'),
    '/post-assets/orca-paste-example.png',
  );
  assert.equal(
    resolvePostImageSource('orca-paste-example.webp'),
    '/post-assets/orca-paste-example.webp',
  );
});

test('keeps public, remote, data, and nested image sources unchanged', () => {
  assert.equal(resolvePostImageSource('/images/postImg/example.png'), '/images/postImg/example.png');
  assert.equal(resolvePostImageSource('https://example.com/image.png'), 'https://example.com/image.png');
  assert.equal(resolvePostImageSource('data:image/png;base64,abc'), 'data:image/png;base64,abc');
  assert.equal(resolvePostImageSource('images/example.png'), 'images/example.png');
});

test('accepts image files and rejects path traversal or unsupported files', () => {
  assert.equal(isPostAssetFile('image.JPEG'), true);
  assert.equal(getPostAssetContentType('image.JPEG'), 'image/jpeg');
  assert.ok(getPostAssetPath('image.JPEG')?.endsWith('/content/posts/image.JPEG'));

  for (const fileName of ['../secret.png', 'nested/image.png', 'post.mdx', '']) {
    assert.equal(isPostAssetFile(fileName), false);
    assert.equal(getPostAssetPath(fileName), undefined);
  }
});

import { readdirSync } from 'node:fs';
import { extname, join } from 'node:path';

const POSTS_DIRECTORY = join(process.cwd(), 'content', 'posts');
const IMAGE_CONTENT_TYPES: Record<string, string> = {
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
};

export function isPostAssetFile(fileName: string) {
  return (
    fileName.length > 0 &&
    !fileName.includes('/') &&
    !fileName.includes('\\') &&
    Object.hasOwn(IMAGE_CONTENT_TYPES, extname(fileName).toLowerCase())
  );
}

export function listPostAssetFiles() {
  return readdirSync(POSTS_DIRECTORY, { withFileTypes: true })
    .filter((entry) => entry.isFile() && isPostAssetFile(entry.name))
    .map((entry) => entry.name)
    .sort();
}

export function getPostAssetPath(fileName: string) {
  if (!isPostAssetFile(fileName)) return undefined;
  return join(POSTS_DIRECTORY, fileName);
}

export function getPostAssetContentType(fileName: string) {
  return IMAGE_CONTENT_TYPES[extname(fileName).toLowerCase()];
}

export function resolvePostImageSource(source: string | undefined) {
  if (!source || source.startsWith('/') || /^(?:data:|https?:)/i.test(source)) return source;

  const fileName = source.replace(/^\.\//, '');
  if (!isPostAssetFile(fileName)) return source;

  return `/post-assets/${encodeURIComponent(fileName)}`;
}

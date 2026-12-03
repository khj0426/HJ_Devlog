import { readFile } from 'node:fs/promises';

import {
  getPostAssetContentType,
  getPostAssetPath,
  listPostAssetFiles,
} from '@/content/post-assets';

export const dynamic = 'force-static';
export const dynamicParams = false;

type RouteContext = { params: Promise<{ file: string }> };

export function generateStaticParams() {
  return listPostAssetFiles().map((file) => ({ file }));
}

export async function GET(_request: Request, { params }: RouteContext) {
  const { file } = await params;
  const filePath = getPostAssetPath(file);
  const contentType = getPostAssetContentType(file);
  if (!filePath || !contentType) return new Response(null, { status: 404 });

  try {
    const body = new Uint8Array(await readFile(filePath));
    return new Response(body, {
      headers: {
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Content-Type': contentType,
      },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}

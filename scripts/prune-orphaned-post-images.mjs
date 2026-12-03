import { spawnSync } from 'node:child_process';
import { extname } from 'node:path';

const POSTS_PATH = 'content/posts/';
const PASTED_IMAGE_PREFIX = `${POSTS_PATH}orca-paste-`;
const IMAGE_EXTENSIONS = new Set(['.avif', '.gif', '.jpeg', '.jpg', '.png', '.svg', '.webp']);

function git(args, options = {}) {
  const result = spawnSync('git', args, { encoding: 'utf8', ...options });
  if (result.status !== 0) {
    process.stderr.write(result.stderr);
    process.exit(result.status ?? 1);
  }
  return result.stdout;
}

function listStagedFiles(pathspec) {
  return git(['ls-files', '-z', '--cached', '--', pathspec])
    .split('\0')
    .filter(Boolean);
}

const mdxSources = listStagedFiles(`${POSTS_PATH}*.mdx`).map((file) =>
  git(['show', `:${file}`]),
);
const pastedImages = listStagedFiles(`${PASTED_IMAGE_PREFIX}*`).filter((file) =>
  IMAGE_EXTENSIONS.has(extname(file).toLowerCase()),
);

for (const image of pastedImages) {
  const fileName = image.slice(POSTS_PATH.length);
  const isReferenced = mdxSources.some((source) => source.includes(fileName));
  if (isReferenced) continue;

  console.log(`Removing unreferenced pasted image: ${image}`);
  git(['rm', '--quiet', '--', image], { stdio: 'inherit' });
}

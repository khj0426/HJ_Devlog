import type { PostMetadata } from './posts';

const KOREAN_CHARACTERS_PER_MINUTE = 500;
const WORDS_PER_MINUTE = 200;

export function estimateReadingMinutes(text: string) {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (!normalized) return 1;

  const koreanCharacters = normalized.match(/[가-힣]/g)?.length ?? 0;
  const words = normalized
    .replace(/[가-힣]/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;

  return Math.max(
    1,
    Math.ceil(koreanCharacters / KOREAN_CHARACTERS_PER_MINUTE + words / WORDS_PER_MINUTE),
  );
}

export function createHeadingId(text: string, usedIds: Set<string>) {
  const baseId =
    text
      .normalize('NFKC')
      .trim()
      .toLocaleLowerCase('ko')
      .replace(/[^\p{Letter}\p{Number}\s-]/gu, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-') || 'section';

  let id = baseId;
  let suffix = 2;
  while (usedIds.has(id)) {
    id = `${baseId}-${suffix}`;
    suffix += 1;
  }
  usedIds.add(id);
  return id;
}

export function getAdjacentPosts(posts: readonly PostMetadata[], currentSlug: string) {
  const sorted = [...posts].sort(
    (left, right) => left.date.localeCompare(right.date) || left.slug.localeCompare(right.slug, 'ko'),
  );
  const index = sorted.findIndex(({ slug }) => slug === currentSlug);
  if (index < 0) throw new Error(`Missing post for navigation: ${currentSlug}`);

  return {
    previous: sorted[index - 1],
    next: sorted[index + 1],
  };
}

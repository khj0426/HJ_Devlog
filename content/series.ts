import type { PostMetadata } from './posts';

export function getSeriesNavigation(posts: readonly PostMetadata[], currentSlug: string) {
  const current = posts.find(({ slug }) => slug === currentSlug);
  if (!current?.series) return undefined;

  const seriesPosts = posts
    .filter((post) => post.series?.name === current.series?.name)
    .sort(
      (left, right) =>
        (left.series?.order ?? 0) - (right.series?.order ?? 0) ||
        left.slug.localeCompare(right.slug, 'ko'),
    );
  const index = seriesPosts.findIndex(({ slug }) => slug === currentSlug);

  return {
    name: current.series.name,
    position: index + 1,
    posts: seriesPosts,
  };
}

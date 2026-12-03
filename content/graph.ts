import { postLoaders, type PostMetadata } from './posts';

export type GraphPost = PostMetadata;

export type GraphNode = GraphPost & {
  id: string;
  degree: number;
};

export type GraphLink = {
  source: string;
  target: string;
  sharedTags: string[];
  weight: number;
};

export type PostGraph = {
  nodes: GraphNode[];
  links: GraphLink[];
};

export type RelatedPost = GraphPost & {
  sharedTags: string[];
  weight: number;
};

type CandidateLink = GraphLink & { rarityScore: number };

const compareSlug = (left: string, right: string) => left.localeCompare(right, 'ko');

function normalizePosts(posts: readonly GraphPost[]): GraphPost[] {
  const seenSlugs = new Set<string>();

  return posts.map((post) => {
    const slug = post.slug?.trim();
    const title = post.title?.trim();
    const date = post.date?.trim();
    const tags = [...new Set((post.tags ?? []).map((tag) => tag.trim()).filter(Boolean))];

    if (!slug || !title || !date) {
      throw new Error('Every graph post requires a slug, title, and date.');
    }
    if (seenSlugs.has(slug)) {
      throw new Error(`Duplicate slug in graph metadata: ${slug}`);
    }
    if (tags.length === 0) {
      throw new Error(`Post "${slug}" requires at least one valid tag.`);
    }

    seenSlugs.add(slug);
    return { ...post, slug, title, date, tags };
  });
}

function getTagFrequencies(posts: readonly GraphPost[]) {
  const frequencies = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.tags) {
      frequencies.set(tag, (frequencies.get(tag) ?? 0) + 1);
    }
  }
  return frequencies;
}

function pairKey(left: string, right: string) {
  return compareSlug(left, right) <= 0 ? `${left}\u0000${right}` : `${right}\u0000${left}`;
}

function buildCandidates(posts: readonly GraphPost[]): CandidateLink[] {
  const frequencies = getTagFrequencies(posts);
  const candidates: CandidateLink[] = [];

  for (let leftIndex = 0; leftIndex < posts.length; leftIndex += 1) {
    const left = posts[leftIndex];
    if (!left) continue;

    for (let rightIndex = leftIndex + 1; rightIndex < posts.length; rightIndex += 1) {
      const right = posts[rightIndex];
      if (!right) continue;

      const rightTags = new Set(right.tags);
      const sharedTags = left.tags.filter((tag) => rightTags.has(tag));
      if (sharedTags.length === 0) continue;

      const [source, target] =
        compareSlug(left.slug, right.slug) <= 0
          ? [left.slug, right.slug]
          : [right.slug, left.slug];
      const rarityScore = sharedTags.reduce(
        (score, tag) => score + 1 / (frequencies.get(tag) ?? 1),
        0,
      );

      candidates.push({ source, target, sharedTags, weight: sharedTags.length, rarityScore });
    }
  }

  return candidates;
}

function rankCandidates(
  postsBySlug: ReadonlyMap<string, GraphPost>,
  candidates: readonly CandidateLink[],
  currentSlug: string,
) {
  return candidates
    .filter(({ source, target }) => source === currentSlug || target === currentSlug)
    .sort((left, right) => {
      if (right.weight !== left.weight) return right.weight - left.weight;
      if (right.rarityScore !== left.rarityScore) return right.rarityScore - left.rarityScore;

      const leftSlug = left.source === currentSlug ? left.target : left.source;
      const rightSlug = right.source === currentSlug ? right.target : right.source;
      const leftPost = postsBySlug.get(leftSlug);
      const rightPost = postsBySlug.get(rightSlug);
      const dateComparison = (rightPost?.date ?? '').localeCompare(leftPost?.date ?? '');
      if (dateComparison !== 0) return dateComparison;
      return compareSlug(leftSlug, rightSlug);
    });
}

export function rankRelatedPosts(
  inputPosts: readonly GraphPost[],
  currentSlug: string,
  limit = 8,
): RelatedPost[] {
  const posts = normalizePosts(inputPosts);
  const postsBySlug = new Map(posts.map((post) => [post.slug, post]));
  if (!postsBySlug.has(currentSlug)) {
    throw new Error(`Missing graph post: ${currentSlug}`);
  }

  const candidates = buildCandidates(posts);
  return rankCandidates(postsBySlug, candidates, currentSlug)
    .slice(0, Math.max(0, limit))
    .map((candidate) => {
      const slug = candidate.source === currentSlug ? candidate.target : candidate.source;
      const related = postsBySlug.get(slug);
      if (!related) throw new Error(`Graph link references a missing node: ${slug}`);
      return {
        ...related,
        sharedTags: candidate.sharedTags,
        weight: candidate.weight,
      };
    });
}

export function buildGlobalGraph(inputPosts: readonly GraphPost[], maxNeighbors = 8): PostGraph {
  const posts = normalizePosts(inputPosts);
  const postsBySlug = new Map(posts.map((post) => [post.slug, post]));
  const candidates = buildCandidates(posts);
  const candidateByKey = new Map(
    candidates.map((candidate) => [pairKey(candidate.source, candidate.target), candidate]),
  );
  const selectedKeys = new Set<string>();

  for (const post of posts) {
    for (const candidate of rankCandidates(postsBySlug, candidates, post.slug).slice(
      0,
      Math.max(0, maxNeighbors),
    )) {
      selectedKeys.add(pairKey(candidate.source, candidate.target));
    }
  }

  const links = [...selectedKeys]
    .map((key) => candidateByKey.get(key))
    .filter((candidate): candidate is CandidateLink => Boolean(candidate))
    .map(({ rarityScore: _rarityScore, ...link }) => link)
    .sort(
      (left, right) =>
        compareSlug(left.source, right.source) || compareSlug(left.target, right.target),
    );

  const degrees = new Map(posts.map(({ slug }) => [slug, 0]));
  for (const { source, target } of links) {
    degrees.set(source, (degrees.get(source) ?? 0) + 1);
    degrees.set(target, (degrees.get(target) ?? 0) + 1);
  }

  return {
    nodes: posts.map((post) => ({ ...post, id: post.slug, degree: degrees.get(post.slug) ?? 0 })),
    links,
  };
}

export function buildLocalGraph(
  inputPosts: readonly GraphPost[],
  currentSlug: string,
  maxNeighbors = 8,
): PostGraph {
  const posts = normalizePosts(inputPosts);
  const current = posts.find(({ slug }) => slug === currentSlug);
  if (!current) throw new Error(`Missing graph post: ${currentSlug}`);

  const related = rankRelatedPosts(posts, currentSlug, maxNeighbors);
  const links = related.map(({ slug, sharedTags, weight }) => ({
    source: currentSlug,
    target: slug,
    sharedTags,
    weight,
  }));

  return {
    nodes: [
      { ...current, id: current.slug, degree: links.length },
      ...related.map(({ sharedTags: _sharedTags, weight: _weight, ...post }) => ({
        ...post,
        id: post.slug,
        degree: 1,
      })),
    ],
    links,
  };
}

export async function loadGraphPosts(): Promise<GraphPost[]> {
  const entries = await Promise.all(
    Object.values(postLoaders).map(async (load) => {
      const { post } = await load();
      return post;
    }),
  );
  return normalizePosts(entries);
}

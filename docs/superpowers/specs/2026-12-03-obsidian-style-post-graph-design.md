# Obsidian-style Post Graph

## Summary

Add an interactive, full-width knowledge graph to HJ Devlog. Every published post is a graph node. Posts are related when they share one or more explicit tags. The graph follows the supplied Obsidian reference: restrained monochrome styling, force-directed placement, visible post titles, thin relationship lines, and direct navigation from a node to its post.

The feature has two views:

- `/graph` shows the global graph of all posts.
- Each post page shows a compact local graph containing the current post and its strongest related posts.

Tag metadata is authored explicitly in each MDX post. No AI classification or runtime content analysis is part of the production feature.

## Goals

- Make relationships among the existing posts discoverable without replacing the chronological home page.
- Preserve the site's static-generation model and small runtime dependency surface.
- Produce a graph visually close to the supplied Obsidian reference.
- Keep graph density readable as the post collection grows.
- Make every graph relationship deterministic and explainable from post tags.
- Support mouse, touch, keyboard, reduced-motion, light mode, and dark mode.

## Non-goals

- Full-text semantic similarity or embedding-based relationships.
- A tag-management admin interface.
- Editing graph relationships in the browser.
- Persisting dragged node positions.
- Replacing the home page post list.
- Rendering tag nodes in the graph.
- A 3D or canvas/WebGL graph.

## Post Metadata and Tagging

The existing exported `post` object remains the metadata source. It gains a required `tags` property:

```ts
export const post = {
  slug: 'react-query 모음집',
  title: 'react-query 모음집',
  description: '...',
  date: '2025-02-02',
  tags: ['React', 'React Query', '상태 관리'],
};
```

The migration assigns two to four tags to each of the 77 existing posts after reviewing its title and body. Tags use a small canonical vocabulary rather than spelling variants. Technology names retain their conventional casing, for example `React`, `Next.js`, `TypeScript`, and `Vue`. Reflective posts use `회고`; narrower themes such as `커리어` or `제품 개발` are added only when the body substantially covers them.

The graph builder trims tags, removes duplicates within a post, and rejects an empty tag list. A central TypeScript metadata type makes missing tags a build-time error for newly registered posts.

## Relationship Model

A node contains:

```ts
type GraphNode = {
  id: string;
  slug: string;
  title: string;
  date: string;
  tags: string[];
  degree: number;
};
```

A candidate relationship exists for each pair of posts sharing at least one tag:

```ts
type GraphLink = {
  source: string;
  target: string;
  sharedTags: string[];
  weight: number;
};
```

`weight` is the count of shared tags. It controls line opacity and link force. The graph does not expose tag nodes.

Connecting every candidate pair would create unreadable cliques around broad tags. To bound density, every node ranks its candidates by:

1. More shared tags.
2. Rarer shared tags across the whole collection.
3. More recent publication date.
4. Slug, as a deterministic final tie-breaker.

Each node nominates its eight strongest candidates. The global edge set is the deduplicated union of those nominations. Eight is therefore a soft per-node cap: a node can receive additional nominated edges from other posts. This preserves meaningful inbound relationships without allowing generic tags to produce a complete graph.

The local graph uses the current post plus up to eight candidates from its own ranking. It is not affected by whether those candidates survived global pruning.

## Data Flow

`content/graph.ts` owns metadata collection and pure graph construction:

```text
postLoaders
    -> load exported post metadata at build/render time
    -> validate and normalize tags
    -> create candidate post pairs
    -> rank and prune global links
    -> return serializable nodes and links
```

The server page passes serializable graph data to a client component. Only layout simulation and interaction run in the browser. There is no API route and no runtime database.

The graph algorithms are pure functions so relationship rules can be tested independently from rendering.

## Global Graph Page

`app/graph/page.tsx` renders a dedicated graph route. The graph visually breaks out of the site's `60ch` reading column and uses the available viewport width without restructuring the other routes.

The page includes:

- A compact back link and title.
- A short instruction explaining drag, zoom, and click behavior.
- The interactive graph, sized to the viewport below the header.
- Small zoom-in, zoom-out, and reset controls.
- A text fallback listing posts and their strongest related posts.

The home page adds a single `Graph` navigation link near the existing Resume link. The chronological post list remains unchanged.

## Graph Rendering

`components/PostGraph.tsx` is a client component. It uses `d3-force` only for layout primitives and renders the result as SVG. It combines link, charge, centering, and collision forces.

Visual rules follow the supplied reference:

- Posts render as neutral gray circles.
- Node radius increases modestly with graph degree.
- Links use thin gray strokes.
- Link opacity and width increase with relationship weight.
- Post titles sit adjacent to nodes on desktop.
- Hovering or focusing a node dims unrelated nodes and links.
- The selected node and its neighbors use the existing blue accent.
- Clicking a node navigates to `/blog/<encoded slug>`.
- Dragging pins a node during the interaction and releases it afterward.
- Wheel/pinch and controls adjust the SVG view transform.
- Reset restores the initial view and reheats the simulation only when motion is allowed.

On narrow screens, labels are hidden by default to prevent overlap. Tapping or keyboard-focusing a node reveals its label and neighbors. A selected mobile node exposes an explicit `글 읽기` action so dragging or inspecting does not accidentally navigate.

The component observes its container with `ResizeObserver` and updates centering and the SVG viewport when its size changes. It stops the simulation during cleanup.

## Local Graph

The post detail route loads the current post's local graph and renders it between the article and comments.

- The current post starts near the center and is visually larger.
- Up to eight related posts surround it.
- Only relationships between the current post and those related posts are shown; neighbor-to-neighbor links are omitted for clarity.
- The section includes a `전체 그래프 보기` link.
- If the post has no related posts, the graph is omitted rather than showing an empty panel.

The local graph uses the same component in a constrained mode, with a fixed responsive height and simpler controls.

## Accessibility and Motion

Every node is an SVG link or keyboard-operable element with an accessible name containing the post title and shared tags. Focus produces the same neighborhood highlight as hover. Zoom controls are real buttons with Korean labels.

The graph is an enhancement, not the sole navigation mechanism. The global page provides a textual relationship list, and the post page provides standard related-post links.

When `prefers-reduced-motion: reduce` is active, the force simulation computes a stable layout without displaying continuous settling animation. Dragging remains optional; navigation and the textual list remain fully usable.

## Error Handling

Graph construction fails early with a descriptive error when:

- A registered post lacks metadata.
- A post has no valid tags.
- Duplicate slugs exist.
- A generated link references a missing node.

A graph with valid nodes but no relationships still renders the nodes and displays an explanatory empty-state message. Rendering errors do not affect individual post content because graph data is derived at build/render time and has no external dependency.

## Files and Responsibilities

- `content/posts.ts`: retain loaders; export shared post metadata types.
- `content/posts/*.mdx`: add two to four canonical tags to every post.
- `content/graph.ts`: collect metadata and build deterministic global/local graphs.
- `components/PostGraph.tsx`: SVG simulation, interactions, responsive behavior, and accessible node controls.
- `components/RelatedPosts.tsx`: textual fallback and related-post navigation.
- `app/graph/page.tsx`: global graph route and page-level copy.
- `app/blog/[slug]/page.tsx`: load and place the local graph.
- `app/page.mdx`: add the global Graph link.
- `app/globals.css`: graph breakout, responsive sizing, focus, theme, and reduced-motion styles that are awkward to express inline.
- `package.json`: add `d3-force` and its TypeScript definitions.

## Testing and Verification

Pure graph tests cover:

- No relationship for posts without shared tags.
- Correct weight and shared-tag payload.
- Candidate ranking by weight, rarity, date, and slug.
- Deterministic pruning and edge deduplication.
- Local graph maximum and current-node behavior.
- Duplicate, empty, and whitespace-only tags.

Project verification includes:

- `pnpm typecheck`.
- `pnpm build`.
- Confirming all 77 posts have two to four tags.
- Confirming every node points to an existing static post route.
- Desktop inspection of global hover, focus, drag, zoom, reset, and navigation.
- Mobile inspection of selection, label visibility, explicit navigation, and pinch/zoom behavior.
- Light and dark theme inspection.
- Reduced-motion inspection.
- Keyboard-only navigation and visible focus inspection.
- Local-graph inspection for a highly connected post, a lightly connected post, and an unconnected-post empty state if one exists.

## Delivery Sequence

1. Add the metadata type and tag all existing posts.
2. Implement and test pure graph construction.
3. Build the reusable SVG graph component.
4. Add the global `/graph` route and home navigation.
5. Add the local graph and textual related-post fallback to post pages.
6. Run type, build, interaction, responsive, theme, motion, and accessibility verification.


'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  forceCenter,
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  type Simulation,
  type SimulationLinkDatum,
  type SimulationNodeDatum,
} from 'd3-force';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent,
} from 'react';

import type { GraphLink, GraphNode, PostGraph } from '@/content/graph';

type SimNode = GraphNode & SimulationNodeDatum;
type SimLink = Omit<GraphLink, 'source' | 'target'> &
  SimulationLinkDatum<SimNode> & { source: string | SimNode; target: string | SimNode };

type Layout = { nodes: SimNode[]; links: SimLink[] };
type View = { x: number; y: number; scale: number };

type PostGraphProps = {
  graph: PostGraph;
  currentSlug?: string;
  mode?: 'global' | 'local';
};

const clamp = (value: number, minimum: number, maximum: number) =>
  Math.min(maximum, Math.max(minimum, value));

const endpoint = (value: string | number | SimNode) =>
  typeof value === 'object' ? value : undefined;

export default function PostGraph({ graph, currentSlug, mode = 'global' }: PostGraphProps) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const simulationRef = useRef<Simulation<SimNode, SimLink> | null>(null);
  const nodesRef = useRef<SimNode[]>([]);
  const dragRef = useRef<{
    id: string;
    pointerId: number;
    startX: number;
    startY: number;
    moved: boolean;
  } | null>(null);
  const panRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);
  const [size, setSize] = useState({ width: 800, height: mode === 'global' ? 680 : 360 });
  const [layout, setLayout] = useState<Layout>({ nodes: [], links: [] });
  const [view, setView] = useState<View>({ x: 0, y: 0, scale: 1 });
  const [hovered, setHovered] = useState<string>();
  const [selected, setSelected] = useState<string | undefined>(currentSlug);

  const activeSlug = hovered ?? selected ?? currentSlug;
  const neighborIds = useMemo(() => {
    const neighbors = new Set<string>();
    if (!activeSlug) return neighbors;
    neighbors.add(activeSlug);
    for (const link of graph.links) {
      if (link.source === activeSlug) neighbors.add(link.target);
      if (link.target === activeSlug) neighbors.add(link.source);
    }
    return neighbors;
  }, [activeSlug, graph.links]);

  const selectedNode = graph.nodes.find(({ slug }) => slug === selected);
  const isNarrow = size.width < 640;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const width = Math.max(320, entry.contentRect.width);
      const height = mode === 'global' ? clamp(window.innerHeight - 180, 520, 820) : 360;
      setSize({ width, height });
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [mode]);

  useEffect(() => {
    const nodes: SimNode[] = graph.nodes.map((node) => ({ ...node }));
    const links: SimLink[] = graph.links.map((link) => ({ ...link }));
    nodesRef.current = nodes;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const simulation = forceSimulation<SimNode>(nodes)
      .force(
        'link',
        forceLink<SimNode, SimLink>(links)
          .id((node) => node.id)
          .distance((link) => (mode === 'local' ? 115 : 70 + 28 / Math.max(1, link.weight)))
          .strength((link) => Math.min(0.9, 0.25 + link.weight * 0.18)),
      )
      .force('charge', forceManyBody<SimNode>().strength(mode === 'local' ? -360 : -150))
      .force('center', forceCenter(size.width / 2, size.height / 2))
      .force('collision', forceCollide<SimNode>().radius((node) => 12 + Math.min(10, node.degree)));

    simulationRef.current = simulation;
    let animationFrame = 0;
    const publish = () => {
      cancelAnimationFrame(animationFrame);
      animationFrame = requestAnimationFrame(() => setLayout({ nodes: [...nodes], links: [...links] }));
    };

    if (reduceMotion) {
      simulation.stop();
      simulation.tick(300);
      publish();
    } else {
      simulation.on('tick', publish);
    }

    return () => {
      cancelAnimationFrame(animationFrame);
      simulation.stop();
      simulationRef.current = null;
    };
  }, [graph, mode, size.height, size.width]);

  const graphPoint = (clientX: number, clientY: number) => {
    const bounds = svgRef.current?.getBoundingClientRect();
    if (!bounds) return { x: 0, y: 0 };
    return {
      x: (clientX - bounds.left - view.x) / view.scale,
      y: (clientY - bounds.top - view.y) / view.scale,
    };
  };

  const handleNodePointerDown = (event: ReactPointerEvent<SVGGElement>, node: SimNode) => {
    event.stopPropagation();
    dragRef.current = {
      id: node.id,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
    };
    const point = graphPoint(event.clientX, event.clientY);
    node.fx = point.x;
    node.fy = point.y;
    svgRef.current?.setPointerCapture(event.pointerId);
    simulationRef.current?.alphaTarget(0.25).restart();
  };

  const handlePointerDown = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (event.target !== event.currentTarget) return;
    panRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: view.x,
      originY: view.y,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: ReactPointerEvent<SVGSVGElement>) => {
    const drag = dragRef.current;
    if (drag?.pointerId === event.pointerId) {
      const node = nodesRef.current.find(({ id }) => id === drag.id);
      if (!node) return;
      const point = graphPoint(event.clientX, event.clientY);
      node.fx = point.x;
      node.fy = point.y;
      if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 4) {
        drag.moved = true;
      }
      return;
    }

    const pan = panRef.current;
    if (pan?.pointerId === event.pointerId) {
      setView((current) => ({
        ...current,
        x: pan.originX + event.clientX - pan.startX,
        y: pan.originY + event.clientY - pan.startY,
      }));
    }
  };

  const finishPointer = (event: ReactPointerEvent<SVGSVGElement>) => {
    const drag = dragRef.current;
    if (drag?.pointerId === event.pointerId) {
      const node = nodesRef.current.find(({ id }) => id === drag.id);
      if (node) {
        node.fx = null;
        node.fy = null;
      }
      simulationRef.current?.alphaTarget(0);
      setSelected(drag.id);
      if (!drag.moved && !isNarrow) {
        router.push(`/blog/${encodeURIComponent(drag.id)}`);
      }
      dragRef.current = null;
    }
    if (panRef.current?.pointerId === event.pointerId) panRef.current = null;
    if (svgRef.current?.hasPointerCapture(event.pointerId)) {
      svgRef.current.releasePointerCapture(event.pointerId);
    }
  };

  const zoomAt = (nextScale: number, originX = size.width / 2, originY = size.height / 2) => {
    setView((current) => {
      const scale = clamp(nextScale, 0.45, 2.5);
      const worldX = (originX - current.x) / current.scale;
      const worldY = (originY - current.y) / current.scale;
      return { x: originX - worldX * scale, y: originY - worldY * scale, scale };
    });
  };

  const handleWheel = (event: WheelEvent<SVGSVGElement>) => {
    event.preventDefault();
    const bounds = event.currentTarget.getBoundingClientRect();
    const factor = event.deltaY > 0 ? 0.9 : 1.1;
    zoomAt(view.scale * factor, event.clientX - bounds.left, event.clientY - bounds.top);
  };

  const reset = () => {
    setView({ x: 0, y: 0, scale: 1 });
    setSelected(currentSlug);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      simulationRef.current?.alpha(0.5).restart();
    }
  };

  return (
    <div ref={containerRef} className="relative w-full overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="absolute right-3 top-3 z-10 flex gap-1" aria-label="그래프 확대 및 축소">
        <button type="button" onClick={() => zoomAt(view.scale * 1.2)} aria-label="확대" className="h-8 w-8 rounded-md border border-gray-200 bg-white/90 text-gray-600 hover:text-blue-500 dark:border-zinc-700 dark:bg-zinc-900/90 dark:text-zinc-300">+</button>
        <button type="button" onClick={() => zoomAt(view.scale / 1.2)} aria-label="축소" className="h-8 w-8 rounded-md border border-gray-200 bg-white/90 text-gray-600 hover:text-blue-500 dark:border-zinc-700 dark:bg-zinc-900/90 dark:text-zinc-300">−</button>
        <button type="button" onClick={reset} aria-label="그래프 위치 초기화" className="h-8 rounded-md border border-gray-200 bg-white/90 px-2 text-xs text-gray-600 hover:text-blue-500 dark:border-zinc-700 dark:bg-zinc-900/90 dark:text-zinc-300">초기화</button>
      </div>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${size.width} ${size.height}`}
        width={size.width}
        height={size.height}
        className="block w-full touch-none cursor-grab active:cursor-grabbing"
        role="img"
        aria-label={`블로그 글 ${graph.nodes.length}개의 관계 그래프`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishPointer}
        onPointerCancel={finishPointer}
        onWheel={handleWheel}
      >
        <g transform={`translate(${view.x} ${view.y}) scale(${view.scale})`}>
          <g aria-hidden="true">
            {layout.links.map((link) => {
              const source = endpoint(link.source);
              const target = endpoint(link.target);
              if (!source || !target) return null;
              const highlighted = !activeSlug || (neighborIds.has(source.id) && neighborIds.has(target.id));
              return (
                <line
                  key={`${source.id}:${target.id}`}
                  x1={source.x}
                  y1={source.y}
                  x2={target.x}
                  y2={target.y}
                  className={highlighted ? 'stroke-gray-300 dark:stroke-zinc-600' : 'stroke-gray-200/40 dark:stroke-zinc-800/50'}
                  strokeWidth={(0.65 + link.weight * 0.35) / view.scale}
                />
              );
            })}
          </g>
          <g>
            {layout.nodes.map((node) => {
              const isActive = activeSlug === node.id;
              const isNeighbor = !activeSlug || neighborIds.has(node.id);
              const radius = (node.id === currentSlug ? 8 : 5.5) + Math.min(5, node.degree * 0.25);
              const showLabel = !isNarrow || isActive || node.id === currentSlug;
              return (
                <g
                  key={node.id}
                  role="link"
                  tabIndex={0}
                  aria-label={`${node.title}. 태그: ${node.tags.join(', ')}`}
                  transform={`translate(${node.x ?? 0} ${node.y ?? 0})`}
                  className="cursor-pointer outline-none"
                  onPointerDown={(event) => handleNodePointerDown(event, node)}
                  onMouseEnter={() => setHovered(node.id)}
                  onMouseLeave={() => setHovered(undefined)}
                  onFocus={() => setHovered(node.id)}
                  onBlur={() => setHovered(undefined)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      router.push(`/blog/${encodeURIComponent(node.id)}`);
                    }
                  }}
                >
                  <circle
                    r={radius}
                    className={isActive ? 'fill-blue-500' : isNeighbor ? 'fill-gray-600 dark:fill-zinc-400' : 'fill-gray-300 dark:fill-zinc-700'}
                  />
                  {showLabel ? (
                    <text
                      x={radius + 5}
                      y={4}
                      className={isNeighbor ? 'fill-gray-700 dark:fill-zinc-300' : 'fill-gray-300 dark:fill-zinc-700'}
                      fontSize={mode === 'global' ? 11 : 10}
                      style={{ paintOrder: 'stroke', stroke: 'var(--graph-label-halo)', strokeWidth: 3, strokeLinejoin: 'round' }}
                    >
                      {node.title}
                    </text>
                  ) : null}
                </g>
              );
            })}
          </g>
        </g>
      </svg>
      {isNarrow && selectedNode ? (
        <div className="absolute inset-x-3 bottom-3 rounded-lg border border-gray-200 bg-white/95 p-3 text-sm shadow-sm dark:border-zinc-700 dark:bg-zinc-900/95">
          <p className="m-0 font-medium text-gray-800 dark:text-zinc-100">{selectedNode.title}</p>
          <p className="mt-1 mb-2 text-xs text-gray-500 dark:text-zinc-400">{selectedNode.tags.join(' · ')}</p>
          <Link href={`/blog/${encodeURIComponent(selectedNode.slug)}`} className="text-blue-500 hover:text-blue-700">글 읽기 →</Link>
        </div>
      ) : null}
    </div>
  );
}

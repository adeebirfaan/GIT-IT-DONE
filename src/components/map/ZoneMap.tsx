"use client";

import { useSyncExternalStore } from "react";
import { EdgeId, GitEvent, RepoState, Zone, getCommit } from "@/lib/gitEngine";

interface NodeDef {
  id: Zone;
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
}

const NODES: NodeDef[] = [
  { id: "remote", x: 370, y: 50, w: 190, h: 70, title: "GitHub (remote)" },
  { id: "working", x: 100, y: 184, w: 184, h: 70, title: "Working dir" },
  { id: "staging", x: 370, y: 184, w: 176, h: 70, title: "Staging area" },
  { id: "local", x: 640, y: 184, w: 176, h: 70, title: "Local repo" },
  { id: "stash", x: 100, y: 304, w: 150, h: 42, title: "Stash" },
];

interface EdgeDef {
  id: EdgeId;
  from: Zone;
  to: Zone;
  label: string;
  bend: number;
}

const EDGES: EdgeDef[] = [
  { id: "add", from: "working", to: "staging", label: "add", bend: -30 },
  { id: "unstage", from: "staging", to: "working", label: "unstage", bend: -34 },
  { id: "commit", from: "staging", to: "local", label: "commit", bend: -24 },
  { id: "checkout", from: "local", to: "working", label: "checkout / switch / restore", bend: -128 },
  { id: "push", from: "local", to: "remote", label: "push", bend: 76 },
  { id: "fetch", from: "remote", to: "local", label: "fetch", bend: -6 },
  { id: "pull", from: "remote", to: "working", label: "pull / clone", bend: -18 },
  { id: "stash", from: "working", to: "stash", label: "stash", bend: 50 },
  { id: "stashPop", from: "stash", to: "working", label: "pop", bend: 50 },
];

const nodeById = Object.fromEntries(NODES.map((n) => [n.id, n])) as Record<Zone, NodeDef>;

/** Point where the ray from the node centre towards (px,py) leaves the rect. */
function borderPoint(n: NodeDef, px: number, py: number, pad = 4) {
  const dx = px - n.x;
  const dy = py - n.y;
  const hw = n.w / 2 + pad;
  const hh = n.h / 2 + pad;
  const t = Math.min(dx === 0 ? Infinity : hw / Math.abs(dx), dy === 0 ? Infinity : hh / Math.abs(dy));
  return { x: n.x + dx * t, y: n.y + dy * t };
}

function edgeGeometry(e: EdgeDef) {
  const a = nodeById[e.from];
  const b = nodeById[e.to];
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const cx = mx + (-dy / len) * e.bend;
  const cy = my + (dx / len) * e.bend;
  const p0 = borderPoint(a, cx, cy);
  const p2 = borderPoint(b, cx, cy);
  return {
    d: `M ${p0.x} ${p0.y} Q ${cx} ${cy} ${p2.x} ${p2.y}`,
    lx: 0.25 * p0.x + 0.5 * cx + 0.25 * p2.x,
    ly: 0.25 * p0.y + 0.5 * cy + 0.25 * p2.y,
  };
}

function plural(n: number, word: string) {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

function reachable(repo: RepoState, id: string | null | undefined) {
  const seen = new Set<string>();
  const stack = id ? [id] : [];
  while (stack.length) {
    const c = getCommit(repo, stack.pop());
    if (!c || seen.has(c.id)) continue;
    seen.add(c.id);
    stack.push(...c.parents);
  }
  return seen.size;
}

function nodeContent(repo: RepoState, id: Zone): { value: string; sub: string; disabled: boolean } {
  switch (id) {
    case "working":
      return {
        value: repo.working.length ? plural(repo.working.length, "change") : "clean",
        sub: repo.working.slice(0, 2).join(", ") + (repo.working.length > 2 ? "…" : "") || "nothing to add",
        disabled: false,
      };
    case "staging":
      return {
        value: repo.staged.length ? `${repo.staged.length} staged` : "empty",
        sub: repo.staged.slice(0, 2).join(", ") + (repo.staged.length > 2 ? "…" : "") || "ready for git add",
        disabled: !repo.initialized,
      };
    case "local": {
      if (!repo.initialized) return { value: "no repo", sub: "run git init", disabled: true };
      const n = reachable(repo, repo.branches[repo.head]);
      return { value: plural(n, "commit"), sub: `HEAD → ${repo.head}`, disabled: false };
    }
    case "remote": {
      if (!repo.remote.connected) return { value: "not connected", sub: "git remote add origin", disabled: true };
      const n = reachable(repo, repo.remote.branches[repo.head]);
      return { value: plural(n, "commit"), sub: `origin/${repo.head}`, disabled: false };
    }
    case "stash":
      return { value: repo.stash.length ? `${repo.stash.length} saved` : "empty", sub: "", disabled: !repo.initialized };
  }
}

interface ZoneMapProps {
  repo: RepoState;
  event?: GitEvent | null;
  /** Edge the learner should take next (missions). */
  nextEdge?: EdgeId | null;
  nextFocus?: Zone | null;
  eventKey?: string | number;
  className?: string;
}

const MOTION_QUERY = "(prefers-reduced-motion: reduce)";
function subscribeMotion(cb: () => void) {
  const mq = window.matchMedia(MOTION_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
function useReducedMotion() {
  return useSyncExternalStore(subscribeMotion, () => window.matchMedia(MOTION_QUERY).matches, () => true);
}

export default function ZoneMap({ repo, event, nextEdge, nextFocus, eventKey, className }: ZoneMapProps) {
  const reduced = useReducedMotion();
  const activeEdge = event?.edge ? EDGES.find((e) => e.id === event.edge) : undefined;
  const activeZones = new Set<Zone>();
  if (event?.focus) activeZones.add(event.focus);
  if (activeEdge) activeZones.add(activeEdge.to);

  return (
    <>
    <svg viewBox="0 0 740 336" className={`${className ?? ""} hidden sm:block`} role="img" aria-label="Git zone map: where your changes live and which command moves them">
      <title>Git zone map</title>
      <defs>
        {(
          [
            ["idle", "var(--color-muted)"],
            ["active", "var(--color-accent)"],
            ["next", "var(--color-ink)"],
          ] as const
        ).map(([k, c]) => (
          <marker key={k} id={`arrow-${k}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 1 1 L 9 5 L 1 9" fill="none" stroke={c} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </marker>
        ))}
      </defs>

      {EDGES.map((e) => {
        const g = edgeGeometry(e);
        const isActive = activeEdge?.id === e.id;
        const isNext = !isActive && nextEdge === e.id;
        const state = isActive ? "active" : isNext ? "next" : "idle";
        const stroke = isActive ? "var(--color-accent)" : isNext ? "var(--color-ink)" : "var(--color-muted)";
        const labelW = e.label.length * 7.9 + 18;
        return (
          <g key={e.id}>
            <path
              key={isActive ? `${eventKey}-path` : undefined}
              d={g.d}
              fill="none"
              stroke={stroke}
              strokeWidth={isActive ? 2 : isNext ? 1.6 : 1}
              strokeOpacity={isActive || isNext ? 1 : 0.6}
              className={isActive ? "map-flow" : isNext ? "map-next" : undefined}
              markerEnd={`url(#arrow-${state})`}
            />
            {isActive && !reduced && (
              <circle key={`${eventKey}-${e.id}`} r="4" fill="var(--color-accent)" opacity="0">
                <animateMotion dur="1.1s" repeatCount="2" path={g.d} fill="freeze" />
                <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.85;1" dur="1.1s" repeatCount="2" />
              </circle>
            )}
            <g transform={`translate(${g.lx} ${g.ly})`}>
              <rect
                x={-labelW / 2}
                y={-12}
                width={labelW}
                height={24}
                rx={6}
                fill={isActive ? "var(--color-accent)" : "var(--color-paper)"}
                stroke={isActive ? "var(--color-accent)" : isNext ? "var(--color-ink)" : "var(--color-rule-2)"}
                strokeDasharray={isNext ? "3 3" : undefined}
              />
              <text
                textAnchor="middle"
                dy="4.5"
                fontFamily="var(--font-code)"
                fontSize="13"
                fill={isActive ? "var(--color-accent-ink)" : "var(--color-ink-2)"}
              >
                {e.label}
              </text>
            </g>
          </g>
        );
      })}

      {NODES.map((n) => {
        const c = nodeContent(repo, n.id);
        const active = activeZones.has(n.id);
        const next = !active && nextFocus === n.id;
        const small = n.id === "stash";
        return (
          <g key={n.id} data-zone={n.id} transform={`translate(${n.x - n.w / 2} ${n.y - n.h / 2})`} opacity={c.disabled && !active ? 0.55 : 1}>
            <rect
              width={n.w}
              height={n.h}
              rx={10}
              fill={active ? "var(--color-paper-3)" : "var(--color-paper-2)"}
              stroke={active ? "var(--color-accent)" : next ? "var(--color-ink-2)" : "var(--color-rule-2)"}
              strokeWidth={active ? 1.5 : 1}
              strokeDasharray={c.disabled || next ? "4 3" : undefined}
            />
            {small ? (
              <>
                <text x={14} y={26} fontFamily="var(--font-body)" fontSize="13" fill="var(--color-muted)">
                  {n.title}
                </text>
                <text x={n.w - 14} y={26} textAnchor="end" fontFamily="var(--font-body)" fontSize="13.5" fill="var(--color-ink)">
                  {c.value}
                </text>
              </>
            ) : (
              <>
                <text x={14} y={22} fontFamily="var(--font-body)" fontSize="13" fill={active ? "var(--color-accent)" : "var(--color-muted)"}>
                  {n.title}
                </text>
                <text x={14} y={42} fontFamily="var(--font-body)" fontSize="16" fontWeight="500" fill="var(--color-ink)">
                  {c.value}
                </text>
                <text x={14} y={59} fontFamily="var(--font-code)" fontSize="12.5" fill="var(--color-muted)">
                  {c.sub.length > 20 ? c.sub.slice(0, 19) + "…" : c.sub}
                </text>
              </>
            )}
          </g>
        );
      })}
    </svg>
    <ZoneList repo={repo} activeEdge={activeEdge} activeZones={activeZones} nextEdge={nextEdge ?? null} className="sm:hidden" />
    </>
  );
}

const ZONE_ORDER: Zone[] = ["working", "staging", "local", "remote", "stash"];

/** Phone layout of the same map: the zones as readable cells and the move as a sentence. */
function ZoneList({
  repo,
  activeEdge,
  activeZones,
  nextEdge,
  className,
}: {
  repo: RepoState;
  activeEdge?: EdgeDef;
  activeZones: Set<Zone>;
  nextEdge: EdgeId | null;
  className?: string;
}) {
  const next = nextEdge ? EDGES.find((e) => e.id === nextEdge) : undefined;
  const name = (z: Zone) => nodeById[z].title;
  return (
    <div className={className}>
      <ul className="grid grid-cols-2 gap-2">
        {ZONE_ORDER.map((z) => {
          const c = nodeContent(repo, z);
          const active = activeZones.has(z);
          return (
            <li
              key={z}
              className={`rounded-input border px-3 py-2.5 ${z === "stash" ? "col-span-2" : ""} ${
                active ? "border-accent bg-paper-3" : c.disabled ? "border-dashed border-rule-2 opacity-60" : "border-rule-2"
              }`}
            >
              <span className={`block text-xs ${active ? "text-accent" : "text-muted"}`}>{name(z)}</span>
              <span className="block text-[15px] font-medium text-ink">{c.value}</span>
              {c.sub && <span className="block font-code text-xs text-muted truncate">{c.sub}</span>}
            </li>
          );
        })}
      </ul>
      {(activeEdge || next) && (
        <p className="mt-3 text-sm text-ink-2">
          {activeEdge ? (
            <>
              <code className="text-accent">{activeEdge.label}</code> moved changes from {name(activeEdge.from)} to {name(activeEdge.to)}.
            </>
          ) : next ? (
            <>
              Next, <code className="text-ink">{next.label}</code> moves changes from {name(next.from)} to {name(next.to)}.
            </>
          ) : null}
        </p>
      )}
    </div>
  );
}

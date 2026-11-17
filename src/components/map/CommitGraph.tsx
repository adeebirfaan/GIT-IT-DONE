"use client";

import { useEffect, useMemo, useRef } from "react";
import { RepoState, getCommit } from "@/lib/gitEngine";

const X0 = 32;
const DX = 84;
const Y0 = 52;
const DY = 60;

interface CommitGraphProps {
  repo: RepoState;
  highlight?: string | null;
  className?: string;
}

/** Horizontal commit graph: one lane per branch, refs as tags above their commit. */
export default function CommitGraph({ repo, highlight, className = "" }: CommitGraphProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const layout = useMemo(() => {
    const lanes = repo.branchOrder;
    const laneOf = (name: string) => Math.max(0, lanes.indexOf(name));
    const pos = new Map<string, { x: number; y: number }>();
    repo.commits.forEach((c, i) => pos.set(c.id, { x: X0 + i * DX, y: Y0 + laneOf(c.lane) * DY }));

    // Commits nothing points at any more (after a reset) are drawn faint.
    const live = new Set<string>();
    const stack = [...Object.values(repo.branches), ...Object.values(repo.remote.branches)].filter(Boolean) as string[];
    while (stack.length) {
      const id = stack.pop()!;
      if (live.has(id)) continue;
      live.add(id);
      getCommit(repo, id)?.parents.forEach((p) => stack.push(p));
    }

    const refs = new Map<string, { label: string; kind: "head" | "local" | "remote" }[]>();
    const push = (id: string | null | undefined, r: { label: string; kind: "head" | "local" | "remote" }) => {
      if (!id) return;
      refs.set(id, [...(refs.get(id) ?? []), r]);
    };
    Object.entries(repo.branches).forEach(([b, id]) => push(id, { label: b, kind: b === repo.head ? "head" : "local" }));
    Object.entries(repo.remote.branches).forEach(([b, id]) => push(id, { label: `origin/${b}`, kind: "remote" }));

    const usedLanes = new Set(repo.commits.map((c) => laneOf(c.lane)));
    const laneCount = Math.max(1, ...Array.from(usedLanes).map((l) => l + 1));
    const width = Math.max(320, X0 * 2 + Math.max(0, repo.commits.length - 1) * DX + 120);
    const height = Y0 + (laneCount - 1) * DY + 34;
    return { pos, live, refs, width, height, lanes, laneCount };
  }, [repo]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [repo.commits.length]);

  if (!repo.initialized) {
    return <p className={`text-sm text-muted ${className}`}>No repository yet. Run <code className="text-ink-2">git init</code> or <code className="text-ink-2">git clone</code> to start the graph.</p>;
  }
  if (!repo.commits.length) {
    return <p className={`text-sm text-muted ${className}`}>No commits yet. Stage a file and commit it to draw the first point.</p>;
  }

  const focus = getCommit(repo, highlight ?? repo.branches[repo.head]);

  return (
    <div className={className}>
      <div ref={scrollRef} className="overflow-x-auto no-scrollbar">
        <svg width={layout.width} height={layout.height} role="img" aria-label={`Commit graph with ${repo.commits.length} commits`} className="block">
          {/* lane names */}
          {layout.lanes.slice(0, layout.laneCount).map((name, i) => (
            <line key={name} x1={0} x2={layout.width} y1={Y0 + i * DY} y2={Y0 + i * DY} stroke="var(--color-rule)" strokeDasharray="2 6" />
          ))}

          {/* parent links */}
          {repo.commits.map((c) =>
            c.parents.map((p) => {
              const a = layout.pos.get(p);
              const b = layout.pos.get(c.id);
              if (!a || !b) return null;
              const d = a.y === b.y ? `M ${a.x} ${a.y} L ${b.x} ${b.y}` : `M ${a.x} ${a.y} C ${a.x + DX * 0.6} ${a.y}, ${b.x - DX * 0.6} ${b.y}, ${b.x} ${b.y}`;
              const dim = !layout.live.has(c.id);
              return <path key={`${p}-${c.id}`} d={d} fill="none" stroke={dim ? "var(--color-rule-2)" : "var(--color-ink-2)"} strokeWidth="1.5" opacity={dim ? 0.5 : 1} />;
            }),
          )}

          {/* commits */}
          {repo.commits.map((c) => {
            const p = layout.pos.get(c.id)!;
            const isFocus = focus?.id === c.id;
            const dim = !layout.live.has(c.id);
            const tags = layout.refs.get(c.id) ?? [];
            return (
              <g key={c.id} opacity={dim ? 0.4 : 1}>
                <title>{`${c.id} ${c.message}`}</title>
                {isFocus && <circle cx={p.x} cy={p.y} r={11} fill="none" stroke="var(--color-accent)" strokeWidth="1.5" />}
                <circle cx={p.x} cy={p.y} r={6} fill={isFocus ? "var(--color-accent)" : "var(--color-paper)"} stroke={isFocus ? "var(--color-accent)" : "var(--color-ink-2)"} strokeWidth="1.75" />
                <text x={p.x} y={p.y + 24} textAnchor="middle" fontFamily="var(--font-code)" fontSize="10.5" fill="var(--color-muted)">
                  {c.id}
                </text>
                {tags.map((t, i) => {
                  const w = t.label.length * 6.4 + 16;
                  const y = p.y - 34 - i * 22;
                  return (
                    <g key={t.label} transform={`translate(${p.x - w / 2} ${y})`}>
                      <rect
                        width={w}
                        height={18}
                        rx={5}
                        fill={t.kind === "head" ? "var(--color-accent)" : "var(--color-paper-2)"}
                        stroke={t.kind === "head" ? "var(--color-accent)" : t.kind === "remote" ? "var(--color-muted)" : "var(--color-rule-2)"}
                        strokeDasharray={t.kind === "remote" ? "3 2" : undefined}
                      />
                      <text x={w / 2} y={12.5} textAnchor="middle" fontFamily="var(--font-code)" fontSize="10.5" fill={t.kind === "head" ? "var(--color-accent-ink)" : "var(--color-ink-2)"}>
                        {t.label}
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          })}
        </svg>
      </div>
      {focus && (
        <p className="mt-2 text-sm text-muted truncate">
          <code className="text-ink-2">{focus.id}</code> {focus.message}
        </p>
      )}
    </div>
  );
}

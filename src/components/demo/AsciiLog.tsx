"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

/** A sample history, printed the way `git log --graph --oneline` prints it. */
const LINES: { graph: string; hash?: string; refs?: string; msg?: string }[] = [
  { graph: "*   ", hash: "e4f1a2c", refs: "(HEAD -> main)", msg: "Merge branch 'dark-mode'" },
  { graph: "|\\  " },
  { graph: "| * ", hash: "9b7d3e1", refs: "(dark-mode)", msg: "Add dark theme toggle" },
  { graph: "| * ", hash: "51c08aa", msg: "Style the toggle button" },
  { graph: "* | ", hash: "7a2f9c4", msg: "Fix typo in README" },
  { graph: "|/  " },
  { graph: "* ", hash: "3d8e6b0", refs: "(origin/main)", msg: "Add navigation bar" },
  { graph: "* ", hash: "0c5a1f7", msg: "Initial commit" },
];

const noop = () => () => {};
const MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export default function AsciiLog() {
  // Without script (server render) every line shows; with script the log types itself in once it is on screen.
  const isClient = useSyncExternalStore(noop, () => true, () => false);
  const reduced = useSyncExternalStore(noop, () => window.matchMedia(MOTION_QUERY).matches, () => true);
  const [shown, setShown] = useState(0);
  const [run, setRun] = useState(0);
  const ref = useRef<HTMLPreElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    let timer = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        let n = 0;
        setShown(0);
        timer = window.setInterval(() => {
          n += 1;
          setShown(n);
          if (n >= LINES.length) window.clearInterval(timer);
        }, 260);
      },
      { rootMargin: "0px 0px -25% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, [reduced, run]);

  const count = !isClient || reduced ? LINES.length : shown;
  const done = count >= LINES.length;

  return (
    <figure className="m-0">
      <pre
        ref={ref}
        className="ascii-log m-0 overflow-x-auto no-scrollbar text-[clamp(0.8125rem,1.3vw,1.125rem)] leading-[1.9]"
        aria-label="Output of git log --graph --oneline for a sample project"
      >
        <span className="text-muted">$ </span>
        <span className="text-ink">git log --graph --oneline</span>
        {"\n"}
        {LINES.slice(0, count).map((l, i) => (
          <span key={`${run}-${i}`} className="ascii-line block">
            <span className="text-accent">{l.graph}</span>
            {l.hash && <span className="text-muted">{l.hash} </span>}
            {l.refs && <span className="text-ink-2">{l.refs} </span>}
            {l.msg && <span className="text-ink">{l.msg}</span>}
            {i === count - 1 && !done && <span className="ascii-caret" aria-hidden="true" />}
          </span>
        ))}
        {/* Hold the final height so the page does not jump while it types. */}
        {Array.from({ length: LINES.length - count }).map((_, i) => (
          <span key={`pad-${i}`} className="block" aria-hidden="true">
            {" "}
          </span>
        ))}
      </pre>
      <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-4 text-sm text-muted">
        <span>A sample project with one feature branch merged back into main.</span>
        {isClient && !reduced && done && (
          <button
            type="button"
            className="btn btn--quiet btn--sm"
            onClick={() => {
              setShown(0);
              setRun((r) => r + 1);
            }}
          >
            Replay
          </button>
        )}
      </figcaption>
    </figure>
  );
}

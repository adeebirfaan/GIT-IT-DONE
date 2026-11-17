"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useTerminal } from "@/components/terminal/useTerminal";
import TerminalView from "@/components/terminal/TerminalView";
import ZoneMap from "@/components/map/ZoneMap";
import CommitGraph from "@/components/map/CommitGraph";
import type { Zone } from "@/lib/gitEngine";

/** What the ghost cursor types, and which zone it hovers once the change lands. */
const SCRIPT: { cmd: string; zone: Zone }[] = [
  { cmd: "git init", zone: "local" },
  { cmd: "git status", zone: "working" },
  { cmd: "git add .", zone: "staging" },
  { cmd: 'git commit -m "First save"', zone: "local" },
  { cmd: "git remote add origin https://github.com/you/site.git", zone: "remote" },
  { cmd: "git push origin main", zone: "remote" },
  { cmd: "git checkout -b dark-mode", zone: "working" },
];

type Mode = "auto" | "paused" | "user";

const MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const subscribeMotion = (cb: () => void) => {
  const mq = window.matchMedia(MOTION_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

export default function Workbench() {
  const terminal = useTerminal();
  const { repo, lastEvent, eventId } = terminal;

  const frameRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>("auto");
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const reduced = useSyncExternalStore(subscribeMotion, () => window.matchMedia(MOTION_QUERY).matches, () => true);

  const [ghost, setGhost] = useState<string | null>(null);
  const [cursor, setCursor] = useState({ x: 0, y: 0, shown: false, click: 0 });

  // Latest terminal actions, read from inside the running script.
  const actions = useRef({ run: terminal.handleCommand, reset: terminal.reset });
  useEffect(() => {
    actions.current = { run: terminal.handleCommand, reset: terminal.reset };
  });
  const step = useRef(0);

  const running = mode === "auto" && visible && !hovering && !reduced;

  // Only play while the frame is on screen.
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /** Point the cursor at an element, in the frame's own (untransformed) coordinates. */
  const pointAt = useCallback((el: Element | null, fx = 0.5, fy = 0.5) => {
    const frame = frameRef.current;
    if (!frame || !el) return;
    const f = frame.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (!r.width || !f.width) return;
    const sx = frame.offsetWidth / f.width;
    const sy = frame.offsetHeight / f.height;
    setCursor((c) => ({ ...c, shown: true, x: (r.left - f.left + r.width * fx) * sx, y: (r.top - f.top + r.height * fy) * sy }));
  }, []);

  const findZone = (zone: Zone) => {
    const all = frameRef.current?.querySelectorAll(`[data-zone="${zone}"]`) ?? [];
    return Array.from(all).find((n) => n.getBoundingClientRect().width > 0) ?? null;
  };

  useEffect(() => {
    if (!running) return;
    let cancelled = false;
    const timers: number[] = [];
    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        timers.push(window.setTimeout(resolve, ms));
      });

    (async () => {
      await wait(500);
      while (!cancelled) {
        const { cmd, zone } = SCRIPT[step.current];
        const input = frameRef.current?.querySelector("[data-terminal-input]") ?? null;
        pointAt(input, 0.12, 0.6);
        await wait(900);
        if (cancelled) return;
        setCursor((c) => ({ ...c, click: c.click + 1 }));
        await wait(220);
        for (let i = 1; i <= cmd.length; i++) {
          if (cancelled) return;
          setGhost(cmd.slice(0, i));
          await wait(cmd.length > 30 ? 26 : 60);
        }
        await wait(320);
        if (cancelled) return;
        setGhost(null);
        actions.current.run(cmd);
        step.current += 1;
        await wait(450);
        if (cancelled) return;
        pointAt(findZone(zone), 0.72, 0.62);
        await wait(1700);
        if (step.current >= SCRIPT.length) {
          await wait(1200);
          if (cancelled) return;
          actions.current.reset();
          step.current = 0;
        }
      }
    })();

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
      setGhost(null);
    };
  }, [running, pointAt]);

  const takeOver = () => {
    if (mode !== "user") {
      setMode("user");
      setGhost(null);
      setCursor((c) => ({ ...c, shown: false }));
    }
  };

  const replay = () => {
    terminal.reset();
    step.current = 0;
    setMode("auto");
  };

  const status =
    mode === "user"
      ? "Your turn. Type any git command."
      : reduced
        ? "Type a command to see where it goes."
        : mode === "paused"
          ? "Demo paused."
          : hovering
            ? "Paused while you look. Type to take over."
            : "Playing a demo. Hover to pause, or type to take over.";

  return (
    <div className="tilt-in">
      <div
        ref={frameRef}
        data-loop
        className={`workbench relative panel overflow-hidden ${running ? "is-running" : ""}`}
        onPointerEnter={() => setHovering(true)}
        onPointerLeave={() => setHovering(false)}
      >
        <span className="frame-light" aria-hidden="true" />

        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 min-h-14 px-4 md:px-5 py-2 border-b border-rule">
          <p className="text-sm text-ink-2" role="status">
            {status}
          </p>
          {!reduced &&
            (mode === "user" ? (
              <button type="button" className="btn btn--quiet btn--sm" onClick={replay}>
                Replay demo
              </button>
            ) : (
              <button type="button" className="btn btn--quiet btn--sm" onClick={() => setMode(mode === "paused" ? "auto" : "paused")}>
                {mode === "paused" ? "Play demo" : "Pause demo"}
              </button>
            ))}
        </div>

        <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <TerminalView
            bare
            history={terminal.history}
            onCommand={(c) => {
              takeOver();
              terminal.handleCommand(c);
            }}
            onUserInput={takeOver}
            ghostText={ghost}
            branch={repo.head}
            hint={repo.initialized ? undefined : "git init"}
            className="h-[300px] lg:h-[460px] border-b lg:border-b-0 lg:border-r border-rule"
          />
          <div className="bg-dots min-w-0 flex flex-col justify-between gap-4 p-4 md:p-6">
            <ZoneMap repo={repo} event={lastEvent} eventKey={eventId} className="w-full h-auto" />
            <div className="min-w-0 min-h-[132px] border-t border-rule pt-3">
              <CommitGraph repo={repo} highlight={lastEvent?.commit} />
            </div>
          </div>
        </div>

        {/* The ghost cursor */}
        <div
          className="ghost-cursor"
          aria-hidden="true"
          style={{ transform: `translate(${cursor.x}px, ${cursor.y}px)`, opacity: cursor.shown && running ? 1 : 0 }}
        >
          <span key={cursor.click} className="ghost-cursor__click" />
          <svg width="22" height="22" viewBox="0 0 22 22">
            <path d="M3 2 L3 17 L7.2 13.2 L10 19.5 L12.8 18.3 L10.1 12.2 L15.8 12 Z" fill="var(--color-ink)" stroke="var(--color-paper)" strokeWidth="1.4" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useRef, useState } from "react";
import { gitCommands } from "@/data/commands";
import CommandMap from "./CommandMap";

const TOUR = ["init", "add_all", "commit", "push", "checkout_b", "merge"];

export default function CommandTour() {
  const [active, setActive] = useState(2);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const items = TOUR.map((id) => gitCommands.find((c) => c.id === id)!).filter(Boolean);
  const current = items[active];

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (active + (e.key === "ArrowRight" ? 1 : -1) + items.length) % items.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="panel">
      <div role="tablist" aria-label="Commands" onKeyDown={onKeyDown} className="flex gap-1 p-2 border-b border-rule overflow-x-auto no-scrollbar">
        {items.map((c, i) => (
          <button
            key={c.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`tour-tab-${c.id}`}
            aria-selected={i === active}
            aria-controls={`tour-panel-${c.id}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className="tab"
          >
            {c.syntax.replace(/ <.*>|"message"/g, "").replace(/ -m\s*$/, "").trim()}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`tour-panel-${current.id}`} aria-labelledby={`tour-tab-${current.id}`} className="p-5 md:p-8">
        <p className="text-lead text-ink max-w-[52ch] mb-6">{current.simpleExplanation}</p>
        <CommandMap key={current.id} commandId={current.id} />
      </div>
    </div>
  );
}

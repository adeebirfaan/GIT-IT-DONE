"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { TerminalEntry } from "./useTerminal";

interface TerminalViewProps {
  history: TerminalEntry[];
  onCommand: (cmd: string) => void;
  branch: string;
  className?: string;
  autoFocus?: boolean;
  hint?: string;
  /** Text a demo is typing; shown in the field while set. */
  ghostText?: string | null;
  /** Called when a person types or focuses the field (so a demo can step aside). */
  onUserInput?: () => void;
  /** Drop the card border, for use inside another frame. */
  bare?: boolean;
}

/** macOS-style window buttons, purely decorative. */
function WindowButtons() {
  const dot = (fill: string, glyph: React.ReactNode) => (
    <svg width="13" height="13" viewBox="0 0 13 13" className="shrink-0" aria-hidden="true">
      <circle cx="6.5" cy="6.5" r="6" fill={fill} />
      <g stroke="var(--color-mac-glyph)" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0.75">
        {glyph}
      </g>
    </svg>
  );
  return (
    <span className="flex items-center gap-2" aria-hidden="true">
      {dot("var(--color-mac-close)", <path d="M4.4 4.4 L8.6 8.6 M8.6 4.4 L4.4 8.6" />)}
      {dot("var(--color-mac-min)", <path d="M3.9 6.5 H9.1" />)}
      {dot("var(--color-mac-max)", <path d="M4.3 8.7 L4.3 5.3 L7.7 8.7 Z M8.7 4.3 L8.7 7.7 L5.3 4.3 Z" fill="var(--color-mac-glyph)" stroke="none" />)}
    </span>
  );
}

function Prompt({ branch }: { branch: string }) {
  return (
    <span className="shrink-0 select-none whitespace-pre">
      <span className="text-accent">learner</span>
      <span className="text-muted"> ~/project </span>
      <span className="text-ink-2">({branch})</span>
      <span className="text-muted"> $ </span>
    </span>
  );
}

export default function TerminalView({ history, onCommand, branch, className = "", autoFocus = false, hint, ghostText = null, onUserInput, bare = false }: TerminalViewProps) {
  const inputId = useId();
  const [input, setInput] = useState("");
  const [past, setPast] = useState<string[]>([]);
  const [cursor, setCursor] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep the newest line in view without scrolling the page itself.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [history]);

  // Stay pinned to the newest line when fonts load or the panel resizes.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      el.scrollTop = el.scrollHeight;
    });
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => ro.disconnect();
  }, []);

  const handleTerminalClick = () => {
    if (!window.getSelection()?.toString()) inputRef.current?.focus({ preventScroll: true });
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    onCommand(input);
    setPast((p) => [...p, input]);
    setCursor(null);
    setInput("");
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp" && past.length) {
      e.preventDefault();
      const next = cursor === null ? past.length - 1 : Math.max(0, cursor - 1);
      setCursor(next);
      setInput(past[next]);
    } else if (e.key === "ArrowDown" && cursor !== null) {
      e.preventDefault();
      const next = cursor + 1;
      if (next >= past.length) {
        setCursor(null);
        setInput("");
      } else {
        setCursor(next);
        setInput(past[next]);
      }
    }
  };

  return (
    <div
      onClick={handleTerminalClick}
      className={`${bare ? "" : "panel"} flex flex-col overflow-hidden font-code text-[13.5px] leading-[1.6] ${className}`}
    >
      <div className="flex items-center justify-between gap-4 h-11 px-4 border-b border-rule font-body text-sm">
        <span className="flex items-center gap-4">
          <WindowButtons />
          <span className="text-ink-2">Terminal</span>
        </span>
        <span className="text-muted">
          Type <code className="text-ink-2">help</code> for commands
        </span>
      </div>

      <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto px-4 py-3" role="log" aria-live="polite" aria-label="Terminal output">
        {history.map((entry, i) => (
          <div key={i} className="mb-1">
            {entry.type === "input" && (
              <div className="text-ink break-words">
                <Prompt branch={branch} />
                {entry.content}
              </div>
            )}
            {entry.type === "output" && <div className="text-ink-2 whitespace-pre-wrap break-words">{entry.content}</div>}
            {entry.type === "error" && <div className="text-error whitespace-pre-wrap break-words">{entry.content}</div>}
            {entry.type === "explanation" && (
              <p className="my-2 px-3 py-2.5 rounded-input bg-paper-3 font-body text-sm text-ink-2 max-w-none">
                <span className="text-ink font-medium">What happened: </span>
                {entry.content}
              </p>
            )}
            {entry.type === "mission-correct" && (
              <p className="my-2 px-3 py-2.5 rounded-input bg-accent-wash font-body text-sm text-ink whitespace-pre-wrap max-w-none">
                <span className="text-accent font-medium">Correct. </span>
                {entry.content}
              </p>
            )}
            {(entry.type === "mission-wrong" || entry.type === "mission-hint") && (
              <p className="my-2 px-3 py-2.5 rounded-input bg-paper-3 font-body text-sm text-warn whitespace-pre-wrap max-w-none">{entry.content}</p>
            )}
          </div>
        ))}
      </div>

      <form onSubmit={onSubmit} className="flex items-center gap-3 px-3 py-2.5 border-t border-rule bg-paper">
        <label htmlFor={inputId} className="shrink-0 text-[13px]">
          <span className="text-ink-2">({branch})</span>
          <span className="text-muted"> $</span>
          <span className="visually-hidden"> Command</span>
        </label>
        <input
          id={inputId}
          data-terminal-input
          ref={inputRef}
          type="text"
          value={ghostText ?? input}
          onChange={(e) => {
            onUserInput?.();
            setInput(e.target.value);
          }}
          onFocus={() => onUserInput?.()}
          onKeyDown={onKeyDown}
          placeholder={hint ? `Try ${hint}` : "Type a git command"}
          className="flex-1 min-w-0 h-11 px-3 rounded-input border border-muted bg-paper-2 text-ink placeholder:text-muted caret-accent outline-2 outline-transparent -outline-offset-2 focus-visible:outline-focus"
          spellCheck="false"
          autoComplete="off"
          autoCapitalize="off"
          autoFocus={autoFocus}
        />
      </form>
    </div>
  );
}

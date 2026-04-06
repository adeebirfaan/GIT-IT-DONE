"use client";

import { useState, useRef, useEffect } from "react";
import { useTerminal } from "./useTerminal";
import { MissionStep } from "@/data/missions";

interface SimulatorProps {
  currentMissionStep?: MissionStep | null;
  onStepComplete?: () => void;
}

export default function Simulator({ currentMissionStep, onStepComplete }: SimulatorProps = {}) {
  const { history, handleCommand } = useTerminal({ currentMissionStep, onStepComplete });
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom of terminal when history changes
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history]);

  // Focus input when clicking anywhere on the terminal window
  const handleTerminalClick = () => {
    inputRef.current?.focus();
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    handleCommand(input);
    setInput("");
  };

  return (
    <div 
      onClick={handleTerminalClick}
      className="w-full h-[500px] bg-[var(--color-terminal-bg)] rounded-xl border border-[var(--color-terminal-border)] shadow-2xl overflow-hidden flex flex-col font-mono text-sm relative group"
    >
      {/* Terminal Title Bar */}
      <div className="flex items-center px-4 py-2 bg-[#1a1a1a] border-b border-[#333]">
        <div className="flex gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
          <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
        </div>
        <div className="mx-auto text-gray-400 text-xs font-semibold uppercase tracking-widest">
          Git It Done Terminal
        </div>
      </div>

      {/* Terminal Body */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-1">
        {history.map((entry, i) => (
          <div key={i} className="mb-1">
            {entry.type === "input" && (
              <div className="text-white">
                <span className="text-[var(--color-primary)]">learner@git-it-done</span>
                <span className="text-blue-400">:</span>
                <span className="text-blue-300">~/project</span>
                <span className="text-white">$ </span>
                <span>{entry.content.replace("learner@git-it-done:~/project$ ", "")}</span>
              </div>
            )}
            
            {entry.type === "output" && (
              <div className="text-gray-300 whitespace-pre-wrap">{entry.content}</div>
            )}
            
            {entry.type === "error" && (
              <div className="text-red-400 whitespace-pre-wrap">{entry.content}</div>
            )}

            {entry.type === "explanation" && (
              <div className="mt-2 mb-4 p-3 bg-[var(--color-primary)]/10 border-l-2 border-[var(--color-primary)] text-[var(--color-primary)] font-sans text-sm animate-in fade-in rounded-r-md">
                <strong>Explanation:</strong> {entry.content}
              </div>
            )}

            {entry.type === "mission-correct" && (
              <div className="mt-2 mb-4 p-3 bg-green-500/10 border border-green-500/30 text-green-400 font-sans text-sm rounded whitespace-pre-wrap animate-in fade-in">
                {entry.content}
              </div>
            )}

            {entry.type === "mission-wrong" && (
              <div className="mt-2 mb-4 p-3 bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 font-sans text-sm rounded whitespace-pre-wrap animate-in fade-in">
                {entry.content}
              </div>
            )}
          </div>
        ))}

        {/* Current Input Line */}
        <form onSubmit={onSubmit} className="flex">
          <span className="text-[var(--color-primary)] shrink-0">learner@git-it-done</span>
          <span className="text-blue-400 shrink-0">:</span>
          <span className="text-blue-300 shrink-0">~/project</span>
          <span className="text-white shrink-0 mr-2">$</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 bg-transparent border-none outline-none text-white focus:ring-0 focus:outline-none placeholder-gray-600 caret-[var(--color-primary)]"
            spellCheck="false"
            autoComplete="off"
            autoFocus
          />
        </form>
        <div ref={bottomRef} className="h-4" /> {/* Spacer for scrolling */}
      </div>

      {/* Cyberpunk ambient glow overlay */}
      <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_100px_rgba(0,255,65,0.02)] mix-blend-screen mix-blend-mode"></div>
    </div>
  );
}

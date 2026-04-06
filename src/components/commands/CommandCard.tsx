"use client";

import { useState } from "react";
import { GitCommand } from "@/data/commands";
import { Terminal, Copy, CheckCircle2, ChevronDown, ChevronUp } from "lucide-react";

interface CommandCardProps {
  command: GitCommand;
}

export default function CommandCard({ command }: CommandCardProps) {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(command.syntax);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-[var(--color-terminal-bg)] border border-[var(--color-terminal-border)] rounded-xl overflow-hidden hover:border-[var(--color-primary)]/50 transition-colors group group-disabled:">
      <div className="p-5 flex flex-col gap-4">
        <div className="flex justify-between items-start">
          <div>
            <span className="text-[10px] uppercase tracking-wider font-mono text-[var(--color-primary)] bg-[var(--color-primary)]/10 px-2 py-1 rounded-sm mb-2 inline-block">
              {command.category}
            </span>
            <h3 className="text-xl font-bold font-mono text-white mt-1 group-hover:text-[var(--color-primary)] transition-colors">
              {command.name}
            </h3>
          </div>
          <button
            onClick={handleCopy}
            className="p-2 text-gray-400 hover:text-white hover:bg-[#333] rounded-md transition-colors"
            title="Copy command"
          >
            {copied ? (
              <CheckCircle2 className="w-5 h-5 text-[var(--color-primary)]" />
            ) : (
              <Copy className="w-5 h-5" />
            )}
          </button>
        </div>

        <div>
          <p className="text-gray-300 font-sans text-sm mb-1 font-medium">{command.simpleExplanation}</p>
          <p className="text-gray-500 text-sm font-sans">{command.function}</p>
        </div>

        <div className="flex items-center justify-between border-t border-[var(--color-terminal-border)] pt-4 mt-2">
          <div className="bg-black/50 px-3 py-2 rounded border border-[#333] font-mono text-[13px] text-[var(--color-primary)] flex-1 overflow-x-auto">
            {command.syntax}
          </div>
        </div>

        <button 
          onClick={() => setExpanded(!expanded)}
          className="flex items-center justify-center gap-2 text-sm text-gray-400 hover:text-[var(--color-primary)] transition-colors py-2"
        >
          {expanded ? "Hide Details" : "Show Details"}
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {expanded && (
        <div className="bg-black/40 p-5 border-t border-[var(--color-terminal-border)] font-sans text-sm flex flex-col gap-4">
          <div>
             <h4 className="text-[var(--color-primary)] uppercase tracking-widest text-[10px] font-bold mb-1">Example Usage</h4>
             <code className="bg-black border border-[#333] block p-3 rounded font-mono text-gray-300">
               $ {command.example}
             </code>
          </div>
          
          <div>
             <h4 className="text-[var(--color-primary)] uppercase tracking-widest text-[10px] font-bold mb-1">Effect</h4>
             <p className="text-gray-300">{command.effect}</p>
          </div>

          {command.tip && (
            <div className="bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/20 p-3 rounded-md">
              <h4 className="text-[var(--color-primary)] uppercase tracking-widest text-[10px] font-bold mb-1">💡 Tip</h4>
              <p className="text-[var(--color-primary)] text-xs">{command.tip}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

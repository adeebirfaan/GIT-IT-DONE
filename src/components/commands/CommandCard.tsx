"use client";

import { useState } from "react";
import { GitCommand } from "@/data/commands";
import { Copy, Check, ChevronDown } from "lucide-react";
import CommandMap from "@/components/map/CommandMap";

interface CommandCardProps {
  command: GitCommand;
}

export default function CommandCard({ command }: CommandCardProps) {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const panelId = `cmd-${command.id}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(command.syntax);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <article className="border-b border-rule">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] xl:grid-cols-[19rem_minmax(0,1fr)_auto] items-start gap-x-8 gap-y-3 py-6">
        <div className="min-w-0 flex flex-col items-start gap-2">
          <h3 className="font-display text-[1.1875rem] tracking-[-0.02em] text-ink whitespace-nowrap">{command.name}</h3>
          <div className="flex items-center gap-1 max-w-full">
            <code className="cmd">{command.syntax}</code>
            <button type="button" onClick={handleCopy} className="icon-btn shrink-0" aria-label={copied ? "Copied" : `Copy ${command.syntax}`}>
              {copied ? <Check className="w-4 h-4 text-accent" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
            </button>
          </div>
        </div>
        <div className="col-span-2 xl:col-span-1 row-start-2 xl:row-start-auto min-w-0">
          <p className="text-ink max-w-none">{command.simpleExplanation}</p>
          <p className="text-sm text-muted mt-1 max-w-none">{command.function}</p>
        </div>
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
          aria-controls={panelId}
          className="btn btn--quiet btn--sm col-start-2 row-start-1 xl:col-start-auto xl:row-start-auto"
        >
          {expanded ? "Hide map" : "Map and example"}
          <ChevronDown className={`w-4 h-4 transition-transform motion-reduce:transition-none ${expanded ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
      </div>

      {expanded && (
        <div id={panelId} className="panel mb-6 p-5 md:p-8 grid gap-8">
          <dl className="grid gap-x-10 gap-y-5 md:grid-cols-2">
            <div className="min-w-0">
              <dt className="text-sm text-muted mb-2">Example</dt>
              <dd className="m-0">
                <code className="cmd">$ {command.example}</code>
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-sm text-muted mb-2">Effect</dt>
              <dd className="m-0 text-ink-2">{command.effect}</dd>
            </div>
            {command.tip && (
              <div className="md:col-span-2 pt-5 border-t border-rule">
                <dt className="text-sm text-accent mb-1">Tip</dt>
                <dd className="m-0 text-ink">{command.tip}</dd>
              </div>
            )}
          </dl>
          <div className="pt-6 border-t border-rule">
            <CommandMap commandId={command.id} />
          </div>
        </div>
      )}
    </article>
  );
}

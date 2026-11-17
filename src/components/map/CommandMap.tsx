"use client";

import { playScenario, commandScenarios } from "@/data/commandScenarios";
import ZoneMap from "./ZoneMap";
import CommitGraph from "./CommitGraph";

interface CommandMapProps {
  commandId: string;
  /** Show the scene-setting commands and the terminal output beside the map. */
  showScript?: boolean;
  className?: string;
}

/** The map of one command, drawn from a short scripted scenario. */
export default function CommandMap({ commandId, showScript = true, className = "" }: CommandMapProps) {
  const sc = playScenario(commandId);
  const script = commandScenarios[commandId];
  if (!sc || !script) return null;
  const { result } = sc;
  const setup = script.setup.filter((l) => !l.startsWith("__"));

  return (
    <div className={`grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] ${className}`}>
      <figure className="m-0 min-w-0">
        <ZoneMap repo={result.state} event={result.event} eventKey={commandId} className="w-full h-auto" />
        <figcaption className="visually-hidden">Zone map after {script.run}</figcaption>
      </figure>
      <div className="min-w-0 flex flex-col gap-5">
        {showScript && (
          <div>
            <p className="text-sm text-muted mb-2">{setup.length ? "Starting from" : "Starting from an empty folder"}</p>
            {setup.length > 0 && (
              <pre className="m-0 text-[12.5px] leading-[1.7] text-muted whitespace-pre-wrap break-words">
                {setup.join("\n")}
              </pre>
            )}
            <pre className="m-0 mt-1 text-[13px] leading-[1.7] text-ink whitespace-pre-wrap break-words">
              <span className="text-accent">$ </span>
              {script.run}
            </pre>
            {result.output && (
              <pre className="m-0 mt-2 text-[12.5px] leading-[1.6] text-ink-2 whitespace-pre-wrap break-words max-h-40 overflow-y-auto">{result.output}</pre>
            )}
          </div>
        )}
        <div className="min-w-0">
          <p className="text-sm text-muted mb-1">Commit graph after</p>
          <CommitGraph repo={result.state} highlight={result.event?.commit} />
        </div>
      </div>
    </div>
  );
}

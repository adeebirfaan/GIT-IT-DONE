"use client";

import { EdgeId, GitEvent, RepoState, Zone } from "@/lib/gitEngine";
import ZoneMap from "./ZoneMap";
import CommitGraph from "./CommitGraph";

interface RepoMapProps {
  repo: RepoState;
  event?: GitEvent | null;
  eventKey?: string | number;
  nextEdge?: EdgeId | null;
  nextFocus?: Zone | null;
  /** compact: zone map only with a one-line status; full: zone map and commit graph. */
  variant?: "compact" | "full";
  /** Caption shown in place of the last move, before the learner has typed. */
  restNote?: React.ReactNode;
  className?: string;
}

export default function RepoMap({ repo, event, eventKey, nextEdge, nextFocus, variant = "full", restNote, className = "" }: RepoMapProps) {
  const status = restNote ? (
    restNote
  ) : event ? (
    <>
      Last move <code className="text-ink">{event.label}</code>
    </>
  ) : (
    <>Run a command and watch it move</>
  );

  if (variant === "compact") {
    return (
      <figure className={`panel m-0 px-3 pt-2 pb-3 ${className}`}>
        <ZoneMap repo={repo} event={event} eventKey={eventKey} nextEdge={nextEdge} nextFocus={nextFocus} className="w-full h-auto" />
        <figcaption className="px-1 text-sm text-ink-2">{status}</figcaption>
      </figure>
    );
  }

  return (
    <div className={`panel grid ${className}`}>
      <section aria-label="Where your changes live" className="px-4 pt-3 pb-4 border-b border-rule">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-1">
          <h3 className="font-body text-sm font-medium tracking-normal text-ink-2">Where your changes live</h3>
          <p className="text-sm text-muted">{status}</p>
        </div>
        <ZoneMap repo={repo} event={event} eventKey={eventKey} nextEdge={nextEdge} nextFocus={nextFocus} className="w-full h-auto mt-1" />
      </section>
      <section aria-label="Commit graph" className="px-5 pt-3 pb-4 min-w-0">
        <h3 className="font-body text-sm font-medium tracking-normal text-ink-2 mb-1">Commit graph</h3>
        <CommitGraph repo={repo} highlight={event?.commit} />
      </section>
    </div>
  );
}

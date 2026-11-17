"use client";

import { useMemo } from "react";
import { useTerminal } from "./useTerminal";
import { MissionStep } from "@/data/missions";
import TerminalView from "./TerminalView";
import RepoMap from "@/components/map/RepoMap";
import { runCommand } from "@/lib/gitEngine";

interface SimulatorProps {
  currentMissionStep?: MissionStep | null;
  onStepComplete?: () => void;
  /** Show the live zone map under the terminal. */
  withMap?: boolean;
  /** Commands already run on first paint, so the map is never blank. */
  seed?: string[];
  /** The command to suggest next; its path is drawn on the map until the learner types. */
  hint?: string;
  className?: string;
}

/** Self-contained terminal (and optional live map) for pages that do not need the state. */
export default function Simulator({ currentMissionStep, onStepComplete, withMap = false, seed, hint, className = "" }: SimulatorProps = {}) {
  const { history, handleCommand, repo, lastEvent, eventId } = useTerminal({ currentMissionStep, onStepComplete, seed });

  const next = useMemo(() => {
    if (!hint || eventId > 0) return null;
    const r = runCommand(repo, hint);
    return r.error ? null : r.event;
  }, [hint, eventId, repo]);

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      <TerminalView history={history} onCommand={handleCommand} branch={repo.head} hint={hint} className="h-[236px] lg:h-[280px]" />
      {withMap && (
        <RepoMap
          repo={repo}
          event={lastEvent}
          eventKey={eventId}
          nextEdge={next?.edge ?? null}
          variant="compact"
          restNote={
            next && hint ? (
              <>
                Try it: type <code className="text-ink">{hint}</code> and watch it move along the dashed path.
              </>
            ) : undefined
          }
        />
      )}
    </div>
  );
}

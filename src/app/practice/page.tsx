"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import TerminalView from "@/components/terminal/TerminalView";
import RepoMap from "@/components/map/RepoMap";
import { useTerminal } from "@/components/terminal/useTerminal";
import { missions } from "@/data/missions";
import { runCommand } from "@/lib/gitEngine";
import { Check, Trophy } from "lucide-react";

const noopSubscribe = () => () => {};
function missionFromUrl() {
  const n = Number(new URLSearchParams(window.location.search).get("mission"));
  return n >= 1 && n <= missions.length ? n - 1 : 0;
}

export default function PracticePage() {
  // The mission lives in the URL (?mission=2) so a link can open it.
  const urlMission = useSyncExternalStore(noopSubscribe, missionFromUrl, () => 0);
  const [pickedMission, setActiveMissionIndex] = useState<number | null>(null);
  const activeMissionIndex = pickedMission ?? urlMission;

  // Track step progress independently for each mission
  const [missionProgress, setMissionProgress] = useState<Record<string, number>>(missions.reduce((acc, m) => ({ ...acc, [m.id]: 0 }), {}));

  const currentMission = missions[activeMissionIndex];
  const currentStepIndex = missionProgress[currentMission.id];
  const isMissionCompleted = currentStepIndex >= currentMission.steps.length;
  const currentMissionStep = isMissionCompleted ? null : currentMission.steps[currentStepIndex];

  const handleStepComplete = () => {
    setMissionProgress((prev) => ({
      ...prev,
      [currentMission.id]: prev[currentMission.id] + 1,
    }));
  };

  const terminal = useTerminal({ currentMissionStep, onStepComplete: handleStepComplete });
  const { repo } = terminal;

  const selectMission = (index: number) => {
    setActiveMissionIndex(index);
    const url = new URL(window.location.href);
    url.searchParams.set("mission", String(index + 1));
    window.history.replaceState(null, "", url);
  };

  // Dry-run the step's command to show which move comes next on the map.
  const next = useMemo(() => {
    if (!currentMissionStep) return null;
    const r = runCommand(repo, currentMissionStep.expectedCommands[0]);
    return r.error ? null : r.event;
  }, [repo, currentMissionStep]);

  const done = Math.min(currentStepIndex, currentMission.steps.length);
  const total = currentMission.steps.length;

  return (
    <>
      <Navbar />
      <main id="main" className="flex-1 page pt-6 pb-10">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] lg:min-h-[calc(100svh-100px)]">
          {/* Missions */}
          <aside className="flex flex-col gap-4 min-h-0" aria-label="Missions">
            <h1 className="font-body text-xl font-medium tracking-[-0.01em]">Practice Missions</h1>

            <div role="tablist" aria-label="Choose a mission" className="grid grid-cols-3 gap-1 p-1 rounded-input bg-paper-2 border border-rule">
              {missions.map((mission, index) => {
                const isCompleted = missionProgress[mission.id] >= mission.steps.length;
                const isActive = activeMissionIndex === index;
                return (
                  <button
                    key={mission.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => selectMission(index)}
                    className="tab justify-center gap-1.5 font-body"
                  >
                    {isCompleted && <Check className="w-4 h-4 text-accent" aria-hidden="true" />}
                    Mission {index + 1}
                    {isCompleted && <span className="visually-hidden">, completed</span>}
                  </button>
                );
              })}
            </div>

            <section className="panel flex-1 min-h-0 flex flex-col p-5" aria-labelledby="mission-title">
              <div className="flex items-start justify-between gap-4">
                <h2 id="mission-title" className="font-body text-lg font-medium tracking-[-0.01em] leading-snug max-w-none">
                  {currentMission.title}
                </h2>
                <span role="status" className={`shrink-0 inline-flex items-center h-7 px-2.5 rounded-chip text-sm ${isMissionCompleted ? "bg-accent text-accent-ink" : "bg-paper-3 text-ink-2"}`}>
                  {isMissionCompleted ? "Completed" : `${done} of ${total}`}
                </span>
              </div>
              <p className="text-sm text-ink-2 mt-2">{currentMission.description}</p>

              <div className="mt-4 h-1 rounded-full bg-paper-3 overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-label="Mission progress">
                <div className="h-full bg-accent origin-left transition-transform duration-500 motion-reduce:transition-none" style={{ transform: `scaleX(${done / total})` }} />
              </div>

              <ol className="mt-5 flex-1 min-h-0 overflow-y-auto -mx-1 px-1 flex flex-col gap-1">
                {currentMission.steps.map((step, i) => {
                  const isStepCompleted = i < currentStepIndex;
                  const isStepActive = i === currentStepIndex;
                  return (
                    <li
                      key={step.id}
                      aria-current={isStepActive ? "step" : undefined}
                      className={`grid grid-cols-[24px_minmax(0,1fr)] gap-3 p-3 rounded-input ${isStepActive ? "bg-paper-3" : ""}`}
                    >
                      <span
                        className={`mt-0.5 grid place-items-center w-6 h-6 rounded-full text-xs num ${
                          isStepCompleted ? "bg-accent text-accent-ink" : isStepActive ? "border border-accent text-accent" : "border border-rule-2 text-muted"
                        }`}
                        aria-hidden="true"
                      >
                        {isStepCompleted ? <Check className="w-3.5 h-3.5" /> : i + 1}
                      </span>
                      <div className="min-w-0">
                        <p className={`text-sm leading-relaxed ${isStepActive ? "text-ink" : isStepCompleted ? "text-ink-2" : "text-muted"}`}>{step.instruction}</p>
                        {isStepActive && (
                          <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted">
                            Type <code className="cmd">{step.expectedCommands[0]}</code>
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>

              {isMissionCompleted && (
                <div className="mt-4 p-4 rounded-input bg-accent-wash flex items-start gap-3">
                  <Trophy className="w-5 h-5 text-accent shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-ink font-medium text-sm mb-1">Mission Accomplished!</p>
                    <p className="text-ink-2 text-sm">{currentMission.successMessage} You can move on to the next mission.</p>
                  </div>
                </div>
              )}
            </section>
          </aside>

          {/* Workspace: the terminal and the live map */}
          <div className="grid gap-4 min-h-0 xl:grid-rows-[minmax(220px,1fr)_auto]">
            <TerminalView history={terminal.history} onCommand={terminal.handleCommand} branch={repo.head} hint={currentMissionStep?.expectedCommands[0]} autoFocus className="h-[260px] md:h-[340px] xl:h-auto min-h-[220px]" />
            <RepoMap
              repo={repo}
              event={terminal.lastEvent}
              eventKey={terminal.eventId}
              nextEdge={next?.edge ?? null}
              nextFocus={next && !next.edge ? next.focus ?? null : null}
              className="xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] [&>section:first-child]:xl:border-b-0 [&>section:first-child]:xl:border-r"
            />
          </div>
        </div>
      </main>
      <div className="hidden md:block">
        <Footer />
      </div>
    </>
  );
}

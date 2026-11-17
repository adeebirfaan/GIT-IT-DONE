import { useCallback, useState } from "react";
import { gitCommands } from "@/data/commands";
import { MissionStep } from "@/data/missions";
import { createRepo, GitEvent, RepoState, runCommand } from "@/lib/gitEngine";

export interface TerminalEntry {
  type: "input" | "output" | "error" | "explanation" | "mission-correct" | "mission-hint" | "mission-wrong";
  content: string;
}

interface UseTerminalProps {
  currentMissionStep?: MissionStep | null;
  onStepComplete?: () => void;
  /** Commands already run when the terminal first paints. */
  seed?: string[];
}

const WELCOME: TerminalEntry[] = [
  { type: "output", content: "Welcome to the Git It Done simulator." },
  { type: "output", content: "Type 'help' to list commands, or follow a guided mission." },
];

function seeded(seed: string[] = []) {
  let repo = createRepo();
  let event: GitEvent | null = null;
  const history = [...WELCOME];
  for (const c of seed) {
    const r = runCommand(repo, c);
    history.push({ type: "input", content: c });
    if (r.output) history.push({ type: r.error ? "error" : "output", content: r.output });
    repo = r.state;
    event = r.event;
  }
  return { repo, event, history };
}

const normalise = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase().replace(/'/g, '"');

export function useTerminal({ currentMissionStep, onStepComplete, seed }: UseTerminalProps = {}) {
  const [initial] = useState(() => seeded(seed));
  const [history, setHistory] = useState<TerminalEntry[]>(initial.history);
  const [repo, setRepo] = useState<RepoState>(initial.repo);
  const [lastEvent, setLastEvent] = useState<GitEvent | null>(initial.event);
  const [eventId, setEventId] = useState(0);

  const handleCommand = useCallback(
    (rawCommand: string) => {
      const cmd = rawCommand.trim();
      if (!cmd) return;

      const entries: TerminalEntry[] = [{ type: "input", content: cmd }];

      if (cmd === "clear") {
        setHistory([]);
        return;
      }

      if (cmd === "help") {
        entries.push(
          { type: "output", content: "git  init · clone · status · add · commit · log · remote · push · pull · fetch\n     branch · checkout · switch · merge · stash · restore · reset · revert" },
          { type: "output", content: "touch <file>   create or edit a file so you have something to commit\nclear          clear the screen" },
          { type: "output", content: "This is a safe simulator. Nothing on your computer is touched." },
        );
        setHistory((h) => [...h, ...entries]);
        return;
      }

      const result = runCommand(repo, cmd);
      if (result.output) entries.push({ type: result.error ? "error" : "output", content: result.output });

      if (!result.error) {
        setRepo(result.state);
        setLastEvent(result.event);
        setEventId((n) => n + 1);
      }

      if (currentMissionStep && !result.error && cmd.startsWith("git")) {
        const matched = currentMissionStep.expectedCommands.some((exp) => normalise(exp) === normalise(cmd));
        if (matched) {
          entries.push({
            type: "mission-correct",
            content: `${currentMissionStep.successExplanation}${currentMissionStep.nextHint ? `\nNext: ${currentMissionStep.nextHint}` : ""}`,
          });
          if (onStepComplete) setTimeout(onStepComplete, 100);
        } else {
          entries.push({ type: "mission-wrong", content: `Valid command, but not this step.\n${currentMissionStep.instruction}` });
        }
      } else if (!currentMissionStep && !result.error && cmd.startsWith("git ")) {
        const sub = cmd.split(/\s+/)[1];
        const match = gitCommands.find((c) => c.syntax.startsWith(`git ${sub}`));
        if (match) entries.push({ type: "explanation", content: match.simpleExplanation });
      }

      setHistory((h) => [...h, ...entries]);
    },
    [repo, currentMissionStep, onStepComplete],
  );

  /** Back to a fresh folder, as on first paint. */
  const reset = useCallback(() => {
    const fresh = seeded(seed);
    setHistory(fresh.history);
    setRepo(fresh.repo);
    setLastEvent(fresh.event);
    setEventId((n) => n + 1);
  }, [seed]);

  return { history, handleCommand, repo, lastEvent, eventId, reset };
}

export type TerminalController = ReturnType<typeof useTerminal>;

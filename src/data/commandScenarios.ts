import { RepoState, RunResult, runCommand, runScript } from "@/lib/gitEngine";

/**
 * For each command in the library: the commands that set the scene, then the
 * command itself. The map draws the state after `run`, with its move highlighted.
 */
export const commandScenarios: Record<string, { setup: string[]; run: string }> = {
  init: { setup: [], run: "git init" },
  clone: { setup: [], run: "git clone https://github.com/user/repo.git" },
  status: { setup: ["git init"], run: "git status" },
  add: { setup: ["git init"], run: "git add index.html" },
  add_all: { setup: ["git init", "touch style.css app.js"], run: "git add ." },
  commit: { setup: ["git init", "git add ."], run: 'git commit -m "Add navigation bar"' },
  log: {
    setup: ["git init", "git add .", 'git commit -m "Initial commit"', "touch nav.html", "git add .", 'git commit -m "Add navigation bar"'],
    run: "git log",
  },
  remote_add: { setup: ["git init", "git add .", 'git commit -m "Initial commit"'], run: "git remote add origin https://github.com/user/project.git" },
  push: {
    setup: ["git init", "git add .", 'git commit -m "Initial commit"', "git remote add origin https://github.com/user/project.git"],
    run: "git push origin main",
  },
  pull: { setup: ["git clone https://github.com/user/repo.git", "__teammate Fix footer links"], run: "git pull" },
  branch: { setup: ["git init", "git add .", 'git commit -m "Initial commit"'], run: "git branch feature-login" },
  checkout_b: { setup: ["git init", "git add .", 'git commit -m "Initial commit"'], run: "git checkout -b feature-login" },
  switch: {
    setup: ["git init", "git add .", 'git commit -m "Initial commit"', "git checkout -b feature-login", "touch login.html", "git add .", 'git commit -m "Add login form"'],
    run: "git switch main",
  },
  merge: {
    setup: [
      "git init",
      "git add .",
      'git commit -m "Initial commit"',
      "git checkout -b feature-login",
      "touch login.html",
      "git add .",
      'git commit -m "Add login form"',
      "git switch main",
      "touch README.md",
      "git add .",
      'git commit -m "Update README"',
    ],
    run: "git merge feature-login",
  },
  stash: { setup: ["git init", "git add .", 'git commit -m "Initial commit"', "touch notes.txt"], run: "git stash" },
  restore: { setup: ["git init", "git add .", 'git commit -m "Initial commit"', "touch index.html"], run: "git restore index.html" },
};

export interface ScenarioResult {
  before: RepoState;
  result: RunResult;
}

const cache = new Map<string, ScenarioResult>();

export function playScenario(id: string): ScenarioResult | null {
  const sc = commandScenarios[id];
  if (!sc) return null;
  const hit = cache.get(id);
  if (hit) return hit;
  const { state: before } = runScript(sc.setup);
  const result = runCommand(before, sc.run);
  const out = { before, result };
  cache.set(id, out);
  return out;
}

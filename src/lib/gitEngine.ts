/**
 * Pure, deterministic Git simulator.
 *
 * The terminal, the live map on /practice and the per-command maps on
 * /commands all run through `runCommand`, so what the learner sees drawn
 * is always exactly what the terminal did.
 */

export type Zone = "working" | "staging" | "local" | "remote" | "stash";

export type EdgeId =
  | "add"
  | "commit"
  | "push"
  | "fetch"
  | "pull"
  | "checkout"
  | "unstage"
  | "stash"
  | "stashPop";

export interface GitEvent {
  /** Edge travelled on the zone map, if the command moved data between areas. */
  edge?: EdgeId;
  /** Zone the command inspected or changed in place (status, log, branch…). */
  focus?: Zone;
  /** Commit created or targeted by the command, highlighted on the commit graph. */
  commit?: string;
  label: string;
}

export interface Commit {
  id: string;
  message: string;
  parents: string[];
  /** Branch the commit was created on, used to pick its lane in the graph. */
  lane: string;
}

export interface RepoState {
  initialized: boolean;
  head: string;
  branches: Record<string, string | null>;
  /** Order in which branches were first created (stable lane order). */
  branchOrder: string[];
  commits: Commit[];
  working: string[];
  staged: string[];
  stash: { working: string[]; staged: string[] }[];
  remote: {
    connected: boolean;
    url: string | null;
    branches: Record<string, string | null>;
  };
  counter: number;
}

export interface RunResult {
  state: RepoState;
  output: string;
  error: boolean;
  event: GitEvent | null;
}

export const VALID_SUBCOMMANDS = [
  "init", "clone", "status", "add", "commit", "log", "remote",
  "push", "pull", "fetch", "branch", "checkout", "switch",
  "merge", "stash", "restore", "reset", "revert",
];

export function createRepo(): RepoState {
  return {
    initialized: false,
    head: "main",
    branches: { main: null },
    branchOrder: ["main"],
    commits: [],
    working: ["index.html"],
    staged: [],
    stash: [],
    remote: { connected: false, url: null, branches: {} },
    counter: 0,
  };
}

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

function hash(seed: string): string {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, "0").slice(0, 7);
}

function clone(s: RepoState): RepoState {
  return {
    ...s,
    branches: { ...s.branches },
    branchOrder: [...s.branchOrder],
    commits: [...s.commits],
    working: [...s.working],
    staged: [...s.staged],
    stash: s.stash.map((e) => ({ working: [...e.working], staged: [...e.staged] })),
    remote: { ...s.remote, branches: { ...s.remote.branches } },
  };
}

export function getCommit(s: RepoState, id: string | null | undefined) {
  return id ? s.commits.find((c) => c.id === id) ?? null : null;
}

function makeCommit(s: RepoState, message: string, parents: string[]): Commit {
  s.counter += 1;
  const c: Commit = {
    id: hash(`${message}:${s.counter}:${parents.join(",")}`),
    message,
    parents,
    lane: s.head,
  };
  s.commits.push(c);
  return c;
}

/** All commits reachable from `id`, including itself. */
function ancestors(s: RepoState, id: string | null): Set<string> {
  const seen = new Set<string>();
  const stack = id ? [id] : [];
  while (stack.length) {
    const cur = stack.pop()!;
    if (seen.has(cur)) continue;
    seen.add(cur);
    getCommit(s, cur)?.parents.forEach((p) => stack.push(p));
  }
  return seen;
}

function uniq(list: string[]) {
  return Array.from(new Set(list));
}

/** Tokenise a shell line, keeping quoted strings together. */
export function tokenize(cmd: string): string[] {
  const matches = cmd.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) ?? [];
  return matches.map((a) => a.replace(/^(['"])(.*)\1$/, "$2"));
}

function levenshtein(a: string, b: string): number {
  const m = Array.from({ length: a.length + 1 }, (_, i) => [i, ...new Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) m[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return m[a.length][b.length];
}

function suggest(sub: string): string | null {
  let best: string | null = null;
  let min = 3;
  for (const v of VALID_SUBCOMMANDS) {
    const d = levenshtein(sub, v);
    if (d > 0 && d < min) {
      min = d;
      best = v;
    }
  }
  return best;
}

function fail(state: RepoState, output: string): RunResult {
  return { state, output, error: true, event: null };
}

function ok(state: RepoState, output: string, event: GitEvent | null): RunResult {
  return { state, output, error: false, event };
}

/* ------------------------------------------------------------------ */
/* main entry                                                          */
/* ------------------------------------------------------------------ */

export function runCommand(prev: RepoState, raw: string): RunResult {
  const cmd = raw.trim().replace(/\s+/g, " ");
  const args = tokenize(cmd);
  const s = clone(prev);
  const [main, sub] = args;

  if (!main) return ok(prev, "", null);

  // A tiny bit of shell so learners can create changes to commit.
  if (main === "touch" || main === "edit") {
    const files = args.slice(1);
    if (!files.length) return fail(prev, `${main}: missing file operand`);
    s.working = uniq([...s.working, ...files]);
    return ok(s, "", { focus: "working", label: `edit ${files.join(" ")}` });
  }

  // Hidden helper used by command scenarios: a teammate pushes a commit.
  if (main === "__teammate") {
    const branch = "main";
    const parent = s.remote.branches[branch] ?? null;
    const prevHead = s.head;
    s.head = branch;
    const c = makeCommit(s, args.slice(1).join(" ") || "Teammate update", parent ? [parent] : []);
    s.head = prevHead;
    s.remote.branches[branch] = c.id;
    return ok(s, "", { focus: "remote", label: "teammate pushed" });
  }

  if (main !== "git") {
    return fail(prev, `bash: ${main}: command not found. Try starting with 'git'`);
  }
  if (!sub) return fail(prev, "Missing Git subcommand.\nHint: e.g. git status, git commit");

  if (!VALID_SUBCOMMANDS.includes(sub)) {
    const hint = suggest(sub);
    return fail(
      prev,
      hint
        ? `git: '${sub}' is not a git command.\nDid you mean: git ${hint} ?`
        : `git: '${sub}' is not a git command. Try 'help'.`,
    );
  }

  if (!s.initialized && sub !== "init" && sub !== "clone") {
    return fail(prev, "fatal: not a git repository (or any of the parent directories): .git\nHint: start by running 'git init'");
  }

  const rest = args.slice(2);
  const headId = s.branches[s.head] ?? null;

  switch (sub) {
    case "init": {
      if (s.initialized) return ok(s, "Reinitialized existing Git repository in /home/learner/project/.git/", { focus: "local", label: "git init" });
      s.initialized = true;
      return ok(s, "Initialized empty Git repository in /home/learner/project/.git/", { focus: "local", label: "git init" });
    }

    case "clone": {
      const url = rest[0];
      if (!url) return fail(prev, "fatal: You must specify a repository to clone.\nHint: git clone <url>");
      if (s.initialized) return fail(prev, "fatal: destination path already contains a repository.");
      const name = url.split("/").pop()?.replace(/\.git$/, "") || "repository";
      s.initialized = true;
      s.working = [];
      const c = makeCommit(s, "Initial commit", []);
      s.branches.main = c.id;
      s.remote = { connected: true, url, branches: { main: c.id } };
      return ok(
        s,
        `Cloning into '${name}'...\nremote: Enumerating objects: 10, done.\nremote: Counting objects: 100% (10/10), done.\nReceiving objects: 100% (10/10), done.`,
        { edge: "pull", commit: c.id, label: "git clone" },
      );
    }

    case "status": {
      let out = `On branch ${s.head}\n`;
      const remoteId = s.remote.branches[s.head];
      if (remoteId !== undefined && headId) {
        if (remoteId === headId) out += `Your branch is up to date with 'origin/${s.head}'.\n`;
        else if (ancestors(s, headId).has(remoteId ?? "")) out += `Your branch is ahead of 'origin/${s.head}'.\n  (use "git push" to publish your local commits)\n`;
        else out += `Your branch is behind 'origin/${s.head}'.\n  (use "git pull" to update your local branch)\n`;
      }
      if (!headId) out += "\nNo commits yet\n";
      if (s.staged.length) out += `\nChanges to be committed:\n  (use "git restore --staged <file>..." to unstage)\n${s.staged.map((f) => `\tnew file:   ${f}`).join("\n")}\n`;
      if (s.working.length) out += `\nUntracked / modified files:\n  (use "git add <file>..." to include in what will be committed)\n${s.working.map((f) => `\t${f}`).join("\n")}\n`;
      if (!s.staged.length && !s.working.length) out += "\nnothing to commit, working tree clean";
      return ok(s, out.trimEnd(), { focus: "working", label: "git status" });
    }

    case "add": {
      if (!rest.length) return fail(prev, "Nothing specified, nothing added.\nHint: git add <file> or git add .");
      const all = rest.includes(".") || rest.includes("-A") || rest.includes("--all");
      const picked = all ? s.working : rest.filter((f) => s.working.includes(f));
      const missing = all ? [] : rest.filter((f) => !s.working.includes(f) && !s.staged.includes(f));
      if (missing.length) return fail(prev, `fatal: pathspec '${missing[0]}' did not match any files`);
      if (!picked.length) return ok(s, "Nothing new to add.", { focus: "working", label: "git add" });
      s.staged = uniq([...s.staged, ...picked]);
      s.working = s.working.filter((f) => !picked.includes(f));
      return ok(s, "", { edge: "add", label: `git add ${all ? "." : picked.join(" ")}` });
    }

    case "commit": {
      const mIdx = args.findIndex((a) => a === "-m" || a === "--message");
      const msg = mIdx > -1 ? args[mIdx + 1] : undefined;
      if (mIdx === -1) return fail(prev, `Missing commit message.\nHint: git commit -m "your message"`);
      if (!msg || !msg.trim()) return fail(prev, `Empty commit message.\nHint: git commit -m "Initial commit"`);
      if (!s.staged.length) return ok(s, `On branch ${s.head}\nnothing to commit (use "git add" to stage changes)`, { focus: "staging", label: "git commit" });
      const count = s.staged.length;
      const c = makeCommit(s, msg, headId ? [headId] : []);
      s.branches[s.head] = c.id;
      s.staged = [];
      return ok(s, `[${s.head}${headId ? "" : " (root-commit)"} ${c.id}] ${msg}\n ${count} file${count > 1 ? "s" : ""} changed`, {
        edge: "commit",
        commit: c.id,
        label: "git commit",
      });
    }

    case "log": {
      if (!headId) return fail(prev, `fatal: your current branch '${s.head}' does not have any commits yet`);
      const lines: string[] = [];
      let cur = getCommit(s, headId);
      let first = true;
      while (cur) {
        const refs = Object.entries(s.branches).filter(([, id]) => id === cur!.id).map(([b]) => (b === s.head && first ? `HEAD -> ${b}` : b));
        const remoteRefs = Object.entries(s.remote.branches).filter(([, id]) => id === cur!.id).map(([b]) => `origin/${b}`);
        const all = [...refs, ...remoteRefs];
        lines.push(`commit ${cur.id}${all.length ? ` (${all.join(", ")})` : ""}\n    ${cur.message}\n`);
        cur = getCommit(s, cur.parents[0]);
        first = false;
      }
      return ok(s, lines.join("\n").trimEnd(), { focus: "local", label: "git log" });
    }

    case "remote": {
      if (rest[0] === "add") {
        const [, name, url] = rest;
        if (!name || !url) return fail(prev, "Missing remote URL.\nHint: git remote add origin <url>");
        if (s.remote.connected) return fail(prev, `error: remote ${name} already exists.`);
        s.remote = { connected: true, url, branches: {} };
        return ok(s, "", { focus: "remote", label: "git remote add" });
      }
      if (!s.remote.connected) return ok(s, "", { focus: "remote", label: "git remote" });
      if (rest.includes("-v")) return ok(s, `origin\t${s.remote.url} (fetch)\norigin\t${s.remote.url} (push)`, { focus: "remote", label: "git remote -v" });
      return ok(s, "origin", { focus: "remote", label: "git remote" });
    }

    case "push": {
      if (rest.length === 1) return fail(prev, `Missing branch name.\nHint: git push origin ${s.head}`);
      if (!s.remote.connected) return fail(prev, "fatal: No configured push destination.\nHint: git remote add origin <url>");
      const branch = rest[1] ?? s.head;
      const local = s.branches[branch];
      if (local === undefined) return fail(prev, `error: src refspec ${branch} does not match any`);
      if (!local) return fail(prev, `error: src refspec ${branch} does not match any\nHint: make a commit first.`);
      const remoteId = s.remote.branches[branch] ?? null;
      if (remoteId === local) return ok(s, "Everything up-to-date", { focus: "remote", label: "git push" });
      if (remoteId && !ancestors(s, local).has(remoteId)) {
        return fail(prev, `! [rejected]        ${branch} -> ${branch} (fetch first)\nHint: someone pushed new work. Run 'git pull' first.`);
      }
      s.remote.branches[branch] = local;
      return ok(
        s,
        `Enumerating objects: 5, done.\nWriting objects: 100% (3/3), done.\nTo ${s.remote.url}\n   ${remoteId ?? "*"}${remoteId ? ".." + local : " [new branch]"}  ${branch} -> ${branch}`,
        { edge: "push", commit: local, label: "git push" },
      );
    }

    case "fetch":
    case "pull": {
      if (rest.length === 1) return fail(prev, `Missing branch name.\nHint: git ${sub} origin ${s.head}`);
      if (!s.remote.connected) return fail(prev, "fatal: No remote repository specified.\nHint: git remote add origin <url>");
      const branch = s.head;
      const remoteId = s.remote.branches[branch] ?? null;
      if (sub === "fetch") {
        return ok(s, remoteId && remoteId !== headId ? `From ${s.remote.url}\n   ${headId ?? "*"}..${remoteId}  ${branch} -> origin/${branch}` : "", {
          edge: "fetch",
          label: "git fetch",
        });
      }
      if (!remoteId || remoteId === headId || ancestors(s, headId).has(remoteId)) {
        return ok(s, "Already up to date.", { edge: "pull", label: "git pull" });
      }
      if (!headId || ancestors(s, remoteId).has(headId)) {
        s.branches[branch] = remoteId;
        return ok(s, `Updating ${headId ?? "0000000"}..${remoteId}\nFast-forward\n 1 file changed`, { edge: "pull", commit: remoteId, label: "git pull" });
      }
      const m = makeCommit(s, `Merge branch '${branch}' of origin`, [headId, remoteId]);
      s.branches[branch] = m.id;
      return ok(s, `Merge made by the 'ort' strategy.`, { edge: "pull", commit: m.id, label: "git pull" });
    }

    case "branch": {
      if (!rest.length) {
        const names = s.branchOrder.filter((b) => b in s.branches);
        return ok(s, names.map((b) => (b === s.head ? `* ${b}` : `  ${b}`)).join("\n"), { focus: "local", label: "git branch" });
      }
      if (rest[0] === "-d" || rest[0] === "-D") {
        const target = rest[1];
        if (!target || !(target in s.branches)) return fail(prev, `error: branch '${target ?? ""}' not found.`);
        if (target === s.head) return fail(prev, `error: Cannot delete branch '${target}' checked out.`);
        delete s.branches[target];
        return ok(s, `Deleted branch ${target}.`, { focus: "local", label: "git branch -d" });
      }
      const name = rest[0];
      if (name in s.branches) return fail(prev, `fatal: a branch named '${name}' already exists`);
      if (!headId) return fail(prev, `fatal: not a valid object name: '${s.head}'.\nHint: make your first commit before creating branches.`);
      s.branches[name] = headId;
      if (!s.branchOrder.includes(name)) s.branchOrder.push(name);
      return ok(s, "", { focus: "local", commit: headId, label: `git branch ${name}` });
    }

    case "checkout":
    case "switch": {
      const createFlag = sub === "checkout" ? "-b" : "-c";
      if (rest[0] === createFlag || rest[0] === "-b" || rest[0] === "-c") {
        const name = rest[1];
        if (!name) return fail(prev, `fatal: missing branch name.\nHint: git ${sub} ${createFlag} <branch>`);
        if (name in s.branches) return fail(prev, `fatal: a branch named '${name}' already exists`);
        s.branches[name] = headId;
        if (!s.branchOrder.includes(name)) s.branchOrder.push(name);
        s.head = name;
        return ok(s, `Switched to a new branch '${name}'`, { edge: "checkout", commit: headId ?? undefined, label: `git ${sub} ${createFlag}` });
      }
      const target = rest[0];
      if (!target) return fail(prev, "fatal: missing branch name");
      if (!(target in s.branches)) return fail(prev, `error: pathspec '${target}' did not match any branch known to git`);
      if (target === s.head) return ok(s, `Already on '${target}'`, { focus: "local", label: `git ${sub}` });
      s.head = target;
      return ok(s, `Switched to branch '${target}'`, { edge: "checkout", commit: s.branches[target] ?? undefined, label: `git ${sub}` });
    }

    case "merge": {
      const target = rest[0];
      if (!target) return fail(prev, "fatal: No branch to merge.\nHint: git merge <branch>");
      if (!(target in s.branches)) return fail(prev, `merge: ${target} - not something we can merge`);
      const targetId = s.branches[target];
      if (!targetId || !headId) return fail(prev, "fatal: nothing to merge yet. Make some commits first.");
      if (ancestors(s, headId).has(targetId)) return ok(s, "Already up to date.", { focus: "local", label: "git merge" });
      if (ancestors(s, targetId).has(headId)) {
        s.branches[s.head] = targetId;
        return ok(s, `Updating ${headId}..${targetId}\nFast-forward`, { focus: "local", commit: targetId, label: "git merge (fast-forward)" });
      }
      const m = makeCommit(s, `Merge branch '${target}'`, [headId, targetId]);
      s.branches[s.head] = m.id;
      return ok(s, `Merge made by the 'ort' strategy.\n[${s.head} ${m.id}] Merge branch '${target}'`, { focus: "local", commit: m.id, label: "git merge" });
    }

    case "stash": {
      if (rest[0] === "pop" || rest[0] === "apply") {
        const entry = rest[0] === "pop" ? s.stash.shift() : s.stash[0];
        if (!entry) return fail(prev, "No stash entries found.");
        s.working = uniq([...s.working, ...entry.working, ...entry.staged]);
        return ok(s, `On branch ${s.head}\nRestored stashed changes.${rest[0] === "pop" ? "\nDropped refs/stash@{0}" : ""}`, { edge: "stashPop", label: `git stash ${rest[0]}` });
      }
      if (rest[0] === "list") {
        return ok(s, s.stash.map((_, i) => `stash@{${i}}: WIP on ${s.head}`).join("\n"), { focus: "stash", label: "git stash list" });
      }
      if (!s.working.length && !s.staged.length) return ok(s, "No local changes to save", { focus: "stash", label: "git stash" });
      s.stash.unshift({ working: s.working, staged: s.staged });
      s.working = [];
      s.staged = [];
      return ok(s, `Saved working directory and index state WIP on ${s.head}`, { edge: "stash", label: "git stash" });
    }

    case "restore": {
      const staged = rest.includes("--staged") || rest.includes("-S");
      const files = rest.filter((a) => !a.startsWith("-"));
      if (!files.length) return fail(prev, "fatal: you must specify path(s) to restore");
      const all = files.includes(".");
      if (staged) {
        const picked = all ? s.staged : files.filter((f) => s.staged.includes(f));
        s.staged = s.staged.filter((f) => !picked.includes(f));
        s.working = uniq([...s.working, ...picked]);
        return ok(s, "", { edge: "unstage", label: "git restore --staged" });
      }
      const picked = all ? s.working : files.filter((f) => s.working.includes(f));
      if (!all && !picked.length) return fail(prev, `error: pathspec '${files[0]}' did not match any file(s) known to git`);
      s.working = s.working.filter((f) => !picked.includes(f));
      return ok(s, "", { edge: "checkout", label: "git restore" });
    }

    case "reset": {
      if (rest.includes("--hard")) {
        s.working = [];
        s.staged = [];
        return ok(s, `HEAD is now at ${headId ?? "(no commits)"}`, { edge: "checkout", label: "git reset --hard" });
      }
      const back = rest.find((a) => /^HEAD~\d*$/.test(a));
      if (back) {
        const parent = getCommit(s, headId)?.parents[0];
        if (!parent) return fail(prev, "fatal: ambiguous argument 'HEAD~1': there is no earlier commit.");
        s.branches[s.head] = parent;
        return ok(s, `Unstaged changes after reset.\nHEAD is now at ${parent}`, { edge: "unstage", commit: parent, label: "git reset HEAD~1" });
      }
      const picked = s.staged;
      s.working = uniq([...s.working, ...picked]);
      s.staged = [];
      return ok(s, picked.length ? `Unstaged changes after reset:\n${picked.map((f) => `M\t${f}`).join("\n")}` : "", { edge: "unstage", label: "git reset" });
    }

    case "revert": {
      const target = getCommit(s, headId);
      if (!target) return fail(prev, "fatal: bad revision 'HEAD'");
      const c = makeCommit(s, `Revert "${target.message}"`, [target.id]);
      s.branches[s.head] = c.id;
      return ok(s, `[${s.head} ${c.id}] Revert "${target.message}"\n 1 file changed`, { focus: "local", commit: c.id, label: "git revert" });
    }
  }

  return fail(prev, `git ${sub}: not supported in the simulator yet.`);
}

/** Run a list of commands from a fresh repo (used by command scenarios). */
export function runScript(lines: string[], from: RepoState = createRepo()): { state: RepoState; last: RunResult | null } {
  let state = from;
  let last: RunResult | null = null;
  for (const line of lines) {
    last = runCommand(state, line);
    state = last.state;
  }
  return { state, last };
}

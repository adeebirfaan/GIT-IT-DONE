import { useState } from "react";
import { gitCommands } from "@/data/commands";
import { MissionStep } from "@/data/missions";

export interface TerminalEntry {
  type: "input" | "output" | "error" | "explanation" | "mission-correct" | "mission-hint" | "mission-wrong";
  content: string;
}

interface GitState {
  initialized: boolean;
  branch: string;
  files: { changed: number; staged: number };
  commits: number;
  remoteConnected: boolean;
}

interface UseTerminalProps {
  currentMissionStep?: MissionStep | null;
  onStepComplete?: () => void;
}

// Allowed explicit git subcommands in the simulator
const VALID_SUBCOMMANDS = [
  "init", "clone", "status", "add", "commit", "log", "remote", 
  "push", "pull", "fetch", "branch", "checkout", "switch", 
  "merge", "stash", "restore", "reset", "revert"
];

// Helper to find typos (Levenshtein distance)
function suggestTypo(subcommand: string, validList: string[]): string | null {
  function getLevenshteinDistance(a: string, b: string): number {
    if (a.length === 0) return b.length;
    if (b.length === 0) return a.length;
    const matrix = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
    for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
    for (let j = 0; j <= b.length; j++) matrix[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        matrix[i][j] = Math.min(
          matrix[i - 1][j] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j - 1] + cost
        );
      }
    }
    return matrix[a.length][b.length];
  }

  let closest = null;
  let minDistance = 3; // Tweak threshold
  for (const valid of validList) {
    const dist = getLevenshteinDistance(subcommand, valid);
    // Favor exact matches or very close strings
    if (dist > 0 && dist < minDistance) {
      minDistance = dist;
      closest = valid;
    }
  }
  return closest;
}

export function useTerminal({ currentMissionStep, onStepComplete }: UseTerminalProps = {}) {
  const [history, setHistory] = useState<TerminalEntry[]>([
    { type: "output", content: "Welcome to the Git It Done Educational Simulator." },
    { type: "output", content: "Type 'help' to see a list of commands, or follow the guided missions." }
  ]);

  const [gitState, setGitState] = useState<GitState>({
    initialized: false,
    branch: "main",
    files: { changed: 3, staged: 0 },
    commits: 0,
    remoteConnected: false,
  });

  const appendToHistory = (entries: TerminalEntry[]) => {
    setHistory((prev) => [...prev, ...entries]);
  };

  const handleCommand = (rawCommand: string) => {
    const cmd = rawCommand.trim();
    if (!cmd) return;

    appendToHistory([{ type: "input", content: `learner@git-it-done:~/project$ ${cmd}` }]);

    if (cmd === "clear") {
      setHistory([]);
      return;
    }

    // A more realistic parser that preserves quotes
    const quoteMatches = cmd.match(/(?:[^\s"']+|['"][^'"]*["'])+/g);
    const args = quoteMatches ? quoteMatches.map(a => a.replace(/^['"]|['"]$/g, "")) : cmd.split(" ").filter(Boolean);
    const mainCommand = args[0];

    if (mainCommand === "help") {
      appendToHistory([
        { type: "output", content: "Available simulation commands: git init, clone, status, add, commit, log, push, pull, branch, checkout, merge..." },
        { type: "output", content: "Note: This is a safe learning simulator. It does NOT touch real files on your computer." }
      ]);
      return;
    }

    if (mainCommand !== "git") {
      appendToHistory([{ type: "error", content: "bash: " + mainCommand + ": command not found. Try starting with 'git'" }]);
      return;
    }

    const subCommand = args[1];
    
    if (!subCommand) {
      appendToHistory([{ type: "error", content: "❌ Missing Git subcommand.\n💡 Hint: e.g. git status, git commit" }]);
      return;
    }

    // 1. Strict Definition Check
    if (!VALID_SUBCOMMANDS.includes(subCommand)) {
      const suggestion = suggestTypo(subCommand, VALID_SUBCOMMANDS);
      if (suggestion) {
        appendToHistory([{ type: "error", content: `❌ Unknown command: git ${subCommand}\n💡 Did you mean: git ${suggestion} ?` }]);
      } else {
        appendToHistory([{ type: "error", content: `❌ Unknown command: git ${subCommand}\nCommand not recognized in Git It Done simulator. Try 'help'.` }]);
      }
      return;
    }

    // 2. Syntax Validation for Specific Commands
    let syntaxError = "";
    if (subCommand === "commit") {
       const hasMessageFlag = args.includes("-m") || args.includes("--message");
       const quoteRegex = /(['"])(.*?)\1/;
       const msgMatch = cmd.match(quoteRegex);
       const hasValidMessage = msgMatch && msgMatch[2] && msgMatch[2].trim().length > 0;

       if (!hasMessageFlag) {
         syntaxError = `❌ Missing commit message\n💡 Hint: Use git commit -m "your message"`;
       } else if (!hasValidMessage) {
         syntaxError = `❌ Missing or empty commit message\n💡 Hint: Provide a message between quotes, e.g. git commit -m "Initial commit"`;
       }
    } else if (subCommand === "clone" && args.length < 3) {
       syntaxError = `❌ Missing repository URL\n💡 Hint: Use git clone <url>`;
    } else if (subCommand === "remote" && args[2] === "add" && args.length < 5) {
       syntaxError = `❌ Missing remote URL\n💡 Hint: Use git remote add origin <url>`;
    } else if ((subCommand === "push" || subCommand === "pull") && args.length > 2 && args.length < 4) {
       syntaxError = `❌ Missing branch designation\n💡 Hint: use git ${subCommand} origin main`;
    }

    if (syntaxError) {
       appendToHistory([{ type: "error", content: syntaxError }]);
       return;
    }

    // Ensure Initialization 
    if (!gitState.initialized && subCommand !== "init" && subCommand !== "clone") {
        appendToHistory([{ type: "error", content: "fatal: not a git repository (or any of the parent directories): .git\n(Hint: start by running 'git init')" }]);
        return;
    }

    // 3. Mission Step Match Validation
    let isMissionMatch = false;
    if (currentMissionStep) {
      // Clean string comparison to avoid extra spaces tricking the system
      const cleanInput = cmd.replace(/\s+/g, ' ').trim().toLowerCase();
      
      const matchFound = currentMissionStep.expectedCommands.some(
        exp => cleanInput === exp.replace(/\s+/g, ' ').trim().toLowerCase()
      );
      if (matchFound) {
        isMissionMatch = true;
      }
    }

    // Extract dynamic outputs and explanations
    let output = "";
    let explanation = "";
    let newState = { ...gitState };
    
    const matchedDatasetCommand = gitCommands.find(c => {
       // Avoid matching generically, but since we already syntax validated above, 
       // this is purely for pulling the basic explanation for free play.
       return c.syntax.startsWith(`git ${subCommand}`);
    });
    
    if (matchedDatasetCommand) {
      explanation = matchedDatasetCommand.simpleExplanation;
    }

    // Execute state logic
    switch (subCommand) {
      case "init":
        if (newState.initialized) {
          output = "Reinitialized existing Git repository in /home/learner/project/.git/";
        } else {
          newState.initialized = true;
          output = "Initialized empty Git repository in /home/learner/project/.git/";
        }
        break;
      case "clone":
        newState.initialized = true;
        newState.remoteConnected = true;
        output = "Cloning into 'repository'...\nremote: Enumerating objects: 10, done.\nremote: Counting objects: 100% (10/10), done.\nUnpacking objects: 100% (10/10), done.";
        break;
      case "status":
        output = `On branch ${newState.branch}\n`;
        if (newState.files.staged > 0) {
          output += `\nChanges to be committed:\n  (use "git restore --staged <file>..." to unstage)\n\tmodified:   ${newState.files.staged} file(s)\n`;
        }
        if (newState.files.changed > 0) {
          output += `\nChanges not staged for commit:\n  (use "git add <file>..." to update what will be committed)\n\tmodified:   ${newState.files.changed} file(s)\n`;
        }
        if (newState.files.staged === 0 && newState.files.changed === 0) {
          output += "\nnothing to commit, working tree clean";
        }
        break;
      case "add":
        if (cmd.includes(".")) {
           if (newState.files.changed > 0) {
             newState.files.staged += newState.files.changed;
             newState.files.changed = 0;
             output = ""; 
           } else {
             output = "Nothing to add.";
           }
        } else {
           // Treating specific file additions simply as adding 1 file for simulation context
           if (newState.files.changed > 0) {
             newState.files.staged += 1;
             newState.files.changed -= 1;
             output = "";
           } else {
             output = "Nothing to add.";
           }
        }
        break;
      case "commit":
        if (newState.files.staged > 0) {
          newState.commits += 1;
          const count = newState.files.staged;
          newState.files.staged = 0;
          // Dynamically pull commit message for realism
          const quoteRegex = /(['"])(.*?)\1/;
          const match = cmd.match(quoteRegex);
          const cMsg = match ? match[2] : "Commit message";
          
          output = `[${newState.branch} a1b2c3d] ${cMsg}\n ${count} file(s) changed, insertions(+)`;
        } else {
          output = "nothing to commit, working tree clean";
        }
        break;
      case "log":
        if (newState.commits > 0) {
          output = `commit a1b2c3d4e5f6 (HEAD -> ${newState.branch})\nAuthor: Learner\nDate: Just now\n\n    Recent commit\n`;
        } else {
          output = "fatal: your current branch 'main' does not have any commits yet";
        }
        break;
      case "remote":
        if (args[2] === "add") {
          newState.remoteConnected = true;
          output = "";
        } else {
          output = "origin";
        }
        break;
      case "push":
        if (!newState.remoteConnected) {
          output = "fatal: No configured push destination.\nEither specify the URL from the command-line or configure a remote repository using\n\n    git remote add <name> <url>\n";
        } else if (newState.commits > 0) {
          output = `Enumerating objects: 5, done.\nWriting objects: 100% (3/3), done.\nTo https://github.com/user/my-app.git\n   abcdef..a1b2c3d  ${newState.branch} -> ${newState.branch}`;
        } else {
          output = "Everything up-to-date";
        }
        break;
      case "pull":
      case "fetch":
        if (!newState.remoteConnected) {
           output = "fatal: No remote repository specified.";
        } else {
           output = "Fetching origin\nAlready up to date.";
        }
        break;
      case "branch":
        output = `* ${newState.branch}\n  feature-branch`;
        break;
      case "checkout":
      case "switch":
        if (args.includes("-b") || args.includes("-c")) {
          const newBranch = args[args.length - 1]; 
          newState.branch = newBranch;
          output = `Switched to a new branch '${newBranch}'`;
        } else {
          const target = args[2];
          if (target) {
            newState.branch = target;
            output = `Switched to branch '${target}'`;
          } else {
            output = "fatal: missing branch name";
          }
        }
        break;
      case "merge":
        output = "Updating a1b2c3d..e4f5g6h\nFast-forward\n 1 file changed, 1 insertion(+)";
        break;
      case "stash":
        if (newState.files.changed > 0 || newState.files.staged > 0) {
           newState.files.changed = 0;
           newState.files.staged = 0;
           output = `Saved working directory and index state WIP on ${newState.branch}`;
        } else {
           output = "No local changes to save";
        }
        break;
      case "restore":
        newState.files.changed = 0;
        output = "";
        break;
      case "reset":
        newState.files.staged = 0;
        newState.files.changed += 1; 
        output = "Unstaged changes after reset:";
        break;
      case "revert":
        output = "[main 1234abc] Revert previous commit\n 1 file changed, 1 deletion(-)";
        break;
    }

    setGitState(newState);

    const newEntries: TerminalEntry[] = [];
    
    // Output standard terminal responses OR the enforced mission outputs if it's a correct mission step
    if (isMissionMatch && currentMissionStep?.successOutput && currentMissionStep.successOutput[0] !== "") {
       newEntries.push({ type: "output", content: currentMissionStep.successOutput.join("\n") });
    } else if (output) {
      newEntries.push({ type: "output", content: output });
    }

    // Handle Mission Guidance block
    if (currentMissionStep) {
       if (isMissionMatch) {
         newEntries.push({
           type: "mission-correct",
           content: `✅ Correct! ${currentMissionStep.successExplanation}\nNext step: ${currentMissionStep.nextHint}`
         });
         if (onStepComplete) {
           setTimeout(onStepComplete, 100);
         }
       } else {
         newEntries.push({
           type: "mission-wrong",
           content: `⚠ Valid code, but wrong step.\nHint: ${currentMissionStep.instruction}`
         });
       }
    } else {
       // Fallback for non-mission mode
       if (explanation) {
         newEntries.push({ type: "explanation", content: explanation });
       }
    }

    appendToHistory(newEntries);
  };

  return {
    history,
    handleCommand,
    gitState
  };
}

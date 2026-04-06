export interface GitCommand {
  id: string;
  name: string;
  syntax: string;
  category: "Setup" | "Repository" | "Status & History" | "Saving changes" | "GitHub connection" | "Push/Pull" | "Branching" | "Undo" | "Stash" | "Extras";
  keywords: string[];
  intentTags: string[];
  function: string;
  effect: string;
  simpleExplanation: string;
  example: string;
  simulatedOutput: string;
  tip?: string;
}

export const gitCommands: GitCommand[] = [
  {
    id: "init",
    name: "git init",
    syntax: "git init",
    category: "Setup",
    keywords: ["create", "start", "initialize", "new"],
    intentTags: ["start a new project", "create a repository", "begin tracking"],
    function: "Initializes a new Git repository.",
    effect: "Creates a hidden .git folder in the current directory to track changes.",
    simpleExplanation: "Turns your plain folder into a Git repository so you can start saving code history.",
    example: "git init",
    simulatedOutput: "Initialized empty Git repository in /home/learner/project/.git/",
    tip: "You only need to run this once per project!"
  },
  {
    id: "clone",
    name: "git clone",
    syntax: "git clone <url>",
    category: "Setup",
    keywords: ["download", "get", "copy", "repository"],
    intentTags: ["download project", "copy code from github", "get existing project"],
    function: "Downloads a project and its entire version history.",
    effect: "Creates a local copy of a remote repository.",
    simpleExplanation: "Downloads a full project from GitHub to your computer so you can work on it.",
    example: "git clone https://github.com/user/repo.git",
    simulatedOutput: "Cloning into 'repo'...\nremote: Enumerating objects: 15, done.\nremote: Counting objects: 100% (15/15), done.\nremote: Compressing objects: 100% (12/12), done.\nUnpacking objects: 100% (15/15), 2.34 KiB | 2.34 MiB/s, done.",
    tip: "You don't need to 'git init' after cloning! It's already a Git repository."
  },
  {
    id: "status",
    name: "git status",
    syntax: "git status",
    category: "Status & History",
    keywords: ["check", "state", "changed", "current"],
    intentTags: ["check changes", "what did I change", "view modified files"],
    function: "Lists all new or modified files to be committed.",
    effect: "Shows the working tree status.",
    simpleExplanation: "Tells you which files you've changed, which are ready to be saved, and which are untracked.",
    example: "git status",
    simulatedOutput: "On branch main\nYour branch is up to date with 'origin/main'.\n\nChanges not staged for commit:\n  (use \"git add <file>...\" to update what will be committed)\n  (use \"git restore <file>...\" to discard changes in working directory)\n\tmodified:   index.html\n\nno changes added to commit (use \"git add\" and/or \"git commit -a\")",
    tip: "Use this command frequently! It's your compass to see where you are."
  },
  {
    id: "add",
    name: "git add",
    syntax: "git add <file>",
    category: "Saving changes",
    keywords: ["stage", "prepare", "track"],
    intentTags: ["prepare to save", "stage a file"],
    function: "Stages a specific file for the next commit.",
    effect: "Moves a file from the working directory to the staging area.",
    simpleExplanation: "Tells Git: 'I want to include this specific file in my next save.'",
    example: "git add index.html",
    simulatedOutput: "",
    tip: "Think of it like putting an item in a shopping cart before checking out."
  },
  {
    id: "add_all",
    name: "git add .",
    syntax: "git add .",
    category: "Saving changes",
    keywords: ["stage all", "prepare all", "track all", "everything"],
    intentTags: ["stage everything", "prepare all changes", "add all files"],
    function: "Stages all changed files for the next commit.",
    effect: "Moves all modified and new files to the staging area.",
    simpleExplanation: "Tells Git: 'I want to save ALL the changes I just made.'",
    example: "git add .",
    simulatedOutput: "",
    tip: "The '.' stands for 'current directory'. It adds everything here and below."
  },
  {
    id: "commit",
    name: "git commit",
    syntax: "git commit -m \"message\"",
    category: "Saving changes",
    keywords: ["save", "message", "record", "checkpoint"],
    intentTags: ["save changes", "make a checkpoint", "record progress"],
    function: "Records a snapshot of the staging area.",
    effect: "Permanently stores the staged changes in the local repository history.",
    simpleExplanation: "Takes a picture of your staged files and saves them permanently with a message describing what you did.",
    example: "git commit -m \"Add navigation bar\"",
    simulatedOutput: "[main 4f1a2b3] Add navigation bar\n 1 file changed, 15 insertions(+)",
    tip: "Write clear, descriptive messages! Future you will thank past you."
  },
  {
    id: "log",
    name: "git log",
    syntax: "git log",
    category: "Status & History",
    keywords: ["history", "past", "commits", "previous"],
    intentTags: ["see history", "view past saves", "check previous commits"],
    function: "Shows the commit history for the currently active branch.",
    effect: "Outputs a list of commits with their hashes, authors, and messages.",
    simpleExplanation: "A time machine that shows you every save (commit) made in this project's history.",
    example: "git log",
    simulatedOutput: "commit 4f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a\nAuthor: Learner <learner@git-it-done.com>\nDate:   Thu Oct 26 14:32:11 2023 -0400\n\n    Add navigation bar\n\ncommit 1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0\nAuthor: Learner <learner@git-it-done.com>\nDate:   Wed Oct 25 10:15:00 2023 -0400\n\n    Initial commit",
    tip: "Press 'q' to quit the log view in a real terminal."
  },
  {
    id: "remote_add",
    name: "git remote add origin",
    syntax: "git remote add origin <url>",
    category: "GitHub connection",
    keywords: ["connect", "link", "github", "origin"],
    intentTags: ["connect to github", "add remote repository", "link online repo"],
    function: "Connects your local repository to a remote server.",
    effect: "Adds a remote repository URL under the alias 'origin'.",
    simpleExplanation: "Tells your computer where your GitHub repository lives on the internet.",
    example: "git remote add origin https://github.com/user/project.git",
    simulatedOutput: "",
    tip: "'origin' is just a standard nickname for your main remote repository."
  },
  {
    id: "push",
    name: "git push",
    syntax: "git push origin main",
    category: "Push/Pull",
    keywords: ["upload", "send", "online", "github"],
    intentTags: ["upload code", "send to github", "push changes online"],
    function: "Uploads local branch commits to the remote repository.",
    effect: "Updates the remote repository with your local history.",
    simpleExplanation: "Sends your saved commits from your computer up to GitHub for everyone (or just you) to see.",
    example: "git push origin main",
    simulatedOutput: "Enumerating objects: 5, done.\nCounting objects: 100% (5/5), done.\nDelta compression using up to 8 threads\nCompressing objects: 100% (3/3), done.\nWriting objects: 100% (3/3), 320 bytes | 320.00 KiB/s, done.\nTotal 3 (delta 1), reused 0 (delta 0), pack-reused 0\nTo https://github.com/user/project.git\n   1a2b3c4..4f1a2b3  main -> main",
    tip: "You must commit your changes locally before you can push them!"
  },
  {
    id: "pull",
    name: "git pull",
    syntax: "git pull",
    category: "Push/Pull",
    keywords: ["download", "update", "sync", "latest"],
    intentTags: ["download updates", "sync with github", "get latest code"],
    function: "Fetches and merges changes on the remote server to your working directory.",
    effect: "Updates your local branch with the remote counterpart.",
    simpleExplanation: "Downloads any new changes from GitHub and immediately mixes them into your local files.",
    example: "git pull",
    simulatedOutput: "Updating 1a2b3c4..cf7a8b9\nFast-forward\n styles.css | 4 +++-\n 1 file changed, 3 insertions(+), 1 deletion(-)",
    tip: "Always pull before you start working to make sure you have the latest code from your team!"
  },
  {
    id: "branch",
    name: "git branch",
    syntax: "git branch",
    category: "Branching",
    keywords: ["list", "branches", "lines", "paths"],
    intentTags: ["list branches", "see all branches", "what branch am I on"],
    function: "Lists all local branches in the current repository.",
    effect: "Displays branches, highlighting the currently active one.",
    simpleExplanation: "Shows you all the different timelines (branches) in your project and highlights the one you're currently in.",
    example: "git branch",
    simulatedOutput: "  feature-login\n* main",
    tip: "Branches are safely isolated. Working in a branch doesn't affect 'main' until you merge!"
  },
  {
    id: "checkout_b",
    name: "git checkout -b",
    syntax: "git checkout -b <branch_name>",
    category: "Branching",
    keywords: ["create", "new branch", "switch", "timeline"],
    intentTags: ["create a branch", "make new timeline", "start new feature"],
    function: "Creates a new branch and switches to it.",
    effect: "Creates branch <branch_name> and updates HEAD to it.",
    simpleExplanation: "Creates a brand new alternative timeline for your code and immediately moves you into it.",
    example: "git checkout -b feature-login",
    simulatedOutput: "Switched to a new branch 'feature-login'",
    tip: "Modern Git also supports 'git switch -c <branch_name>' for this."
  },
  {
    id: "switch",
    name: "git switch",
    syntax: "git switch <branch_name>",
    category: "Branching",
    keywords: ["change", "move", "go to"],
    intentTags: ["change branch", "switch timeline", "go back to main"],
    function: "Switches to an existing branch.",
    effect: "Updates files in the working directory to match the target branch and updates HEAD.",
    simpleExplanation: "Moves you out of your current branch and into a different one you specify.",
    example: "git switch main",
    simulatedOutput: "Switched to branch 'main'\nYour branch is up to date with 'origin/main'.",
    tip: "If you have uncommitted changes, Git might prevent you from switching to avoid losing work."
  },
  {
    id: "merge",
    name: "git merge",
    syntax: "git merge <branch_name>",
    category: "Branching",
    keywords: ["combine", "join", "integrate"],
    intentTags: ["combine branches", "bring changes to main", "merge code"],
    function: "Joins two or more development histories together.",
    effect: "Integrates changes from a specified branch into the current branch.",
    simpleExplanation: "Takes all the work from another branch and combines it into the branch you are actively in.",
    example: "git merge feature-login",
    simulatedOutput: "Updating 4f1a2b3..cf7a8b9\nFast-forward\n login.html | 15 +++++++++++++++\n 1 file changed, 15 insertions(+)",
    tip: "Make sure you switch to the receiving branch (usually 'main') before running merge!"
  },
  {
    id: "stash",
    name: "git stash",
    syntax: "git stash",
    category: "Stash",
    keywords: ["hide", "save temporarily", "put away"],
    intentTags: ["hide changes", "save work for later", "temporarily shelve"],
    function: "Temporarily shelves (or stashes) changes you've made to your working copy.",
    effect: "Saves dirty state in a stack and cleans the working directory.",
    simpleExplanation: "Like putting your messy desk into a drawer temporarily so you can work on something else right now.",
    example: "git stash",
    simulatedOutput: "Saved working directory and index state WIP on main: 4f1a2b3 Add navigation bar",
    tip: "Use 'git stash pop' when you want to bring those changes back!"
  },
  {
    id: "restore",
    name: "git restore",
    syntax: "git restore <file>",
    category: "Undo",
    keywords: ["discard", "revert", "undo", "unmodify"],
    intentTags: ["undo file changes", "revert to last save", "discard local changes"],
    function: "Restores working tree files.",
    effect: "Discards uncommitted changes to a file, returning it to the last committed state.",
    simpleExplanation: "Throws away any changes you made to a file since your last save.",
    example: "git restore index.html",
    simulatedOutput: "",
    tip: "Careful! This permanently deletes your unsaved changes."
  }
];

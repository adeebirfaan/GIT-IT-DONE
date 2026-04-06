export interface MissionStep {
  id: string;
  instruction: string;
  expectedCommands: string[];
  successOutput: string[];
  successExplanation: string;
  nextHint?: string;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  steps: MissionStep[];
  successMessage: string;
}

export const missions: Mission[] = [
  {
    id: "mission-1",
    title: "Mission 1: The First Repository",
    description: "Learn how to initialize and save your first Git project.",
    successMessage: "Awesome! You've successfully created a Git repository and made your first permanent save. You're tracking history now!",
    steps: [
      {
        id: "step-1-1",
        instruction: "First, let's turn this plain folder into a Git repository. Type 'git init'.",
        expectedCommands: ["git init"],
        successOutput: ["Initialized empty Git repository in /home/learner/project/.git/"],
        successExplanation: "You successfully initialized a new Git repository. Git is now tracking this folder.",
        nextHint: "Now check the repository state using 'git status'."
      },
      {
        id: "step-1-2",
        instruction: "Check what files are currently in the project and see their tracking status.",
        expectedCommands: ["git status"],
        successOutput: ["On branch main", "Untracked files:", "  (use \"git add <file>...\" to include in what will be committed)", "    index.html"],
        successExplanation: "You can see that there's an untracked 'index.html' file ready to be added.",
        nextHint: "Time to stage that file. Use 'git add .'."
      },
      {
        id: "step-1-3",
        instruction: "We've got a new file called 'index.html'. Let's stage it for saving using 'git add .'.",
        expectedCommands: ["git add .", "git add index.html"],
        successOutput: [""],
        successExplanation: "Nailed it. The file is now in the staging area (your shopping cart).",
        nextHint: "Now permanently save these changes using 'git commit -m \"Initial commit\"'."
      },
      {
        id: "step-1-4",
        instruction: "Now let's permanently save these files. Type 'git commit -m \"Initial commit\"'.",
        expectedCommands: ["git commit -m \"Initial commit\"", "git commit" /* naive fallback */],
        successOutput: ["[main a1b2c3d] Initial commit\n 1 file changed, 10 insertions(+)"],
        successExplanation: "Snapshot taken! You've made your first commit.",
        nextHint: "You've successfully completed Mission 1!"
      }
    ]
  },
  {
    id: "mission-2",
    title: "Mission 2: Connecting to the Cloud",
    description: "Link your local project to a remote GitHub repository and push your changes.",
    successMessage: "Mission accomplished! Your code is now safely backed up on GitHub.",
    steps: [
      {
        id: "step-2-1",
        instruction: "Let's connect your local repo to GitHub. Type 'git remote add origin https://github.com/user/my-app.git'.",
        expectedCommands: ["git remote add origin https://github.com/user/my-app.git", "git remote add origin"],
        successOutput: [""],
        successExplanation: "Connected! Git now knows where 'origin' is located on the internet.",
        nextHint: "Time to upload! Push your local 'main' branch to the 'origin' remote using 'git push origin main'."
      },
      {
        id: "step-2-2",
        instruction: "Now push your local 'main' branch to the 'origin' remote.",
        expectedCommands: ["git push origin main", "git push"],
        successOutput: ["Enumerating objects: 5, done.", "Writing objects: 100% (3/3), done.", "To https://github.com/user/my-app.git", "   abcdef..a1b2c3d  main -> main"],
        successExplanation: "Whoosh! Your commits have been successfully uploaded to GitHub.",
        nextHint: "Mission complete! Your code is in the cloud."
      }
    ]
  },
  {
    id: "mission-3",
    title: "Mission 3: Branching Out",
    description: "Learn how to branch out to create a new timeline safely.",
    successMessage: "You're a multiverse traveler now! Branches let you experiment without breaking the main code.",
    steps: [
      {
        id: "step-3-1",
        instruction: "Check what branches exist right now.",
        expectedCommands: ["git branch"],
        successOutput: ["* main"],
        successExplanation: "You can see we're currently on 'main' because it has the asterisk (*).",
        nextHint: "Let's create a new branch. Use 'git checkout -b feature-dark-mode'."
      },
      {
        id: "step-3-2",
        instruction: "Let's create and switch to a new branch called 'feature-dark-mode'.",
        expectedCommands: ["git checkout -b feature-dark-mode", "git switch -c feature-dark-mode"],
        successOutput: ["Switched to a new branch 'feature-dark-mode'"],
        successExplanation: "Switched to your new branch. You are now safely isolated from 'main'.",
        nextHint: "Go ahead and build that dark mode safely! Mission complete."
      }
    ]
  }
];

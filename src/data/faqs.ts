export interface FAQ {
  question: string;
  answer: string;
}

export const faqs: FAQ[] = [
  {
    question: "What is Git?",
    answer: "Git is a version control system. It's like a time machine for your code that tracks history, allows you to save checkpoints, and lets multiple people work on the same files safely."
  },
  {
    question: "What is GitHub?",
    answer: "GitHub is a website that hosts Git repositories online. If Git is your personal notebook, GitHub is the online library where you publish or share it with others."
  },
  {
    question: "Difference between Git and GitHub?",
    answer: "Git is the tool installed on your computer that manages code history. GitHub is the cloud service that stores copies of your Git repositories online."
  },
  {
    question: "What is a commit?",
    answer: "A commit is a saved snapshot of your project. It permanently records changes you've prepared (staged), allowing you to jump back to this exact state later."
  },
  {
    question: "What is a branch?",
    answer: "A branch is a parallel version of your project. It lets you work on new features or experiment without affecting the main timeline (the 'main' branch)."
  },
  {
    question: "What is push/pull?",
    answer: "'Pushing' uploads your local saves (commits) to an online repository like GitHub. 'Pulling' downloads other people's updates from GitHub to your computer."
  },
  {
    question: "Can I undo mistakes?",
    answer: "Yes! Git makes it safe to make mistakes. You can discard unsaved changes (git restore), un-stage files (git reset), or even revert old commits (git revert)."
  },
  {
    question: "Is this terminal real?",
    answer: "No, this is a safe learning simulator. It accurately processes common Git commands but it won't actually touch the files on your computer. Feel free to experiment!"
  }
];

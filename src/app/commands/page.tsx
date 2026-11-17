"use client";

import { useState, useMemo } from "react";
import { gitCommands, GitCommand } from "@/data/commands";
import SmartSearch from "@/components/search/SmartSearch";
import CommandCard from "@/components/commands/CommandCard";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export default function CommandsPage() {
  const [query, setQuery] = useState("");

  // Search results are derived with useMemo
  const filteredCommands = useMemo(() => {
    if (!query.trim()) {
      return gitCommands;
    }

    const searchTerm = query.toLowerCase();

    // Fuzzy match scoring logic
    const scoredCommands = gitCommands.map((cmd) => {
      let score = 0;

      if (cmd.name.toLowerCase().includes(searchTerm)) score += 10;
      if (cmd.name.toLowerCase() === searchTerm) score += 20;
      if (cmd.intentTags.some((tag) => tag.toLowerCase().includes(searchTerm))) score += 8;
      if (cmd.keywords.some((kw) => kw.toLowerCase().includes(searchTerm))) score += 5;
      if (cmd.category.toLowerCase().includes(searchTerm)) score += 3;
      if (cmd.simpleExplanation.toLowerCase().includes(searchTerm)) score += 2;

      return { command: cmd, score };
    });

    return scoredCommands
      .filter((sc) => sc.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((sc) => sc.command);
  }, [query]);

  // Group commands by category
  const categories = useMemo(() => {
    return filteredCommands.reduce(
      (acc, cmd) => {
        if (!acc[cmd.category]) acc[cmd.category] = [];
        acc[cmd.category].push(cmd);
        return acc;
      },
      {} as Record<string, GitCommand[]>,
    );
  }, [filteredCommands]);

  const entries = Object.entries(categories);

  return (
    <>
      <Navbar />
      <main id="main" className="flex-1">
        <section className="page pt-16 pb-14 md:pt-24 md:pb-20 border-b border-rule">
          <h1>Command Library</h1>
          <p className="lead text-ink-2 mt-6 mb-10">
            Search for what you want to do, or browse the official Git commands organized by workflow.
          </p>
          <SmartSearch query={query} onQueryChange={setQuery} />
        </section>

        <div className="page grid gap-10 lg:grid-cols-12 pt-12 pb-[var(--section-gap)]">
          <nav aria-label="Categories" className="hidden lg:block lg:col-span-3">
            <ul className="sticky top-28 flex flex-col">
              {entries.map(([category, cmds]) => (
                <li key={category}>
                  <a href={`#${slug(category)}`} className="flex items-center justify-between h-10 px-3 rounded-input text-sm text-ink-2 hover:text-ink hover:bg-paper-2 transition-colors">
                    {category}
                    <span className="text-muted num">{cmds.length}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-9 min-w-0">
            <p className="text-sm text-muted mb-6" role="status">
              {query.trim() ? `${filteredCommands.length} of ${gitCommands.length} commands match “${query.trim()}”` : `${gitCommands.length} commands`}
            </p>

            {filteredCommands.length === 0 ? (
              <div className="py-16 border-t border-rule">
                <p className="text-title font-display text-ink">No commands found for your search.</p>
                <p className="text-ink-2 mt-3">Try searching for an intent like &quot;upload code&quot;.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-14">
                {entries.map(([category, cmds]) => (
                  <section key={category} id={slug(category)} aria-labelledby={`${slug(category)}-h`} className="scroll-mt-28">
                    <h2 id={`${slug(category)}-h`} className="text-[1.5rem] tracking-[-0.03em] pb-4 border-b border-rule-2 max-w-none">
                      {category}
                    </h2>
                    {cmds.map((cmd) => (
                      <CommandCard key={cmd.id} command={cmd} />
                    ))}
                  </section>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

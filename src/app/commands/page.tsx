"use client";

import { useState, useMemo } from "react";
import { gitCommands, GitCommand } from "@/data/commands";
import SmartSearch from "@/components/search/SmartSearch";
import CommandCard from "@/components/commands/CommandCard";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function CommandsPage() {
  const [query, setQuery] = useState("");

  // Search results are derived with useMemo
  // Avoided calling parent state updates from child useEffect to prevent infinite render loops
  const filteredCommands = useMemo(() => {
    if (!query.trim()) {
      return gitCommands;
    }

    const searchTerm = query.toLowerCase();
    
    // Fuzzy match scoring logic
    const scoredCommands = gitCommands.map(cmd => {
      let score = 0;
      
      if (cmd.name.toLowerCase().includes(searchTerm)) score += 10;
      if (cmd.name.toLowerCase() === searchTerm) score += 20;
      if (cmd.intentTags.some(tag => tag.toLowerCase().includes(searchTerm))) score += 8;
      if (cmd.keywords.some(kw => kw.toLowerCase().includes(searchTerm))) score += 5;
      if (cmd.category.toLowerCase().includes(searchTerm)) score += 3;
      if (cmd.simpleExplanation.toLowerCase().includes(searchTerm)) score += 2;

      return { command: cmd, score };
    });

    return scoredCommands
      .filter(sc => sc.score > 0)
      .sort((a, b) => b.score - a.score)
      .map(sc => sc.command);
  }, [query]);

  // Group commands by category
  const categories = useMemo(() => {
    const grouped = filteredCommands.reduce((acc, cmd) => {
      if (!acc[cmd.category]) acc[cmd.category] = [];
      acc[cmd.category].push(cmd);
      return acc;
    }, {} as Record<string, GitCommand[]>);

    return grouped;
  }, [filteredCommands]);

  return (
    <>
      <Navbar />
      <main className="flex-1 flex flex-col pt-10 pb-20">
        <div className="container mx-auto px-4 max-w-5xl">
          
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-extrabold font-mono mb-4 text-white">
              Command Library
            </h1>
            <p className="text-gray-400 max-w-xl mx-auto">
              Search for what you want to do, or browse the official Git commands organized by workflow.
            </p>
          </div>

          <div className="mb-16">
            <SmartSearch 
              query={query} 
              onQueryChange={setQuery} 
            />
          </div>

          {filteredCommands.length === 0 ? (
            <div className="text-center py-20 bg-[var(--color-terminal-bg)] border border-[#333] rounded-xl">
              <p className="text-gray-400 font-mono text-lg">No commands found for your search.</p>
              <p className="text-gray-500 mt-2 text-sm">Try searching for an intent like "upload code".</p>
            </div>
          ) : (
            <div className="space-y-16">
              {Object.entries(categories).map(([category, cmds]) => (
                <section key={category}>
                  <h2 className="text-2xl font-bold font-mono text-[var(--color-primary)] mb-6 flex items-center gap-4">
                    <span className="w-8 h-px bg-[var(--color-primary)]/50"></span>
                    {category}
                    <span className="flex-1 h-px bg-[#333]"></span>
                  </h2>
                  <div className="grid md:grid-cols-2 gap-6">
                    {cmds.map(cmd => (
                      <CommandCard key={cmd.id} command={cmd} />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}

        </div>
      </main>
      <Footer />
    </>
  );
}

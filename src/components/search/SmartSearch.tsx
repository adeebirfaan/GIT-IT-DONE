"use client";

import { useState, useEffect, useRef } from "react";
import { Search, Command, X } from "lucide-react";

interface SmartSearchProps {
  query: string;
  onQueryChange: (query: string) => void;
}

export default function SmartSearch({ query, onQueryChange }: SmartSearchProps) {
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Intent mappings for empty state suggestions
  const suggestions = [
    "upload code",
    "download project",
    "save changes",
    "check changes",
    "create branch"
  ];

  // Removed child-to-parent useEffect infinite loop.
  // Search results are derived with useMemo in the parent component instead!

  // Keyboard shortcut (Cmd/Ctrl + K) to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="relative w-full max-w-2xl mx-auto">
      <div className={`relative flex items-center bg-[var(--color-terminal-bg)] border rounded-lg transition-all duration-300 ${
        isFocused 
          ? "border-[var(--color-primary)] shadow-[0_0_15px_rgba(0,255,65,0.2)]" 
          : "border-[#333] hover:border-gray-500"
      }`}>
        <Search className={`absolute left-4 w-5 h-5 ${isFocused ? "text-[var(--color-primary)]" : "text-gray-400"}`} />
        
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder="Type a command or describe what you want to do..."
          className="w-full bg-transparent border-none py-4 pl-12 pr-12 text-white placeholder:text-gray-500 focus:outline-none focus:ring-0 font-mono text-sm"
        />

        {query ? (
          <button
            onClick={() => onQueryChange("")}
            className="absolute right-4 text-gray-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          <div className="absolute right-4 hidden sm:flex items-center gap-1 px-1.5 py-0.5 rounded border border-[#333] bg-black text-gray-500 text-xs font-mono">
            <Command className="w-3 h-3" />
            <span>K</span>
          </div>
        )}
      </div>

      {isFocused && !query && (
        <div className="absolute top-16 left-0 right-0 bg-[var(--color-terminal-bg)] border border-[#333] rounded-lg shadow-xl z-10 p-2 overflow-hidden animate-in fade-in slide-in-from-top-2">
          <div className="px-3 py-2 text-xs font-bold font-mono text-gray-500 uppercase tracking-wider">
            Did you mean?
          </div>
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              className="w-full text-left px-3 py-2 text-sm text-gray-300 hover:bg-[var(--color-primary)]/10 hover:text-[var(--color-primary)] rounded transition-colors font-mono"
              onMouseDown={(e) => {
                // Use onMouseDown to prevent onBlur from firing before click
                e.preventDefault();
                onQueryChange(suggestion);
              }}
            >
              "{suggestion}"
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

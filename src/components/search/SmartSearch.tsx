"use client";

import { useState, useEffect, useRef } from "react";
import { Search, X } from "lucide-react";

interface SmartSearchProps {
  query: string;
  onQueryChange: (query: string) => void;
}

export default function SmartSearch({ query, onQueryChange }: SmartSearchProps) {
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Intent mappings for empty state suggestions
  const suggestions = ["upload code", "download project", "save changes", "check changes", "create branch"];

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
    <div className="relative w-full">
      <label htmlFor="command-search" className="visually-hidden">
        Search commands
      </label>
      <div className="relative flex items-center max-w-2xl">
        <Search className={`absolute left-4 w-5 h-5 pointer-events-none ${isFocused ? "text-ink" : "text-muted"}`} aria-hidden="true" />
        <input
          id="command-search"
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder="Describe what you want to do, like “upload code”"
          autoComplete="off"
          className="w-full h-12 pl-12 pr-16 rounded-input border border-muted bg-paper-2 text-ink placeholder:text-muted outline-2 outline-transparent -outline-offset-2 focus-visible:outline-focus [&::-webkit-search-cancel-button]:hidden"
        />
        {query ? (
          <button type="button" onClick={() => onQueryChange("")} className="icon-btn absolute right-2" aria-label="Clear search">
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        ) : (
          <span className="kbd absolute right-4 hidden sm:inline-flex" aria-hidden="true">
            Ctrl K
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 mt-4">
        <span className="text-sm text-muted mr-1">Try</span>
        {suggestions.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            className="inline-flex items-center h-11 px-3.5 rounded-input border border-rule text-sm text-ink-2 hover:text-ink hover:border-rule-2 transition-colors"
            onMouseDown={(e) => {
              // Use onMouseDown to prevent onBlur from firing before click
              e.preventDefault();
              onQueryChange(suggestion);
            }}
            onClick={() => onQueryChange(suggestion)}
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
}

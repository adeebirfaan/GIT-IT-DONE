import Link from "next/link";
import { TerminalSquare } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-[var(--color-terminal-border)] bg-[var(--color-terminal-bg)] py-8 mt-auto">
      <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-2">
          <TerminalSquare className="w-5 h-5 text-[var(--color-primary)]" />
          <span className="font-mono text-sm font-semibold text-gray-300">
            Git_It_Done
          </span>
        </div>
        
        <p className="text-gray-500 text-sm font-mono text-center md:text-left">
          Built for beginners to practice Git safely. 
        </p>

        <div className="flex items-center gap-6 text-sm font-mono text-gray-400">
          <Link href="/commands" className="hover:text-[var(--color-primary)] transition-colors">Commands</Link>
          <Link href="/practice" className="hover:text-[var(--color-primary)] transition-colors">Practice</Link>
          <Link href="/faq" className="hover:text-[var(--color-primary)] transition-colors">FAQ</Link>
        </div>
      </div>
    </footer>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TerminalSquare, BookOpen as BookOpenIcon, Home, HelpCircle } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();

  const navLinks = [
    { name: "Home", href: "/", icon: Home },
    { name: "Commands", href: "/commands", icon: BookOpenIcon },
    { name: "Practice", href: "/practice", icon: TerminalSquare },
    { name: "FAQ", href: "/faq", icon: HelpCircle },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-[var(--color-terminal-border)] bg-[var(--color-background)]/80 backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="p-1.5 bg-[var(--color-terminal-border)] rounded-md group-hover:bg-[var(--color-primary)]/20 transition-colors">
            <TerminalSquare className="w-6 h-6 text-[var(--color-primary)]" />
          </div>
          <span className="font-mono text-xl font-bold tracking-tight text-white group-hover:text-[var(--color-primary)] transition-colors">
            Git_It_Done <span className="animate-pulse text-[var(--color-primary)]">_</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            const Icon = link.icon;
            return (
              <Link
                key={link.name}
                href={link.href}
                className={`flex items-center gap-2 px-4 py-2 rounded-md font-mono text-sm transition-all duration-200 ${
                  isActive
                    ? "bg-[var(--color-primary)]/10 text-[var(--color-primary)]"
                    : "text-gray-400 hover:text-white hover:bg-[var(--color-terminal-border)]"
                }`}
              >
                <Icon className="w-4 h-4" />
                {link.name}
              </Link>
            );
          })}
        </div>

        {/* Mobile menu could go here, but keeping it simple for MVP */}
        <div className="md:hidden flex items-center text-[var(--color-primary)]">
          <TerminalSquare className="w-6 h-6" />
        </div>
      </div>
    </nav>
  );
}

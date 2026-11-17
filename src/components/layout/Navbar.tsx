"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import LogoMark from "./LogoMark";

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Commands", href: "/commands" },
    { name: "Practice", href: "/practice" },
    { name: "FAQ", href: "/faq" },
  ];

  return (
    <header className="sticky top-0 z-[300] pt-3">
      <div className="page">
        <nav
          aria-label="Main"
          className="relative flex items-center justify-between gap-6 h-14 pl-5 pr-2 rounded-[14px] border border-rule bg-paper-2"
        >
          <Link href="/" aria-label="Git It Done, home" className="wordmark inline-flex items-center gap-2.5 text-[1.0625rem] rounded-chip">
            <LogoMark className="w-6 h-6 text-accent shrink-0" />
            <span>
              Git_It_Done<b>_</b>
            </span>
          </Link>

          <div className="flex items-center gap-1">
          <ul className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`inline-flex items-center h-10 px-4 rounded-input text-sm transition-colors ${
                      isActive ? "text-ink bg-paper-3" : "text-muted hover:text-ink hover:bg-paper-2"
                    }`}
                  >
                    {link.name}
                  </Link>
                </li>
              );
            })}
          </ul>

          <ThemeToggle className="md:ml-1" />

          <button
            type="button"
            className="icon-btn md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
          </button>
          </div>

          {open && (
            <ul id="mobile-nav" className="md:hidden absolute left-0 right-0 top-[calc(100%+8px)] p-2 rounded-[14px] border border-rule bg-paper-2">
              {navLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    aria-current={pathname === link.href ? "page" : undefined}
                    className={`flex items-center h-12 px-4 rounded-input ${pathname === link.href ? "text-ink bg-paper-3" : "text-ink-2"}`}
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </nav>
      </div>
    </header>
  );
}

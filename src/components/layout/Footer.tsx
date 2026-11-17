import Link from "next/link";
import { Globe } from "lucide-react";
import ScrambleText from "@/components/demo/ScrambleText";
import LogoMark from "./LogoMark";

function LinkedInIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
    </svg>
  );
}

function GitHubIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.4 1.2a11.5 11.5 0 0 1 6 0C17.3 4.6 18.3 5 18.3 5c.7 1.6.2 2.9.1 3.2.8.8 1.3 1.9 1.3 3.1 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3" />
    </svg>
  );
}

const learn = [
  { name: "Commands", href: "/commands" },
  { name: "Practice", href: "/practice" },
  { name: "FAQ", href: "/faq" },
];

const creator = [
  { name: "GitHub", href: "https://github.com/adeebirfaan", icon: GitHubIcon },
  { name: "LinkedIn", href: "https://www.linkedin.com/in/adeeb-irfaan", icon: LinkedInIcon },
  { name: "Website", href: "https://adeebirfaan.com/", icon: Globe },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-rule">
      <div className="page pt-14 pb-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-12">
          <div className="col-span-2 md:col-span-6 flex flex-col gap-4">
            <Link href="/" aria-label="Git It Done, home" className="wordmark self-start inline-flex items-center gap-3 text-[clamp(1.75rem,3.2vw,2.75rem)] leading-none tracking-[-0.04em] rounded-chip">
              <LogoMark className="w-[0.95em] h-[0.95em] text-accent shrink-0" />
              <span aria-hidden="true">
                <ScrambleText text="Git_It_Done" />
                <b>_</b>
              </span>
            </Link>
            <p className="text-muted text-sm max-w-[36ch]">Built for beginners to practice Git safely.</p>
          </div>

          <nav aria-label="Learn" className="md:col-span-3 md:col-start-8">
            <h2 className="font-body text-sm font-medium tracking-normal text-ink mb-4 max-w-none">Learn</h2>
            <ul className="flex flex-col gap-3 text-sm">
              {learn.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-ink-2 hover:text-accent transition-colors">
                    {l.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Creator" className="md:col-span-2 md:col-start-11">
            <h2 className="font-body text-sm font-medium tracking-normal text-ink mb-4 max-w-none">Creator</h2>
            <ul className="flex flex-col gap-3 text-sm">
              {creator.map((l) => (
                <li key={l.href}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-ink-2 hover:text-accent transition-colors">
                    <l.icon className="w-4 h-4 shrink-0" />
                    {l.name}
                    <span className="visually-hidden"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-14 pt-6 border-t border-rule flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-muted">
          <p>
            Made by{" "}
            <a href="https://adeebirfaan.com/" target="_blank" rel="noopener noreferrer" className="text-ink-2 hover:text-accent transition-colors">
              Adeeb Irfaan
            </a>
          </p>
          <p>
            <span className="num">{year}</span> Git It Done
          </p>
        </div>
      </div>
    </footer>
  );
}

import Link from "next/link";
import { Check } from "lucide-react";
import Workbench from "@/components/demo/Workbench";
import AsciiLog from "@/components/demo/AsciiLog";
import MatrixRain from "@/components/demo/MatrixRain";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CommandTour from "@/components/map/CommandTour";
import { missions } from "@/data/missions";

const compare = [
  {
    label: "What it is",
    git: "The time machine on your laptop. It's a tool you install that keeps track of every change you make to your code file-by-file.",
    github: "The cloud storage for Git. It's a website where you can upload your Git time machine so others can see it, download it, and collaborate.",
  },
  { label: "Where it lives", git: "Local", github: "Cloud" },
  { label: "How you use it", git: "Command line", github: "Website" },
  { label: "Who it's for", git: "Personal", github: "Collaborative" },
];

export default function Home() {
  return (
    <>
      <Navbar />
      <main id="main" className="flex-1">
        {/* Hero: the head, then the live workbench the ghost cursor plays */}
        <section className="relative isolate overflow-hidden pt-12 md:pt-16 pb-4">
          <MatrixRain className="absolute inset-0 -z-10 w-full h-full" />
          <div className="page flex flex-col items-center text-center">
            <h1 className="text-[clamp(2.5rem,4.4vw+0.5rem,4.5rem)] max-w-[16ch]">Watch every Git command move.</h1>
            <p className="lead text-ink-2 mt-6">A safe terminal that draws where every change goes.</p>
            <div className="flex flex-wrap justify-center gap-3 mt-9">
              <Link href="/practice" className="btn">
                Start practicing
              </Link>
              <Link href="/commands" className="btn btn--quiet">
                Explore commands
              </Link>
            </div>
          </div>
        </section>

        <section className="page pt-14 md:pt-20 pb-[var(--section-gap-s)]" aria-label="Live demo">
          <Workbench />
        </section>

        {/* Git or GitHub: the old tag strings, set as a comparison */}
        <section className="page py-[var(--section-gap-s)]" aria-labelledby="difference">
          <h2 id="difference">Git is local. GitHub is online.</h2>
          <div className="mt-10 grid gap-10 md:hidden">
            {(["git", "github"] as const).map((k) => (
              <div key={k}>
                <h3 className="pb-3 border-b border-rule-2">{k === "git" ? "Git" : "GitHub"}</h3>
                <dl>
                  {compare.map((row) => (
                    <div key={row.label} className="py-4 border-b border-rule">
                      <dt className="text-sm text-muted mb-1">{row.label}</dt>
                      <dd className="m-0 text-ink-2">{row[k]}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
          <div className="mt-14 hidden md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-rule-2">
                  <th scope="col" className="w-[22%] py-4 pr-6 font-normal text-sm text-muted">
                    <span className="visually-hidden">Question</span>
                  </th>
                  <th scope="col" className="w-[39%] py-4 pr-8 font-display text-title font-medium text-ink">Git</th>
                  <th scope="col" className="w-[39%] py-4 font-display text-title font-medium text-ink">GitHub</th>
                </tr>
              </thead>
              <tbody>
                {compare.map((row) => (
                  <tr key={row.label} className="border-b border-rule align-top">
                    <th scope="row" className="py-5 pr-6 font-normal text-sm text-muted">{row.label}</th>
                    <td className="py-5 pr-8 text-ink-2">{row.git}</td>
                    <td className="py-5 text-ink-2">{row.github}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* The map, command by command */}
        <section className="page py-[var(--section-gap)]" aria-labelledby="map">
          <div className="grid gap-6 lg:grid-cols-12 items-end mb-12">
            <h2 id="map" className="lg:col-span-7">Every command, drawn as a map</h2>
            <p className="lead text-ink-2 lg:col-span-5">Pick a command to see where your changes move.</p>
          </div>
          <CommandTour />
        </section>

        {/* The same history, as Git itself prints it */}
        <section className="page pb-[var(--section-gap)]" aria-labelledby="ascii">
          <h2 id="ascii">The same map, in plain text</h2>
          <p className="lead text-ink-2 mt-5 mb-12">
            Run <code className="cmd">git log --graph</code> and Git draws your branches with characters.
          </p>
          <div className="panel bg-dots px-5 py-6 md:px-10 md:py-10">
            <AsciiLog />
          </div>
        </section>

        {/* Missions, straight from the data */}
        <section className="page pb-[var(--section-gap)]" aria-labelledby="missions">
          <div className="grid gap-10 lg:grid-cols-12">
            <h2 id="missions" className="lg:col-span-4 lg:sticky lg:top-28 self-start">Three guided missions</h2>
            <ol className="lg:col-span-8 border-t border-rule">
              {missions.map((m, i) => {
                const title = m.title.replace(/^Mission \d+:\s*/, "");
                const cmds = Array.from(new Set(m.steps.map((s) => s.expectedCommands[0])));
                return (
                  <li key={m.id} className="border-b border-rule">
                    <Link href={`/practice?mission=${i + 1}`} className="group grid grid-cols-[3rem_minmax(0,1fr)] gap-x-4 py-8 rounded-input focus-visible:outline-offset-4">
                      <span className="font-display text-title text-muted group-hover:text-accent transition-colors" aria-hidden="true">
                        {i + 1}
                      </span>
                      <span className="flex flex-col gap-3">
                        <span className="font-display text-title text-ink tracking-[-0.03em]">{title}</span>
                        <span className="text-ink-2">{m.description}</span>
                        <span className="flex flex-wrap gap-2 mt-1">
                          {cmds.map((c) => (
                            <code key={c} className="cmd">
                              {c}
                            </code>
                          ))}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* Close: the action again, with the three promises */}
        <section className="bg-paper-2 bg-dots border-y border-rule" aria-labelledby="close">
          <div className="page grid gap-10 lg:grid-cols-12 items-center py-[var(--section-gap-s)]">
            <h2 id="close" className="lg:col-span-6 text-display-s">Practice. Understand.</h2>
            <div className="lg:col-span-5 lg:col-start-8 flex flex-col gap-8">
              <ul className="flex flex-col gap-4">
                {["100% safe browser-based simulator", "Layman explanations for every command", "Guided step-by-step missions"].map((t) => (
                  <li key={t} className="flex items-center gap-3 text-ink">
                    <Check className="w-5 h-5 text-accent shrink-0" aria-hidden="true" />
                    {t}
                  </li>
                ))}
              </ul>
              <Link href="/practice" className="btn self-start">
                Start practicing
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

import Link from "next/link";
import { TerminalSquare, BookOpen, Terminal, CheckCircle2, ChevronRight, Zap } from "lucide-react";
import Simulator from "@/components/terminal/Simulator";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="flex-1 flex flex-col pt-10 md:pt-20 pb-20">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center gap-12">
          
          {/* Hero Content */}
          <div className="flex-1 flex flex-col items-center md:items-start text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/20 text-[var(--color-primary)] text-sm font-mono tracking-tight mb-6">
              <Zap className="w-4 h-4" />
              <span>Safe learning environment</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 mt-2 leading-[1.1] text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-500">
              Git It Done.
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-400 mb-2 font-mono">
              Learn Git commands for GitHub in the easiest way possible.
            </p>
            <p className="text-lg text-[var(--color-primary)] mb-10 font-bold tracking-widest uppercase">
              Practice. Understand. 
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
              <Link 
                href="/practice" 
                className="w-full sm:w-auto px-8 py-4 bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-black font-bold font-mono rounded-lg flex items-center justify-center gap-2 transition-all hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(0,255,65,0.4)]"
              >
                <Terminal className="w-5 h-5" />
                Start Practicing
              </Link>
              
              <Link 
                href="/commands" 
                className="w-full sm:w-auto px-8 py-4 bg-transparent border border-[#333] hover:border-[var(--color-primary)] text-white hover:text-[var(--color-primary)] font-bold font-mono rounded-lg flex items-center justify-center gap-2 transition-all"
              >
                <BookOpen className="w-5 h-5" />
                Explore Commands
              </Link>
            </div>

            <div className="mt-12 space-y-4">
              <div className="flex items-center gap-3 text-gray-400 font-sans">
                <CheckCircle2 className="w-5 h-5 text-[var(--color-primary)]" />
                <p>100% safe browser-based simulator</p>
              </div>
              <div className="flex items-center gap-3 text-gray-400 font-sans">
                <CheckCircle2 className="w-5 h-5 text-[var(--color-primary)]" />
                <p>Layman explanations for every command</p>
              </div>
              <div className="flex items-center gap-3 text-gray-400 font-sans">
                <CheckCircle2 className="w-5 h-5 text-[var(--color-primary)]" />
                <p>Guided step-by-step missions</p>
              </div>
            </div>
          </div>

          {/* Hero Terminal Preview */}
          <div className="flex-1 w-full max-w-2xl relative group">
             {/* Glowing backdrop */}
             <div className="absolute -inset-1 bg-gradient-to-r from-[#00ff41]/20 to-[#00ff41]/5 rounded-xl blur-lg group-hover:blur-xl transition-all duration-500 opacity-70"></div>
             
             <div className="relative">
                <Simulator />
             </div>
             
             {/* Small badge overlay */}
             <div className="absolute -bottom-5 -right-5 md:-right-10 bg-[#1a1a1a] border border-[#333] p-4 rounded-xl shadow-2xl animate-bounce">
                <p className="text-[var(--color-primary)] font-mono text-sm font-bold flex items-center gap-2">
                   Try it! Type <code className="bg-black px-2 py-1 rounded border border-[#444]">git init</code>
                </p>
             </div>
          </div>

        </div>

        {/* Git vs GitHub simple section */}
        <div className="container mx-auto px-4 mt-32 md:mt-48 text-center max-w-4xl">
          <h2 className="text-3xl font-bold font-mono mb-12 text-white">
            Wait, what's the difference?
          </h2>
          
          <div className="grid md:grid-cols-2 gap-8 text-left">
            <div className="bg-[var(--color-terminal-bg)] border border-[#333] p-8 rounded-xl relative overflow-hidden group hover:border-[var(--color-primary)]/50 transition-colors">
              <div className="absolute top-0 left-0 w-1 h-full bg-blue-500 group-hover:bg-[var(--color-primary)] transition-colors"></div>
              <h3 className="text-2xl font-bold font-mono text-white mb-4">Git</h3>
              <p className="text-gray-400 leading-relaxed font-sans mb-4">
                The time machine on your laptop. It's a tool you install that keeps track of every change you make to your code file-by-file.
              </p>
              <div className="text-xs font-mono bg-black/50 p-2 rounded text-blue-400">Local • Command Line • Personal</div>
            </div>
            
            <div className="bg-[var(--color-terminal-bg)] border border-[#333] p-8 rounded-xl relative overflow-hidden group hover:border-[var(--color-primary)]/50 transition-colors">
              <div className="absolute top-0 left-0 w-1 h-full bg-purple-500 group-hover:bg-[var(--color-primary)] transition-colors"></div>
              <h3 className="text-2xl font-bold font-mono text-white mb-4">GitHub</h3>
              <p className="text-gray-400 leading-relaxed font-sans mb-4">
                The cloud storage for Git. It's a website where you can upload your Git time machine so others can see it, download it, and collaborate.
              </p>
              <div className="text-xs font-mono bg-black/50 p-2 rounded text-purple-400">Cloud • Website • Collaborative</div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

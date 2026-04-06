"use client";

import { useState } from "react";
import { faqs } from "@/data/faqs";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { ChevronDown, ChevronUp } from "lucide-react";

export default function FaqPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <>
      <Navbar />
      <main className="flex-1 flex flex-col pt-10 pb-20">
        <div className="container mx-auto px-4 max-w-3xl">
          
          <div className="text-center mb-16">
             <div className="inline-block px-3 py-1 bg-[var(--color-primary)]/10 text-[var(--color-primary)] font-mono text-sm tracking-widest uppercase mb-4 rounded border border-[var(--color-primary)]/20">
               Confusion Cleared
             </div>
             <h1 className="text-4xl md:text-5xl font-extrabold font-mono mb-4 text-white">
               Frequently Asked Questions
             </h1>
             <p className="text-gray-400">
               Git can be intimadating. We're here to break it down.
             </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => {
              const isOpen = openIndex === index;
              return (
                <div 
                  key={index} 
                  className={`border rounded-lg transition-colors overflow-hidden ${
                    isOpen ? "border-[var(--color-primary)]/50 bg-[var(--color-terminal-bg)]" : "border-[#333] bg-[var(--color-terminal-bg)] hover:border-gray-500"
                  }`}
                >
                  <button
                    className="w-full flex items-center justify-between p-6 text-left"
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                  >
                    <span className={`font-mono font-bold ${isOpen ? "text-[var(--color-primary)]" : "text-white"}`}>
                      {faq.question}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="w-5 h-5 text-[var(--color-primary)] shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-500 shrink-0" />
                    )}
                  </button>
                  
                  {isOpen && (
                    <div className="px-6 pb-6 text-gray-400 font-sans leading-relaxed animate-in fade-in slide-in-from-top-2">
                       {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>
      </main>
      <Footer />
    </>
  );
}

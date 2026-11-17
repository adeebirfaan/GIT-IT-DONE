"use client";

import { useState } from "react";
import { faqs } from "@/data/faqs";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Plus, Minus } from "lucide-react";

export default function FaqPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <>
      <Navbar />
      <main id="main" className="flex-1">
        <div className="page grid gap-12 lg:grid-cols-12 pt-16 md:pt-24 pb-[var(--section-gap)]">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <h1 className="text-display-s max-w-[14ch]">Frequently Asked Questions</h1>
              <p className="lead text-ink-2 mt-6">Git can be intimidating. We&apos;re here to break it down.</p>
            </div>
          </div>

          <div className="lg:col-span-7 border-t border-rule">
            {faqs.map((faq, index) => {
              const isOpen = openIndex === index;
              return (
                <div key={index} className="border-b border-rule">
                  <div className="flex items-center justify-between gap-6 py-5 cursor-pointer group" onClick={() => setOpenIndex(isOpen ? null : index)}>
                    <h2 id={`faq-q-${index}`} className="text-[1.25rem] tracking-[-0.02em] max-w-none text-ink group-hover:text-accent transition-colors">
                      {faq.question}
                    </h2>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`faq-a-${index}`}
                      aria-labelledby={`faq-q-${index}`}
                      className="icon-btn icon-btn--lg shrink-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenIndex(isOpen ? null : index);
                      }}
                    >
                      {isOpen ? <Minus className="w-5 h-5" aria-hidden="true" /> : <Plus className="w-5 h-5" aria-hidden="true" />}
                    </button>
                  </div>
                  <div id={`faq-a-${index}`} role="region" aria-labelledby={`faq-q-${index}`} hidden={!isOpen} className="pb-7 pr-12">
                    <p className="text-ink-2 leading-[1.65]">{faq.answer}</p>
                  </div>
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

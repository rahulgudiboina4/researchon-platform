'use client';

import React, { useState } from 'react';
import { Presentation, Sparkles, FileDown, Layers, HelpCircle, ArrowRight, Play } from 'lucide-react';
import { api } from '@/services/api';
import { useUI } from '@/app/layout';

export default function PresentationGenerator() {
  const uiContext = useUI();
  const [title, setTitle] = useState('ReseArchon AI: Intelligent Research Lifecycle Platform');
  const [techStack, setTechStack] = useState('Next.js, Spring Boot 3, FastAPI, Python, PostgreSQL');
  const [abstract, setAbstract] = useState('A Next.js, Spring Boot, and FastAPI platform for managing academic research lifecycle operations and detecting similarity duplicates.');
  const [loading, setLoading] = useState(false);
  const [pptData, setPptData] = useState<any | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setLoading(true);
    try {
      const data = await api.generatePresentation({ title, techStack, abstract });
      setPptData(data);
      setActiveSlide(0);
      uiContext.addNotification("Academic PowerPoint outline generated!");
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPptx = () => {
    if (!pptData) return;
    uiContext.addNotification(`Packaging slide assets... Downloading "${title.replace(/\s+/g, '_')}_Deck.pptx"`);
  };

  return (
    <div className="flex flex-col gap-6 animate-slide-up h-full">
      <div className="border-b border-border-light dark:border-border-dark pb-4">
        <h2 className="font-display font-extrabold text-2xl tracking-tight flex items-center gap-2">
          <Presentation className="w-6 h-6 text-brand-500" />
          AI Presentation & Poster Generator
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Generate IEEE-compliant academic slideshow outlines, poster layouts, and flowcharts directly from your project title and tech stack.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Form Inputs */}
        <div className="glass-card p-6 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4">
          <h3 className="font-semibold text-sm border-b border-border-light dark:border-border-dark pb-2">Presentation Inputs</h3>
          
          <form onSubmit={handleGenerate} className="flex flex-col gap-4 text-xs">
            <div className="flex flex-col gap-1.5">
              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Project / Thesis Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-slate-900 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-brand-500"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Technology Stack</label>
              <input
                type="text"
                value={techStack}
                onChange={(e) => setTechStack(e.target.value)}
                className="w-full bg-slate-900 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-brand-500"
                placeholder="Next.js, Python, PostgreSQL"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Project Abstract</label>
              <textarea
                value={abstract}
                onChange={(e) => setAbstract(e.target.value)}
                className="w-full bg-slate-900 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-brand-500 h-24 resize-none leading-relaxed"
                placeholder="Paste your Capstone research abstract here..."
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl shadow-lg flex items-center justify-center gap-1.5 transition"
            >
              <Sparkles className="w-4 h-4 text-white" />
              {loading ? 'Synthesizing slides outlines...' : 'Generate Slide Deck'}
            </button>
          </form>
        </div>

        {/* Slides Preview Workspace */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          {pptData ? (
            <div className="flex flex-col gap-4 animate-fade-in">
              {/* Slide Screen Frame */}
              <div className="glass-card rounded-2xl border border-border-light dark:border-border-dark overflow-hidden bg-slate-950 p-8 min-h-[300px] flex flex-col justify-between relative shadow-2xl">
                <div className="absolute top-3 left-3">
                  <span className="px-2 py-0.5 rounded bg-white/5 border border-white/5 text-[9px] uppercase font-bold text-slate-500">
                    Slide {activeSlide + 1} of {pptData.slides?.length || 0}
                  </span>
                </div>
                
                <div className="flex flex-col gap-4 mt-4">
                  <h4 className="font-display font-black text-lg text-white border-b border-white/5 pb-2">
                    {pptData.slides[activeSlide]?.title}
                  </h4>
                  <ul className="list-disc pl-5 flex flex-col gap-2.5 text-xs text-slate-300">
                    {pptData.slides[activeSlide]?.bullets.map((b: string, i: number) => (
                      <li key={i} className="leading-relaxed">{b}</li>
                    ))}
                  </ul>
                </div>

                <div className="flex justify-between items-center mt-6 pt-4 border-t border-white/5">
                  <div className="flex gap-2">
                    <button
                      onClick={() => setActiveSlide(prev => Math.max(0, prev - 1))}
                      disabled={activeSlide === 0}
                      className="px-2.5 py-1 bg-white/5 hover:bg-white/10 rounded text-[10px] text-slate-400 disabled:opacity-30"
                    >
                      &larr; Prev
                    </button>
                    <button
                      onClick={() => setActiveSlide(prev => Math.min((pptData.slides?.length || 1) - 1, prev + 1))}
                      disabled={activeSlide === (pptData.slides?.length || 1) - 1}
                      className="px-2.5 py-1 bg-white/5 hover:bg-white/10 rounded text-[10px] text-slate-400 disabled:opacity-30"
                    >
                      Next &rarr;
                    </button>
                  </div>
                  <button
                    onClick={handleDownloadPptx}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-600 hover:bg-brand-500 rounded-lg text-[10px] font-bold text-white shadow"
                  >
                    <FileDown className="w-3.5 h-3.5" /> Export PPTX
                  </button>
                </div>
              </div>

              {/* Speaker Notes and Flowcharts split */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                <div className="glass-card p-5 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-2 bg-slate-900/40">
                  <span className="font-bold uppercase text-[9px] text-slate-400 tracking-wider">Speaker Notes (Active Slide)</span>
                  <p className="text-slate-500 dark:text-slate-400 leading-relaxed font-sans">
                    {pptData.slides[activeSlide]?.speakerNotes}
                  </p>
                </div>
                <div className="glass-card p-5 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-2 bg-slate-900/40">
                  <span className="font-bold uppercase text-[9px] text-slate-400 tracking-wider">Architecture Flow Pipeline</span>
                  <pre className="p-2.5 bg-slate-950 border border-white/5 rounded-xl font-mono text-[9px] text-slate-400 overflow-x-auto">
                    {pptData.diagramFlow}
                  </pre>
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-card rounded-2xl border border-border-light dark:border-border-dark h-[400px] flex flex-col items-center justify-center text-center text-slate-500 leading-relaxed p-8">
              <HelpCircle className="w-8 h-8 text-slate-500 mb-2" />
              <p className="max-w-md">Input your research details and click "Generate Slide Deck" to compile structural slideshow outlines, speaker guides, and architecture layouts.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

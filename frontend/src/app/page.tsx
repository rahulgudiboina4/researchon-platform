'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Sparkles, BrainCircuit, Network, BookMarked, Landmark, CheckCircle, ChevronDown, ArrowRight, Github } from 'lucide-react';

export default function LandingPage() {
  const router = useRouter();
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const stats = [
    { label: "Duplicate Projects Avoided", val: "100%" },
    { label: "Faster Literature Summaries", val: "5.4x" },
    { label: "Acceptance Rate Improvement", val: "+34%" },
    { label: "Department Projects Completed", val: "140+" }
  ];

  const features = [
    {
      icon: <BrainCircuit className="w-6 h-6 text-violet-500" />,
      title: "Semantic Proposal Matching",
      desc: "Uses advanced transformers to compare incoming draft abstracts with indexed databases, computing precise novelty percentages to filter duplicates."
    },
    {
      icon: <Network className="w-6 h-6 text-blue-500" />,
      title: "Dynamic Knowledge Graphs",
      desc: "Automatically maps and indexes nodes linking students, guides, datasets, technologies, and journals for semantic research search capability."
    },
    {
      icon: <BookMarked className="w-6 h-6 text-pink-500" />,
      title: "Citation & Literature Intelligence",
      desc: "Instantly reviews reference formats, detects outdated research publications, highlights missing datasets, and recommends replacement citations."
    },
    {
      icon: <Landmark className="w-6 h-6 text-emerald-500" />,
      title: "Publication Readiness Predictor",
      desc: "Evaluates manuscript composition stats—such as experiment ratios, structural word count, and baseline metrics—to predict acceptance likelihood."
    }
  ];

  const faqs = [
    { q: "How does the Semantic Duplicate Detector operate?", a: "Instead of simplistic keyword matching, ReseArchon maps proposal text into high-dimensional space using vector similarity. It compares abstracts against stored research records to check for semantic overlap." },
    { q: "Can we connect external APIs for the chatbot companion?", a: "Yes. The backend architecture accepts environment parameters (like GEMINI_API_KEY) to activate live LLM inference, falling back to a structured local advice engine." },
    { q: "What university user roles are supported?", a: "ReseArchon coordinates five distinct user scopes: Student, Faculty, Guide, Coordinator, and Admin, each with customized dashboards and action parameters." }
  ];

  return (
    <div className="flex-1 bg-[#030712] text-slate-100 min-h-screen flex flex-col bg-grid-pattern relative overflow-x-hidden">
      {/* Background Ambient Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-brand-500/10 blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-blue-500/10 blur-[180px] pointer-events-none" />

      {/* Top Header */}
      <header className="w-full max-w-7xl mx-auto h-20 px-6 flex items-center justify-between border-b border-white/5 relative z-10 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-indigo-400 flex items-center justify-center shadow-lg">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-display font-bold text-lg tracking-wide text-white">ReseArchon AI</span>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => router.push('/login')} 
            className="px-4 py-2 rounded-lg text-sm font-semibold border border-white/10 hover:bg-white/5 transition"
          >
            Access Platform
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-5xl mx-auto px-6 py-20 text-center relative z-10 flex flex-col items-center gap-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-semibold uppercase tracking-wider"
        >
          <Sparkles className="w-3.5 h-3.5" /> Introducing ReseArchon AI v1.0
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="font-display font-extrabold text-5xl md:text-6xl tracking-tight leading-[1.1] max-w-4xl text-white"
        >
          The Intelligent Research <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 via-indigo-400 to-blue-500">
            Lifecycle Management Platform
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-slate-400 text-base md:text-lg max-w-2xl leading-relaxed"
        >
          Accelerate publication pipelines. Avoid duplication with semantic vector checks, build structured literature matrices, map department collaboration graphs, and track contribution metrics.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex items-center gap-4 mt-4"
        >
          <button
            onClick={() => router.push('/login')}
            className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-sm font-bold shadow-lg shadow-brand-500/20 transition-all transform hover:scale-[1.02]"
          >
            Launch Workspace <ArrowRight className="w-4.5 h-4.5" />
          </button>
        </motion.div>
      </section>

      {/* Metrics Banner */}
      <section className="w-full max-w-6xl mx-auto px-6 py-12 relative z-10 border-y border-white/5 bg-white/[0.01] backdrop-filter backdrop-blur-md rounded-2xl mb-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {stats.map((s, idx) => (
            <div key={idx} className="flex flex-col gap-1">
              <span className="font-display font-extrabold text-3xl md:text-4xl text-brand-400">{s.val}</span>
              <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section className="w-full max-w-6xl mx-auto px-6 py-16 relative z-10 flex flex-col gap-12 mb-16">
        <div className="text-center flex flex-col gap-2">
          <h2 className="font-display font-extrabold text-3xl text-white">Equipped with Research-Specific AI</h2>
          <p className="text-slate-400 text-sm max-w-md mx-auto">Skip manual verification. Let automated models audit text composition and lineage.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((f, idx) => (
            <div key={idx} className="glass-card bg-white/[0.02] border border-white/5 p-6 rounded-2xl hover:border-white/10 transition flex gap-4">
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5 h-fit shrink-0">
                {f.icon}
              </div>
              <div className="flex flex-col gap-2">
                <h3 className="font-semibold text-lg text-white">{f.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="w-full max-w-3xl mx-auto px-6 py-16 relative z-10 flex flex-col gap-8 mb-24">
        <h2 className="font-display font-extrabold text-2xl text-center text-white">Frequently Asked Questions</h2>
        <div className="flex flex-col gap-4">
          {faqs.map((f, idx) => (
            <div 
              key={idx} 
              className="glass-card border border-white/5 bg-white/[0.01] rounded-xl overflow-hidden transition cursor-pointer"
              onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
            >
              <div className="p-4 flex items-center justify-between">
                <span className="font-semibold text-sm text-white">{f.q}</span>
                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${activeFaq === idx ? 'transform rotate-180' : ''}`} />
              </div>
              {activeFaq === idx && (
                <div className="px-4 pb-4 pt-1 border-t border-white/5 text-xs text-slate-400 leading-relaxed animate-fade-in">
                  {f.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-8 border-t border-white/5 relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-white/5 flex items-center justify-center">
            <Sparkles className="w-3 h-3 text-brand-400" />
          </div>
          <span>&copy; {new Date().getFullYear()} ReseArchon AI. Final Year Capstone Project.</span>
        </div>
        <div className="flex items-center gap-4">
          <a href="#" className="hover:text-slate-300 transition">IEEE Publication Blueprint</a>
          <a href="#" className="hover:text-slate-300 transition">API Documentation</a>
        </div>
      </footer>
    </div>
  );
}

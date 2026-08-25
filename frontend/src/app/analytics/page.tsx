'use client';

import React from 'react';
import { BarChart3, Activity, Clock, FileText, CheckCircle2, TrendingUp, Sparkles } from 'lucide-react';
import { useUI } from '@/app/layout';

export default function ResearchAnalytics() {
  const uiContext = useUI();

  // Mock heatmap database (28 cells)
  const heatmapCells = Array.from({ length: 28 }, (_, i) => {
    const weights = [0, 1, 2, 4, 1, 0, 3, 2, 4, 0, 1, 2, 3, 0, 2, 1, 4, 0, 1, 3, 2, 0, 4, 1, 2, 3, 0, 2];
    return weights[i % weights.length];
  });

  const getHeatmapColor = (weight: number) => {
    switch (weight) {
      case 4: return 'bg-emerald-500 shadow-sm shadow-emerald-500/20'; // Highly active
      case 3: return 'bg-emerald-600/80';
      case 2: return 'bg-emerald-700/60';
      case 1: return 'bg-emerald-800/30';
      default: return 'bg-slate-900 border border-white/5'; // Inactive
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-slide-up h-full">
      <div className="border-b border-border-light dark:border-border-dark pb-4">
        <h2 className="font-display font-extrabold text-2xl tracking-tight flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-brand-500" />
          Research Analytics & Productivity
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Monitor your research timelines, writing milestones, reading hour sessions, and AI assistant utilization metrics.
        </p>
      </div>

      {/* Analytics Counters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Overall Progress Index', value: '78.4%', subtitle: 'Ahead of deadline schedule', icon: <TrendingUp className="w-5 h-5 text-emerald-500" /> },
          { label: 'Academic Reading Hours', value: '42.5 hrs', subtitle: 'Average 6.2h / week', icon: <Clock className="w-5 h-5 text-brand-500" /> },
          { label: 'Completed Manuscripts', value: '3 Papers', subtitle: 'Target: 4 publications', icon: <FileText className="w-5 h-5 text-blue-500" /> },
          { label: 'AI Optimization Ratio', value: '91.0%', subtitle: 'High drafting quality', icon: <Sparkles className="w-5 h-5 text-violet-500" /> }
        ].map((widget, idx) => (
          <div key={idx} className="glass-card p-5 rounded-2xl border border-border-light dark:border-border-dark flex justify-between items-start gap-4">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{widget.label}</span>
              <strong className="text-2xl font-display font-black">{widget.value}</strong>
              <span className="text-[9px] text-slate-500">{widget.subtitle}</span>
            </div>
            <div className="p-2 bg-slate-900 border border-white/5 rounded-xl">
              {widget.icon}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* GitHub-style Reading Activity Heatmap */}
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4">
          <h3 className="font-semibold text-sm border-b border-border-light dark:border-border-dark pb-2">Academic Activity Matrix (Last 4 Weeks)</h3>
          <p className="text-xs text-slate-400">Heatmap tracking daily bibliography additions, rephrase revisions, and comment entries.</p>
          
          <div className="flex flex-wrap gap-2.5 mt-2 max-w-lg">
            {heatmapCells.map((weight, i) => (
              <div
                key={i}
                className={`w-6.5 h-6.5 rounded ${getHeatmapColor(weight)} transition-all hover:scale-110 cursor-pointer`}
                title={`Day ${i + 1}: Activity Level ${weight}`}
              />
            ))}
          </div>

          <div className="flex items-center gap-4 mt-2 text-[10px] text-slate-500">
            <span>Less</span>
            <div className="flex gap-1.5">
              <div className="w-3.5 h-3.5 rounded bg-slate-950 border border-white/5" />
              <div className="w-3.5 h-3.5 rounded bg-emerald-800/30" />
              <div className="w-3.5 h-3.5 rounded bg-emerald-700/60" />
              <div className="w-3.5 h-3.5 rounded bg-emerald-600/80" />
              <div className="w-3.5 h-3.5 rounded bg-emerald-500" />
            </div>
            <span>More</span>
          </div>
        </div>

        {/* Weekly Utilization timeline */}
        <div className="glass-card p-6 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4 text-xs">
          <h3 className="font-semibold text-sm border-b border-border-light dark:border-border-dark pb-2">Weekly Activity Waves</h3>
          
          <div className="flex flex-col gap-3">
            {[
              { day: 'Mon', hours: '6.4h', progress: 85 },
              { day: 'Tue', hours: '4.2h', progress: 55 },
              { day: 'Wed', hours: '7.8h', progress: 95 },
              { day: 'Thu', hours: '5.0h', progress: 70 },
              { day: 'Fri', hours: '3.1h', progress: 45 },
              { day: 'Sat', hours: '2.0h', progress: 25 },
              { day: 'Sun', hours: '1.2h', progress: 15 }
            ].map((d, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <span className="w-8 font-bold text-slate-400">{d.day}</span>
                <div className="flex-grow">
                  <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                    <div className="bg-brand-500 h-full rounded-full" style={{ width: `${d.progress}%` }} />
                  </div>
                </div>
                <span className="font-bold text-slate-700 dark:text-slate-300 w-10 text-right">{d.hours}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

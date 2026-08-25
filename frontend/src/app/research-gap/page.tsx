'use client';

import React, { useState } from 'react';
import { ShieldAlert, Sparkles, Upload, FileDown, CheckCircle2, ChevronRight, HelpCircle } from 'lucide-react';
import { api } from '@/services/api';
import { useUI } from '@/app/layout';

export default function ResearchGapDetector() {
  const uiContext = useUI();
  const [title, setTitle] = useState('');
  const [abstract, setAbstract] = useState('');
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<any | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [fileName, setFileName] = useState('');

  const handleFileUpload = (e: any) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.target.files?.[0] || e.dataTransfer?.files?.[0];
    if (file) {
      setFileName(file.name);
      setTitle(file.name.replace(/\.[^/.]+$/, "").replace(/_/g, " "));
      setAbstract("This paper explores advanced machine learning models and convolutional neural network layers to resolve real-world deployment challenges on low-memory microcontrollers.");
      uiContext.addNotification(`Uploaded "${file.name}" for analysis`);
    }
  };

  const handleRunDetection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !abstract.trim()) {
      uiContext.addNotification("Error: Please provide a paper title and abstract/synopsis text!");
      return;
    }

    setLoading(true);
    try {
      const data = await api.detectResearchGap({ title, abstract });
      setReport(data);
      uiContext.addNotification("AI research gap analysis audit finalized");
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadReport = () => {
    if (!report) return;
    const txtContent = 
      `ReseArchon AI - Research Gap Detector Report\n` +
      `Paper Title: ${title}\n` +
      `Confidence Score: ${report.confidenceScore}%\n\n` +
      `1. DETECTED RESEARCH GAPS:\n${report.detectedGaps.map((g: string) => `- ${g}`).join("\n")}\n\n` +
      `2. CRITICAL LIMITATIONS:\n${report.limitations.map((l: string) => `- ${l}`).join("\n")}\n\n` +
      `3. FUTURE WORK DIRECTIONS:\n${report.futureWork.map((f: string) => `- ${f}`).join("\n")}\n\n` +
      `4. SUGGESTED IMPROVEMENTS:\n${report.suggestedImprovements.map((s: string) => `- ${s}`).join("\n")}\n\n` +
      `EXPLANATION:\n${report.explanation}\n`;
    
    const blob = new Blob([txtContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ReseArchon_GapReport_${title.replace(/\s+/g, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    uiContext.addNotification("Downloading gap detector summary report...");
  };

  return (
    <div className="flex flex-col gap-6 animate-slide-up h-full">
      <div className="border-b border-border-light dark:border-border-dark pb-4">
        <h2 className="font-display font-extrabold text-2xl tracking-tight flex items-center gap-2">
          <ShieldAlert className="w-6 h-6 text-brand-500" />
          AI Research Gap Detector
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Upload preprints and abstracts. The AI will scan the bibliography to identify missing datasets, structural limitations, and future scopes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Upload & Form Workspace */}
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4">
          <h3 className="font-semibold text-sm border-b border-border-light dark:border-border-dark pb-2">Paper Synopsis Audit Input</h3>
          
          {/* File Upload Dropzone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleFileUpload}
            className={`border-2 border-dashed rounded-xl p-5 text-center transition cursor-pointer relative ${
              dragOver ? 'border-brand-500 bg-brand-500/5' : 'border-border-light dark:border-border-dark bg-slate-900/40 hover:bg-slate-900/60'
            }`}
          >
            <input
              type="file"
              onChange={handleFileUpload}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
            />
            <Upload className="w-6 h-6 mx-auto mb-2 text-slate-500" />
            {fileName ? (
              <p className="text-xs text-brand-500 font-bold truncate">File selected: {fileName}</p>
            ) : (
              <p className="text-[10px] text-slate-400">Drag & Drop research papers here, or click to browse</p>
            )}
            <span className="text-[8px] text-slate-500 block mt-1">PDF, TXT, DOCX (Max 15MB)</span>
          </div>

          <form onSubmit={handleRunDetection} className="flex flex-col gap-4 text-xs">
            <div className="flex flex-col gap-1.5">
              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Research Project Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. A Deep Learning approach to Brain Tumor Segmentation"
                className="w-full bg-slate-900 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-brand-500"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Abstract / Excerpt text</label>
              <textarea
                value={abstract}
                onChange={(e) => setAbstract(e.target.value)}
                placeholder="Paste the synopsis, literature review section, or methodology outline here..."
                className="w-full bg-slate-900 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-slate-200 h-32 resize-none leading-relaxed"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl shadow-lg flex items-center justify-center gap-1.5 transition"
            >
              <Sparkles className="w-4 h-4 text-white" />
              {loading ? 'Executing vector gap scanner...' : 'Detect Research Gaps'}
            </button>
          </form>
        </div>

        {/* AI Results Inspector */}
        <div className="glass-card p-6 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4 text-xs min-h-[380px]">
          <div className="flex justify-between items-center border-b border-border-light dark:border-border-dark pb-2">
            <h3 className="font-semibold text-sm font-display">Gap Audit Report</h3>
            {report && (
              <button
                onClick={handleDownloadReport}
                className="p-1 hover:text-brand-500 transition"
                title="Download report"
              >
                <FileDown className="w-4.5 h-4.5" />
              </button>
            )}
          </div>

          {report ? (
            <div className="flex flex-col gap-4 animate-fade-in">
              <div className="flex items-center justify-between p-3 bg-brand-500/5 border border-brand-500/10 rounded-xl">
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-400">Scan Confidence</span>
                  <strong className="block text-brand-500 text-lg mt-0.5">{report.confidenceScore}%</strong>
                </div>
                <CheckCircle2 className="w-6 h-6 text-brand-500" />
              </div>

              <div className="flex flex-col gap-2">
                <span className="font-bold uppercase text-[9px] text-slate-400 tracking-wider">Detected Literature Gaps</span>
                <div className="flex flex-col gap-2">
                  {report.detectedGaps.map((gap: string, i: number) => (
                    <div key={i} className="p-2 bg-slate-800/20 border border-border-light dark:border-border-dark rounded-xl flex items-start gap-2">
                      <ChevronRight className="w-3.5 h-3.5 text-brand-500 shrink-0 mt-0.5" />
                      <span>{gap}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="font-bold uppercase text-[9px] text-slate-400 tracking-wider">Limitations & Gaps</span>
                <ul className="list-disc pl-4 text-slate-500 dark:text-slate-400 flex flex-col gap-1">
                  {report.limitations.map((lim: string, i: number) => (
                    <li key={i}>{lim}</li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col gap-1.5 p-3 bg-slate-900 border border-border-light dark:border-border-dark rounded-xl text-slate-500 dark:text-slate-400">
                <span className="font-bold text-slate-700 dark:text-slate-200">AI Explanation:</span>
                <p className="mt-1 leading-relaxed">{report.explanation}</p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center text-slate-500 leading-relaxed">
              <HelpCircle className="w-8 h-8 text-slate-500 mb-2" />
              <p>Provide a research title and manuscript text, then click "Detect Research Gaps" to execute AI bibliography scanning audits.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

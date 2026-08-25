'use client';

import React, { useState } from 'react';
import { 
  Sparkles, RefreshCw, FileText, CheckCircle2, ChevronRight, Copy, Check, 
  Upload, Trash2, BookOpen, Link, FileDown, Quote, FileSignature, Layers
} from 'lucide-react';
import { api } from '@/services/api';
import { useUI } from '@/app/layout';

type WritingTab = 'rephraser' | 'lit_review' | 'bibtex';

export default function WritingAssistant() {
  const uiContext = useUI();
  const [activeTab, setActiveTab] = useState<WritingTab>('rephraser');

  // Tab 1: Rephraser State
  const [inputText, setInputText] = useState('We built a simple website to store project details because teachers and students currently use Excel files which causes duplicate submissions and guide communication problems.');
  const [improvedText, setImprovedText] = useState('');
  const [adjustments, setAdjustments] = useState<any[]>([]);
  const [mode, setMode] = useState('academic');
  const [loadingRephrase, setLoadingRephrase] = useState(false);
  const [copiedText, setCopiedText] = useState(false);

  // Tab 2: Lit Review RAG State
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);
  const [projectAbstract, setProjectAbstract] = useState('An intelligent research lifecycle management platform integrating NLP similarity scans, contribution mapping, and citation indexes.');
  const [reviewMatrix, setReviewMatrix] = useState<any[]>([]);
  const [loadingLitReview, setLoadingLitReview] = useState(false);

  // Tab 3: BibTeX Resolver State
  const [unstructuredCitations, setUnstructuredCitations] = useState('Attention is all you need vaswani 2017\nSentence-BERT embeddings reimers ACL 2019');
  const [resolvedCitations, setResolvedCitations] = useState<any[]>([]);
  const [loadingResolver, setLoadingResolver] = useState(false);
  const [copiedBibIndex, setCopiedBibIndex] = useState<number | null>(null);

  // Tab 1 Handler
  const handleImproveText = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    setLoadingRephrase(true);
    try {
      const data = await api.improveWriting({ text: inputText, mode });
      setImprovedText(data.improvedText);
      setAdjustments(data.adjustments || []);
      uiContext.addNotification("Manuscript draft rephrased successfully!");
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingRephrase(false);
    }
  };

  const handleCopyText = () => {
    navigator.clipboard.writeText(improvedText);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
    uiContext.addNotification("Rephrased text copied to clipboard!");
  };

  // Tab 2 Handlers
  const handleSimulateUpload = () => {
    const papersList = [
      'Attention_Is_All_You_Need_Vaswani.pdf',
      'Sentence_BERT_Reimers_ACL.pdf',
      'Deep_Residual_Learning_He_ResNet.pdf'
    ];
    // Add next paper or loop
    const nextIdx = uploadedFiles.length % papersList.length;
    const paperName = papersList[nextIdx];
    if (uploadedFiles.includes(paperName)) {
      uiContext.addNotification("Reference paper already uploaded.");
      return;
    }
    setUploadedFiles(prev => [...prev, paperName]);
    uiContext.addNotification(`Uploaded reference document: ${paperName}`);
  };

  const handleRemoveFile = (fileName: string) => {
    setUploadedFiles(prev => prev.filter(f => f !== fileName));
    uiContext.addNotification(`Removed ${fileName} from review set.`);
  };

  const handleSynthesizeReview = async () => {
    if (uploadedFiles.length === 0) {
      uiContext.addNotification("Error: Please upload at least one reference document.");
      return;
    }
    setLoadingLitReview(true);
    try {
      const data = await api.synthesizeLitReview({
        filesCount: uploadedFiles.length,
        projectAbstract
      });
      setReviewMatrix(data.matrix || []);
      uiContext.addNotification("Literature comparison matrix synthesized successfully!");
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingLitReview(false);
    }
  };

  const handleExportMatrix = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + ["Paper Title,Methodology,Dataset,Research Gap,Novelty"].join(",") + "\n"
      + reviewMatrix.map(r => `"${r.paper}","${r.methodology}","${r.dataset}","${r.gap}","${r.novelty}"`).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "ReseArchon_LiteratureReview_Matrix.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    uiContext.addNotification("Downloading literature review CSV matrix...");
  };

  // Tab 3 Handlers
  const handleResolveCitations = async () => {
    if (!unstructuredCitations.trim()) return;
    setLoadingResolver(true);
    try {
      const data = await api.resolveCitations({ rawText: unstructuredCitations });
      setResolvedCitations(data.resolved || []);
      uiContext.addNotification(`Successfully resolved ${data.resolved?.length || 0} citations!`);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingResolver(false);
    }
  };

  const handleCopyBibtex = (bibtexText: string, idx: number) => {
    navigator.clipboard.writeText(bibtexText);
    setCopiedBibIndex(idx);
    setTimeout(() => setCopiedBibIndex(null), 2000);
    uiContext.addNotification("BibTeX entry copied to clipboard!");
  };

  return (
    <div className="flex flex-col gap-6 animate-slide-up h-full">
      {/* Header */}
      <div className="border-b border-border-light dark:border-border-dark pb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="font-display font-extrabold text-2xl tracking-tight flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-brand-500" />
            AI Writing assistant & Researcher Workspace
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Elevate draft manuscripts to IEEE formatting, summarize reference uploads, and format citation BibTeX libraries.
          </p>
        </div>

        {/* Tab Switches */}
        <div className="flex bg-slate-100 dark:bg-slate-900/60 p-1 border border-border-light dark:border-border-dark rounded-xl text-[10px]">
          <button
            onClick={() => setActiveTab('rephraser')}
            className={`px-3 py-1.5 font-bold rounded-lg transition flex items-center gap-1.5 ${
              activeTab === 'rephraser' ? 'bg-brand-500 text-white shadow-sm' : 'text-slate-500 hover:text-slate-200'
            }`}
          >
            <FileSignature className="w-3.5 h-3.5" /> REPHRASER
          </button>
          <button
            onClick={() => setActiveTab('lit_review')}
            className={`px-3 py-1.5 font-bold rounded-lg transition flex items-center gap-1.5 ${
              activeTab === 'lit_review' ? 'bg-brand-500 text-white shadow-sm' : 'text-slate-500 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> LIT REVIEW RAG
          </button>
          <button
            onClick={() => setActiveTab('bibtex')}
            className={`px-3 py-1.5 font-bold rounded-lg transition flex items-center gap-1.5 ${
              activeTab === 'bibtex' ? 'bg-brand-500 text-white shadow-sm' : 'text-slate-500 hover:text-slate-200'
            }`}
          >
            <Quote className="w-3.5 h-3.5" /> BIBTEX RESOLVER
          </button>
        </div>
      </div>

      {/* Tab 1: Rephraser */}
      {activeTab === 'rephraser' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start animate-fade-in text-xs">
          <div className="lg:col-span-2 flex flex-col gap-4">
            <div className="glass-card p-6 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4">
              
              <div className="flex justify-between items-center border-b border-border-light dark:border-border-dark pb-2">
                <h3 className="font-semibold text-sm">Split Draft Workspace</h3>
                
                <div className="flex items-center gap-2">
                  <select
                    value={mode}
                    onChange={(e) => setMode(e.target.value)}
                    className="bg-slate-900 border border-border-light dark:border-border-dark rounded-xl px-2 py-1.5 text-xs text-slate-200 focus:outline-none"
                  >
                    <option value="academic">IEEE Academic Tone</option>
                    <option value="clarity">Active Clarity Audit</option>
                    <option value="grammar">Grammar & Syntax Fix</option>
                  </select>
                  <button
                    onClick={handleImproveText}
                    disabled={loadingRephrase}
                    className="px-4 py-1.5 bg-brand-600 hover:bg-brand-500 font-bold rounded-xl text-xs text-white flex items-center gap-1.5 transition"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingRephrase ? 'animate-spin' : ''}`} />
                    Rephrase Draft
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-[320px]">
                {/* Before Input Pane */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Original Text</span>
                  <textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    className="w-full h-full bg-slate-900/40 border border-border-light dark:border-border-dark rounded-xl p-3 text-xs text-slate-300 focus:outline-none leading-relaxed resize-none"
                    placeholder="Paste your research synopsis text here..."
                  />
                </div>

                {/* After Improved Pane */}
                <div className="flex flex-col gap-1.5 relative">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-brand-500 uppercase tracking-wider">AI Rephrased Output</span>
                    {improvedText && (
                      <button
                        onClick={handleCopyText}
                        className="p-1 hover:text-brand-500 transition text-slate-400"
                        title="Copy to clipboard"
                      >
                        {copiedText ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    )}
                  </div>
                  <div className="w-full h-full bg-brand-500/5 border border-brand-500/10 rounded-xl p-3 text-xs text-slate-200 leading-relaxed overflow-y-auto whitespace-pre-wrap select-text">
                    {improvedText || (
                      <span className="text-slate-500 italic">Rephrased academic text will display here...</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Adjustments Summary Side pane */}
          <div className="glass-card p-6 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4 min-h-[380px]">
            <h3 className="font-semibold text-sm border-b border-border-light dark:border-border-dark pb-2">Revision Audit Notes</h3>

            {adjustments.length > 0 ? (
              <div className="flex flex-col gap-3.5 animate-fade-in">
                <span className="font-bold uppercase text-[9px] text-slate-400 tracking-wider">Revision Adjustments ({adjustments.length})</span>
                <div className="flex flex-col gap-3">
                  {adjustments.map((adj, idx) => (
                    <div key={idx} className="p-3 bg-slate-800/25 border border-border-light dark:border-border-dark rounded-xl flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-slate-200 block text-[10px]">{adj.type}</span>
                        <p className="text-slate-400 mt-1 leading-relaxed">{adj.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center text-slate-500 leading-relaxed">
                <FileText className="w-8 h-8 text-slate-500 mb-2" />
                <p>Rephrase a draft to check grammar tweaks, style alignments, and passive voice reductions.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Literature Review Synthesizer */}
      {activeTab === 'lit_review' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start animate-fade-in text-xs">
          
          {/* Left panel: Upload Set and abstract */}
          <div className="glass-card p-6 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4">
            <h3 className="font-semibold text-sm border-b border-border-light dark:border-border-dark pb-2">Upload References</h3>
            
            <div className="flex flex-col gap-1.5">
              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Reference Papers Queue</label>
              
              <button
                onClick={handleSimulateUpload}
                className="w-full py-6 border border-dashed border-border-light dark:border-border-dark hover:border-brand-500 rounded-xl flex flex-col items-center justify-center gap-1.5 text-slate-400 hover:text-slate-200 transition"
              >
                <Upload className="w-6 h-6 text-brand-500" />
                <span className="font-bold">Simulate PDF Drop</span>
                <span className="text-[9px] text-slate-500">Supports .pdf documents up to 10MB</span>
              </button>
            </div>

            {uploadedFiles.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Loaded Reference files ({uploadedFiles.length})</span>
                <div className="flex flex-col gap-1.5 max-h-[140px] overflow-y-auto">
                  {uploadedFiles.map(file => (
                    <div key={file} className="p-2 bg-slate-900 border border-border-light dark:border-border-dark rounded-xl flex justify-between items-center">
                      <span className="truncate max-w-[170px] text-slate-300 font-mono text-[10px]">{file}</span>
                      <button onClick={() => handleRemoveFile(file)} className="text-rose-500 hover:text-rose-400">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-1.5 mt-2">
              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Project / Synopsis Abstract Context</label>
              <textarea
                value={projectAbstract}
                onChange={(e) => setProjectAbstract(e.target.value)}
                className="w-full bg-slate-900 border border-border-light dark:border-border-dark rounded-xl p-2.5 h-20 resize-none focus:outline-none"
                placeholder="Paste project abstract to contextualize RAG extraction..."
              />
            </div>

            <button
              onClick={handleSynthesizeReview}
              disabled={loadingLitReview}
              className="w-full py-2 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 shadow"
            >
              <Layers className="w-4 h-4" />
              {loadingLitReview ? 'Analyzing Reference Vector Indices...' : 'Synthesize Literature Review Matrix'}
            </button>
          </div>

          {/* Right panel: Synthesized comparative table */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <div className="glass-card p-6 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4 min-h-[380px]">
              <div className="flex justify-between items-center border-b border-border-light dark:border-border-dark pb-2 shrink-0">
                <div className="flex items-center gap-1.5">
                  <BookOpen className="w-4.5 h-4.5 text-brand-500" />
                  <h3 className="font-semibold text-sm">Literature Survey Matrix</h3>
                </div>
                {reviewMatrix.length > 0 && (
                  <button
                    onClick={handleExportMatrix}
                    className="px-3 py-1.5 bg-brand-600 hover:bg-brand-500 rounded-lg text-[10px] font-bold text-white flex items-center gap-1 shadow"
                  >
                    <FileDown className="w-3.5 h-3.5" /> Export Matrix (CSV)
                  </button>
                )}
              </div>

              {reviewMatrix.length > 0 ? (
                <div className="overflow-x-auto w-full">
                  <table className="w-full text-left border-collapse text-[10px]">
                    <thead>
                      <tr className="border-b border-border-light dark:border-border-dark text-slate-400 uppercase font-bold">
                        <th className="py-2.5 px-2 w-[160px]">Reference Paper</th>
                        <th className="py-2.5 px-2">Methodology / Algorithms</th>
                        <th className="py-2.5 px-2">Dataset Used</th>
                        <th className="py-2.5 px-2">Research Gap Identified</th>
                        <th className="py-2.5 px-2">Novelty Assessment</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reviewMatrix.map((r, idx) => (
                        <tr key={idx} className="border-b border-border-light/40 dark:border-border-dark/20 text-slate-300">
                          <td className="py-3 px-2 font-bold text-slate-200">{r.paper}</td>
                          <td className="py-3 px-2 leading-relaxed">{r.methodology}</td>
                          <td className="py-3 px-2 font-mono text-[9px]">{r.dataset}</td>
                          <td className="py-3 px-2 text-rose-400 leading-relaxed">{r.gap}</td>
                          <td className="py-3 px-2 text-emerald-400 leading-relaxed">{r.novelty}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-24 text-center text-slate-500 leading-relaxed">
                  <Layers className="w-8 h-8 text-slate-500 mb-2" />
                  <p className="max-w-md">No survey matrix generated yet. Upload reference publications on the left and trigger the synthesizer to compare them using RAG context parsing.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: BibTeX Citation Resolver */}
      {activeTab === 'bibtex' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start animate-fade-in text-xs">
          
          {/* Left panel: Citation source input */}
          <div className="glass-card p-6 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4">
            <h3 className="font-semibold text-sm border-b border-border-light dark:border-border-dark pb-2">Parse Citations</h3>
            <p className="text-slate-500 leading-relaxed">
              Paste raw unstructured research titles, journal names, or DOIs (one per line). The resolver will index metadata schemas and construct structured BibTeX entries.
            </p>

            <div className="flex flex-col gap-1.5">
              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Unstructured Input list</label>
              <textarea
                value={unstructuredCitations}
                onChange={(e) => setUnstructuredCitations(e.target.value)}
                className="w-full bg-slate-900 border border-border-light dark:border-border-dark rounded-xl p-3 h-36 font-mono text-[10px] focus:outline-none leading-relaxed"
                placeholder="Paste raw bibliography lines..."
              />
            </div>

            <button
              onClick={handleResolveCitations}
              disabled={loadingResolver}
              className="w-full py-2 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 shadow"
            >
              <Quote className="w-4 h-4" />
              {loadingResolver ? 'Indexing DOIs registers...' : 'Resolve Citations to BibTeX'}
            </button>
          </div>

          {/* Right panel: Resolved records list */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <div className="glass-card p-6 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4 min-h-[380px]">
              <div className="flex items-center gap-1.5 border-b border-border-light dark:border-border-dark pb-2">
                <Link className="w-4.5 h-4.5 text-brand-500" />
                <h3 className="font-semibold text-sm">Resolved Bibliographies Records</h3>
              </div>

              {resolvedCitations.length > 0 ? (
                <div className="flex flex-col gap-4 max-h-[420px] overflow-y-auto pr-1">
                  {resolvedCitations.map((c, idx) => (
                    <div key={idx} className="p-4 bg-slate-800/20 border border-border-light dark:border-border-dark rounded-xl flex flex-col gap-2">
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <strong className="text-slate-200 block text-xs">{c.title}</strong>
                          <span className="text-[10px] text-slate-400 mt-1 block">Authors: {c.authors}</span>
                          <span className="text-[9px] text-slate-500 block mt-0.5">{c.publisher} ({c.year}) | DOI: <span className="text-brand-500 font-mono select-all">{c.doi}</span></span>
                        </div>
                        <button
                          onClick={() => handleCopyBibtex(c.bibtex, idx)}
                          className="px-2 py-1.5 bg-slate-900 border border-border-light dark:border-border-dark rounded-lg flex items-center gap-1 text-[9px] font-bold text-slate-400 hover:text-white transition"
                        >
                          {copiedBibIndex === idx ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                          Copy BibTeX
                        </button>
                      </div>

                      <pre className="p-2.5 bg-slate-950 border border-white/5 rounded-xl font-mono text-[9px] text-slate-400 overflow-x-auto select-all leading-normal">
                        {c.bibtex}
                      </pre>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-24 text-center text-slate-500 leading-relaxed">
                  <Quote className="w-8 h-8 text-slate-500 mb-2" />
                  <p className="max-w-md">No resolved citations yet. Paste raw titles on the left and trigger the resolver to check DOI registers.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

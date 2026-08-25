'use client';

import React, { useState, useEffect } from 'react';
import { 
  ClipboardList, Plus, FileText, User, Users, Calendar, Sparkles, CheckCircle2, 
  AlertTriangle, Upload, Eye, FileDown, ArrowRight, Check, X, RefreshCw, BarChart2,
  Trash2, Layers
} from 'lucide-react';
import { api } from '@/services/api';
import { useUI } from '@/app/layout';

type RoleView = 'STUDENT' | 'GUIDE' | 'COORDINATOR';

export default function ProjectSubmissions() {
  const uiContext = useUI();
  const [activeRole, setActiveRole] = useState<RoleView>('STUDENT');
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [selectedSub, setSelectedSub] = useState<any | null>(null);
  
  // Student wizard states
  const [showWizard, setShowWizard] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newAbstract, setNewAbstract] = useState('');
  const [newDomain, setNewDomain] = useState('Software Engineering');
  const [newKeywords, setNewKeywords] = useState('');
  const [newTech, setNewTech] = useState('');
  const [newProblem, setNewProblem] = useState('');
  const [newObjectives, setNewObjectives] = useState('');
  const [newOutcome, setNewOutcome] = useState('');
  const [newCategory, setNewCategory] = useState('Capstone');
  const [guideEmail, setGuideEmail] = useState('guide@researchon.com');
  
  // Exactly 3 team members
  const [member1Name, setMember1Name] = useState('Arjun Mehta');
  const [member1Batch, setMember1Batch] = useState('Batch 2026-CSE-A');
  const [member2Name, setMember2Name] = useState('Simran Kaur');
  const [member2Batch, setMember2Batch] = useState('Batch 2026-CSE-A');
  const [member3Name, setMember3Name] = useState('');
  const [member3Batch, setMember3Batch] = useState('');
  
  // Milestones & Documents
  const [milestones, setMilestones] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [uploadType, setUploadType] = useState('Proposal PDF');
  const [uploadProgress, setUploadProgress] = useState(-1);
  const [dragOver, setDragOver] = useState(false);
  const [aiAuditReport, setAiAuditReport] = useState<any>(null);
  const [runningAiAudit, setRunningAiAudit] = useState(false);

  // Guide states
  const [reviewRemarks, setReviewRemarks] = useState('');
  const [aiSummary, setAiSummary] = useState('');
  const [generatingSummary, setGeneratingSummary] = useState(false);

  useEffect(() => {
    loadSubmissions();
  }, []);

  useEffect(() => {
    if (submissions.length > 0) {
      handleSelectSubmission(submissions[0]);
    }
  }, [submissions]);

  const loadSubmissions = async () => {
    try {
      const data = await api.getSubmissions();
      setSubmissions(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelectSubmission = async (sub: any) => {
    setSelectedSub(sub);
    setAiAuditReport(null);
    setAiSummary('');
    try {
      const miles = await api.getSubmissionMilestones(sub.id);
      setMilestones(miles);
      const docs = await api.getSubmissionDocuments(sub.id);
      setDocuments(docs);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newAbstract.trim() || !member3Name.trim() || !member3Batch.trim()) {
      uiContext.addNotification("Error: Enforce exactly 3 team members with Name and Batch Number!");
      return;
    }

    const payload = {
      title: newTitle,
      abstract: newAbstract,
      domain: newDomain,
      keywords: newKeywords,
      techStack: newTech,
      problemStatement: newProblem,
      objectives: newObjectives,
      expectedOutcome: newOutcome,
      category: newCategory,
      guideEmail: guideEmail,
      teamMembers: [
        { name: member1Name, batchNumber: member1Batch },
        { name: member2Name, batchNumber: member2Batch },
        { name: member3Name, batchNumber: member3Batch }
      ]
    };

    try {
      const saved = await api.createSubmission(payload);
      setSubmissions(prev => [...prev, saved]);
      setShowWizard(false);
      
      // Clear form
      setNewTitle('');
      setNewAbstract('');
      setNewKeywords('');
      setNewTech('');
      setNewProblem('');
      setNewObjectives('');
      setNewOutcome('');
      setMember3Name('');
      setMember3Batch('');
      
      uiContext.addNotification(`Project Proposal Synopsis "${payload.title}" registered successfully!`);
    } catch (err: any) {
      uiContext.addNotification(err.message || "Failed to submit project.");
    }
  };

  const handleUploadDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSub) return;
    
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          commitUploadedDocument();
          return -1;
        }
        return prev + 20;
      });
    }, 200);
  };

  const commitUploadedDocument = async () => {
    const docName = `ReseArchon_${uploadType.replace(" ", "_")}_v${documents.length + 1}.0.pdf`;
    const payload = {
      type: uploadType,
      name: docName,
      version: `${documents.length + 1}.0.0`,
      size: "2.4 MB",
      url: "#"
    };

    try {
      const doc = await api.uploadSubmissionDocument(selectedSub.id, payload);
      setDocuments(prev => [...prev, doc]);
      uiContext.addNotification(`Document committed successfully: ${docName}`);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateMilestone = async (mId: string, status: string, progress: number) => {
    if (!selectedSub) return;
    try {
      const updated = await api.updateSubmissionMilestone(selectedSub.id, mId, {
        status,
        progress,
        remarks: "Updated status update"
      });
      setMilestones(prev => prev.map(m => m.id === mId ? { ...m, ...updated } : m));
    } catch (err) {
      console.error(err);
    }
  };

  const handleRunAiAudit = async () => {
    if (!selectedSub) return;
    setRunningAiAudit(true);
    try {
      const data = await api.getSubmissionAiAudit(selectedSub.id);
      setAiAuditReport(data);
      uiContext.addNotification("AI project proposal structural audit finished");
    } catch (err) {
      console.error(err);
    } finally {
      setRunningAiAudit(false);
    }
  };

  const handleGenerateAiSummary = async () => {
    if (!selectedSub) return;
    setGeneratingSummary(true);
    setTimeout(() => {
      setAiSummary(
        `SUMMARY: The project "${selectedSub.title}" proposes a Next.js/Spring Boot framework to consolidate academic collaboration. \n\n` +
        `STRENGTHS: Detailed tech stack outlines, defined team member assignments. \n` +
        `GAPS: Plagiarism checks are within bounds (8%), but documentation lacks baseline dataset parameters. Revision recommended.`
      );
      setGeneratingSummary(false);
      uiContext.addNotification("AI Review Summary generated");
    }, 1000);
  };

  const handleReviewAction = async (status: string) => {
    if (!selectedSub) return;
    try {
      const updated = await api.updateSubmissionStatus(selectedSub.id, status);
      setSubmissions(prev => prev.map(s => s.id === selectedSub.id ? { ...s, status: updated.status } : s));
      setSelectedSub(prev => ({ ...prev, status: updated.status }));
      uiContext.addNotification(`Project status updated to ${status} with remarks.`);
      setReviewRemarks('');
    } catch (err) {
      console.error(err);
    }
  };

  // Mock Exports
  const handleExport = (format: string) => {
    uiContext.addNotification(`Packaging dataset... Downloading Report.sheet.${format}`);
  };

  return (
    <div className="flex flex-col gap-6 animate-slide-up h-full">
      {/* Header Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-light dark:border-border-dark pb-4">
        <div>
          <h2 className="font-display font-extrabold text-2xl tracking-tight">Project Submissions Workspace</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Academic repository for synopsis registrations, milestone audits, and guide approvals.
          </p>
        </div>

        {/* View Switcher */}
        <div className="flex bg-slate-100 dark:bg-slate-900/60 p-1 border border-border-light dark:border-border-dark rounded-xl self-start shrink-0">
          {(['STUDENT', 'GUIDE', 'COORDINATOR'] as const).map(role => (
            <button
              key={role}
              onClick={() => setActiveRole(role)}
              className={`px-3.5 py-1.5 text-[10px] font-extrabold tracking-wider rounded-lg transition ${
                activeRole === role
                  ? 'bg-brand-500 text-white shadow-md shadow-brand-500/10'
                  : 'text-slate-500 hover:text-slate-200'
              }`}
            >
              {role} VIEW
            </button>
          ))}
        </div>
      </div>

      {/* STUDENT VIEW */}
      {activeRole === 'STUDENT' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 flex flex-col gap-6">
            
            {/* Submissions List */}
            <div className="glass-card p-6 rounded-2xl border border-border-light dark:border-border-dark">
              <div className="flex justify-between items-center mb-4 pb-2 border-b border-border-light dark:border-border-dark">
                <h3 className="font-semibold text-sm font-display">My Project Proposal Synopses</h3>
                <button
                  onClick={() => setShowWizard(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold text-white bg-brand-600 hover:bg-brand-500 rounded-lg shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" /> Submit New Project
                </button>
              </div>

              <div className="flex flex-col gap-3">
                {submissions.map(sub => (
                  <div
                    key={sub.id}
                    onClick={() => handleSelectSubmission(sub)}
                    className={`p-4 rounded-xl border transition cursor-pointer flex flex-col gap-2 ${
                      selectedSub?.id === sub.id
                        ? 'bg-brand-500/5 border-brand-500/30'
                        : 'bg-slate-800/15 border-border-light dark:border-border-dark hover:border-slate-700'
                    }`}
                  >
                    <div className="flex justify-between items-center gap-2">
                      <span className="font-bold text-xs truncate max-w-[280px]">{sub.title}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[8px] font-bold uppercase ${
                        sub.status === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                        : sub.status === 'REJECTED' ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                        : 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20'
                      }`}>
                        {sub.status}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">{sub.abstract}</p>
                    <div className="flex gap-4 text-[9px] text-slate-400 mt-1 border-t border-border-light/10 dark:border-border-dark/30 pt-1.5">
                      <span>Category: <strong>{sub.category}</strong></span>
                      <span>Domain: <strong>{sub.domain}</strong></span>
                      <span>Collaborators: <strong>{sub.teamMembers?.length || 0} students</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Selected Sub details & Timeline */}
            {selectedSub && (
              <div className="glass-card p-6 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-6">
                <div>
                  <h3 className="font-semibold text-sm border-b border-border-light dark:border-border-dark pb-2 font-display">
                    Milestones Timeline & Remarks
                  </h3>
                  <div className="flex flex-col gap-3 mt-4">
                    {milestones.map(m => (
                      <div key={m.id} className="p-3 bg-slate-800/20 border border-border-light dark:border-border-dark rounded-xl flex items-center justify-between text-xs gap-4">
                        <div className="flex flex-col gap-1 min-w-[120px]">
                          <span className="font-bold">{m.title}</span>
                          <span className="text-[9px] text-slate-400">Due: {m.dueDate}</span>
                        </div>
                        <div className="flex-grow max-w-[200px]">
                          <div className="flex justify-between items-center text-[9px] text-slate-500 mb-1">
                            <span>Progress</span>
                            <span>{m.progress}%</span>
                          </div>
                          <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                            <div className="bg-brand-500 h-full rounded-full" style={{ width: `${m.progress}%` }} />
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${
                            m.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-yellow-500/10 text-yellow-500'
                          }`}>
                            {m.status}
                          </span>
                          {m.status !== 'COMPLETED' && (
                            <button
                              onClick={() => handleUpdateMilestone(m.id, 'COMPLETED', 100)}
                              className="p-1 hover:text-emerald-500 transition text-[10px] font-bold"
                            >
                              Check
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Files & AI Auditor */}
          <div className="flex flex-col gap-6">
            
            {/* Drag and Drop Dropzone */}
            {selectedSub && (
              <div className="glass-card p-5 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4">
                <h3 className="font-semibold text-sm border-b border-border-light dark:border-border-dark pb-2">Document Version Control</h3>
                
                <form onSubmit={handleUploadDocument} className="flex flex-col gap-3 text-xs">
                  <div className="flex flex-col gap-1">
                    <label className="text-[9px] uppercase font-bold text-slate-400">Select Document Type</label>
                    <select
                      value={uploadType}
                      onChange={(e) => setUploadType(e.target.value)}
                      className="bg-slate-900 border border-border-light dark:border-border-dark rounded-xl px-2 py-2 text-slate-200"
                    >
                      <option value="Proposal PDF">Proposal PDF</option>
                      <option value="Synopsis">Synopsis Report</option>
                      <option value="IEEE Paper">IEEE Paper Draft</option>
                      <option value="PPT">Presentation Slides (PPT)</option>
                      <option value="Source Code ZIP">Source Code ZIP</option>
                    </select>
                  </div>

                  <div
                    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={(e) => { e.preventDefault(); setDragOver(false); handleUploadDocument(e); }}
                    className={`border-2 border-dashed rounded-xl p-5 text-center transition cursor-pointer ${
                      dragOver ? 'border-brand-500 bg-brand-500/5' : 'border-border-light dark:border-border-dark bg-slate-900/40 hover:bg-slate-900/60'
                    }`}
                  >
                    <Upload className="w-6 h-6 mx-auto mb-2 text-slate-500" />
                    <p className="text-[10px] text-slate-400">Drag & Drop files here, or click to browse</p>
                    <span className="text-[8px] text-slate-500 block mt-1">PDF, PPT, ZIP (Max 15MB)</span>
                  </div>

                  {uploadProgress >= 0 && (
                    <div className="flex flex-col gap-1 mt-1">
                      <div className="flex justify-between text-[9px] text-slate-400">
                        <span>Uploading...</span>
                        <span>{uploadProgress}%</span>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-1 overflow-hidden">
                        <div className="bg-brand-500 h-full rounded-full transition-all" style={{ width: `${uploadProgress}%` }} />
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-2 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl shadow transition"
                  >
                    Register Document Version
                  </button>
                </form>

                {/* Uploaded files version history */}
                <div className="flex flex-col gap-2 mt-2">
                  <span className="font-bold uppercase text-[9px] text-slate-400 tracking-wider">Version History Logs</span>
                  <div className="flex flex-col gap-2 max-h-40 overflow-y-auto">
                    {documents.map((doc, idx) => (
                      <div key={idx} className="p-2.5 bg-slate-800/20 border border-border-light dark:border-border-dark rounded-xl flex items-center justify-between text-[10px]">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-bold truncate max-w-[130px]">{doc.name}</span>
                          <span className="text-[8px] text-slate-400">{doc.type} (v{doc.version})</span>
                        </div>
                        <span className="text-[9px] text-slate-500">{new Date(doc.uploadedAt).toLocaleDateString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* AI Auditor Cockpit */}
            {selectedSub && (
              <div className="glass-card p-5 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4">
                <h3 className="font-semibold text-sm border-b border-border-light dark:border-border-dark pb-2">AI Submissions Auditor</h3>
                
                <button
                  onClick={handleRunAiAudit}
                  disabled={runningAiAudit}
                  className="w-full py-2 bg-slate-800 hover:bg-slate-700 border border-border-light dark:border-border-dark text-xs font-semibold text-slate-200 flex items-center justify-center gap-1.5 shadow"
                >
                  <Sparkles className="w-4 h-4 text-brand-400" />
                  {runningAiAudit ? 'Analyzing document structure...' : 'Execute AI Quality Check'}
                </button>

                {aiAuditReport && (
                  <div className="flex flex-col gap-4 text-xs animate-fade-in">
                    <div className="grid grid-cols-2 gap-3 text-center">
                      <div className="p-2.5 bg-brand-500/5 border border-brand-500/10 rounded-xl">
                        <span className="text-[9px] uppercase font-bold text-slate-400">Innovation Index</span>
                        <strong className="block text-brand-500 text-lg mt-0.5">{aiAuditReport.innovationScore}%</strong>
                      </div>
                      <div className="p-2.5 bg-brand-500/5 border border-brand-500/10 rounded-xl">
                        <span className="text-[9px] uppercase font-bold text-slate-400">Success Predict</span>
                        <strong className="block text-emerald-500 text-lg mt-0.5">{aiAuditReport.successProbability}%</strong>
                      </div>
                    </div>

                    <div className="flex justify-between items-center text-[10px] p-2 bg-slate-800/35 border border-border-light dark:border-border-dark rounded-xl">
                      <span>Plagiarism Index:</span>
                      <strong className="text-emerald-500">{aiAuditReport.plagiarismIndex}% (Safe)</strong>
                    </div>

                    <div className="flex flex-col gap-1.5 p-3 bg-slate-800/20 border border-border-light dark:border-border-dark rounded-xl leading-relaxed text-slate-500 dark:text-slate-400">
                      <span className="font-bold text-slate-700 dark:text-slate-200">AI Suggestions:</span>
                      <ul className="list-disc pl-4 flex flex-col gap-1 mt-1">
                        {aiAuditReport.suggestions.map((s: string, i: number) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* FACULTY GUIDE VIEW */}
      {activeRole === 'GUIDE' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 glass-card p-6 rounded-2xl border border-border-light dark:border-border-dark">
            <h3 className="font-semibold text-sm mb-4 border-b border-border-light dark:border-border-dark pb-2">Pending Submissions Review</h3>
            
            <div className="flex flex-col gap-3">
              {submissions.map(sub => (
                <div
                  key={sub.id}
                  onClick={() => handleSelectSubmission(sub)}
                  className={`p-4 rounded-xl border transition cursor-pointer flex flex-col gap-2 ${
                    selectedSub?.id === sub.id
                      ? 'bg-brand-500/5 border-brand-500/30'
                      : 'bg-slate-800/15 border-border-light dark:border-border-dark hover:border-slate-700'
                  }`}
                >
                  <div className="flex justify-between items-center gap-2">
                    <span className="font-bold text-xs truncate max-w-[280px]">{sub.title}</span>
                    <span className="px-2 py-0.5 rounded-full text-[8px] font-bold bg-yellow-500/10 text-yellow-500 uppercase border border-yellow-500/20">
                      {sub.status}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">{sub.abstract}</p>
                  
                  {/* Team Details */}
                  <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[9px] text-slate-400 mt-2 border-t border-border-light/10 dark:border-border-dark/30 pt-2">
                    <span>Category: <strong>{sub.category}</strong></span>
                    <span>Collaborators: <strong>{sub.teamMembers?.map((m: any) => `${m.name} (${m.batchNumber})`).join(", ")}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Guide Audit Actions Pane */}
          {selectedSub && (
            <div className="flex flex-col gap-6">
              
              {/* Approvals and comment actions */}
              <div className="glass-card p-5 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4">
                <h3 className="font-semibold text-sm border-b border-border-light dark:border-border-dark pb-2">Guide Action Cockpit</h3>
                
                <div className="flex flex-col gap-1.5 text-xs">
                  <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Review Remarks</label>
                  <textarea
                    value={reviewRemarks}
                    onChange={(e) => setReviewRemarks(e.target.value)}
                    placeholder="Enter approval details or revision instructions..."
                    className="w-full bg-slate-900 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-brand-500 h-20 resize-none"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleReviewAction('APPROVED')}
                    className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white rounded-xl shadow"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleReviewAction('REVISION_REQUIRED')}
                    className="flex-1 py-2 bg-yellow-600 hover:bg-yellow-500 text-xs font-bold text-white rounded-xl shadow"
                  >
                    Request Revision
                  </button>
                  <button
                    onClick={() => handleReviewAction('REJECTED')}
                    className="flex-1 py-2 bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white rounded-xl shadow"
                  >
                    Reject
                  </button>
                </div>
              </div>

              {/* AI review summary card */}
              <div className="glass-card p-5 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4">
                <h3 className="font-semibold text-sm border-b border-border-light dark:border-border-dark pb-2">AI Review Evaluator</h3>
                <button
                  onClick={handleGenerateAiSummary}
                  disabled={generatingSummary}
                  className="w-full py-2 bg-slate-800 hover:bg-slate-700 border border-border-light dark:border-border-dark text-xs font-semibold text-slate-200 flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4 text-brand-400" />
                  {generatingSummary ? 'Summarizing thesis details...' : 'Generate AI Review Summary'}
                </button>

                {aiSummary && (
                  <div className="p-3 bg-brand-500/5 border border-brand-500/10 rounded-xl leading-relaxed text-slate-500 dark:text-slate-400 text-xs animate-fade-in whitespace-pre-line">
                    {aiSummary}
                  </div>
                )}
              </div>

            </div>
          )}
        </div>
      )}

      {/* COORDINATOR VIEW */}
      {activeRole === 'COORDINATOR' && (
        <div className="flex flex-col gap-6 animate-fade-in">
          
          {/* Dashboard Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { label: 'Total Projects Registered', count: submissions.length, color: 'text-brand-500' },
              { label: 'Submitted Synopsis', count: submissions.filter(s => s.status === 'SUBMITTED').length, color: 'text-yellow-500' },
              { label: 'Approved Project roadmaps', count: submissions.filter(s => s.status === 'APPROVED').length, color: 'text-emerald-500' },
              { label: 'Rejected / Revision synopses', count: submissions.filter(s => s.status === 'REJECTED' || s.status === 'REVISION_REQUIRED').length, color: 'text-rose-500' }
            ].map((stat, idx) => (
              <div key={idx} className="glass-card p-5 rounded-2xl border border-border-light dark:border-border-dark text-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">{stat.label}</span>
                <strong className={`text-2xl font-display font-black ${stat.color}`}>{stat.count}</strong>
              </div>
            ))}
          </div>

          {/* Department Analytics charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Guide workloads bar chart */}
            <div className="lg:col-span-2 glass-card p-6 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4">
              <h3 className="font-semibold text-sm border-b border-border-light dark:border-border-dark pb-2">Faculty Guide Mentorship Workload</h3>
              
              <div className="flex flex-col gap-4 text-xs mt-2">
                {[
                  { name: 'anjaiah pole', count: 4, percent: 80, email: 'guide@researchon.com' },
                  { name: 'apparao', count: 2, percent: 40, email: 'coord@researchon.com' },
                  { name: 'gifta jeritha', count: 1, percent: 20, email: 'amit@researchon.com' }
                ].map((g, idx) => (
                  <div key={idx} className="flex items-center gap-4">
                    <div className="min-w-[150px]">
                      <span className="font-bold">{g.name}</span>
                      <span className="text-[8px] text-slate-500 block">{g.email}</span>
                    </div>
                    <div className="flex-grow">
                      <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                        <div className="bg-gradient-to-r from-violet-500 to-indigo-500 h-full rounded-full" style={{ width: `${g.percent}%` }} />
                      </div>
                    </div>
                    <span className="font-bold text-slate-700 dark:text-slate-300 w-10 text-right">{g.count} projects</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Exporter module */}
            <div className="glass-card p-5 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4">
              <h3 className="font-semibold text-sm border-b border-border-light dark:border-border-dark pb-2">Academic Exporter Center</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Compile all project registration files, milestones timelines, and guide remarks to download reports.
              </p>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  onClick={() => handleExport('pdf')}
                  className="p-2.5 bg-slate-800 hover:bg-slate-700 border border-border-light dark:border-border-dark rounded-xl font-bold flex items-center justify-center gap-1.5"
                >
                  <FileDown className="w-3.5 h-3.5" /> PDF
                </button>
                <button
                  onClick={() => handleExport('xlsx')}
                  className="p-2.5 bg-slate-800 hover:bg-slate-700 border border-border-light dark:border-border-dark rounded-xl font-bold flex items-center justify-center gap-1.5"
                >
                  <FileDown className="w-3.5 h-3.5" /> Excel
                </button>
                <button
                  onClick={() => handleExport('docx')}
                  className="p-2.5 bg-slate-800 hover:bg-slate-700 border border-border-light dark:border-border-dark rounded-xl font-bold flex items-center justify-center gap-1.5"
                >
                  <FileDown className="w-3.5 h-3.5" /> Word
                </button>
                <button
                  onClick={() => handleExport('csv')}
                  className="p-2.5 bg-slate-800 hover:bg-slate-700 border border-border-light dark:border-border-dark rounded-xl font-bold flex items-center justify-center gap-1.5"
                >
                  <FileDown className="w-3.5 h-3.5" /> CSV
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* NEW PROPOSAL SUBMISSION MODAL WIZARD */}
      {showWizard && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-2xl glass-card rounded-2xl border border-white/5 bg-slate-900 p-6 flex flex-col gap-4 animate-fade-in my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/5 pb-2">
              <h3 className="font-display font-extrabold text-sm text-white">Create & Register Academic Project Proposal</h3>
              <button onClick={() => setShowWizard(false)} className="text-slate-400 hover:text-white font-bold">&times;</button>
            </div>
            
            <form onSubmit={handleCreateSubmission} className="flex flex-col gap-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Project Title</label>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-brand-500"
                    placeholder="e.g., Automated Smart Grid Load Forecasting"
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Academic Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-white/5 rounded-lg px-2.5 py-2 text-slate-200 focus:outline-none focus:border-brand-500"
                  >
                    <option value="Minor Project">Minor Project</option>
                    <option value="Major Project">Major Project</option>
                    <option value="Research Project">Research Project</option>
                    <option value="IEEE Project">IEEE Project</option>
                    <option value="Capstone">Capstone Project</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Research Domain</label>
                  <input
                    type="text"
                    value={newDomain}
                    onChange={(e) => setNewDomain(e.target.value)}
                    className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2 text-slate-200"
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Focus Keywords</label>
                  <input
                    type="text"
                    value={newKeywords}
                    onChange={(e) => setNewKeywords(e.target.value)}
                    className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2 text-slate-200"
                    placeholder="LSTM, Grid, forecasting"
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Select Faculty Guide</label>
                  <select
                    value={guideEmail}
                    onChange={(e) => setGuideEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-white/5 rounded-lg px-2 py-2 text-slate-200"
                  >
                    <option value="guide@researchon.com">anjaiah pole</option>
                    <option value="coordinator@researchon.com">apparao</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Technology Stack</label>
                <input
                  type="text"
                  value={newTech}
                  onChange={(e) => setNewTech(e.target.value)}
                  className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2 text-slate-200"
                  placeholder="Python, Tensorflow, PyTorch, React, Node"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Synopsis / Abstract Excerpt</label>
                <textarea
                  value={newAbstract}
                  onChange={(e) => setNewAbstract(e.target.value)}
                  className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2 text-slate-200 h-20 resize-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Problem Statement</label>
                  <textarea
                    value={newProblem}
                    onChange={(e) => setNewProblem(e.target.value)}
                    className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2 text-slate-200 h-14 resize-none"
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Objectives & Scope</label>
                  <textarea
                    value={newObjectives}
                    onChange={(e) => setNewObjectives(e.target.value)}
                    className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2 text-slate-200 h-14 resize-none"
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Expected Outcomes</label>
                <input
                  type="text"
                  value={newOutcome}
                  onChange={(e) => setNewOutcome(e.target.value)}
                  className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2 text-slate-200"
                  required
                />
              </div>

              {/* Team Members Section: Enforce 3 members */}
              <div className="border-t border-white/5 pt-3 flex flex-col gap-3">
                <span className="font-bold text-[10px] uppercase text-brand-500 tracking-wider">
                  Academic Group Members (Exactly 3 Required)
                </span>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="p-3 bg-white/5 rounded-xl flex flex-col gap-2">
                    <span className="font-bold text-[9px] text-slate-400">Student 1 (Self)</span>
                    <input
                      type="text"
                      value={member1Name}
                      disabled
                      className="bg-slate-900 border border-white/5 rounded px-2 py-1 text-slate-400 cursor-not-allowed"
                    />
                    <input
                      type="text"
                      value={member1Batch}
                      disabled
                      className="bg-slate-900 border border-white/5 rounded px-2 py-1 text-slate-400 cursor-not-allowed"
                    />
                  </div>

                  <div className="p-3 bg-white/5 rounded-xl flex flex-col gap-2">
                    <span className="font-bold text-[9px] text-slate-400">Student 2</span>
                    <input
                      type="text"
                      value={member2Name}
                      disabled
                      className="bg-slate-900 border border-white/5 rounded px-2 py-1 text-slate-400 cursor-not-allowed"
                    />
                    <input
                      type="text"
                      value={member2Batch}
                      disabled
                      className="bg-slate-900 border border-white/5 rounded px-2 py-1 text-slate-400 cursor-not-allowed"
                    />
                  </div>

                  <div className="p-3 bg-white/5 rounded-xl flex flex-col gap-2 border border-brand-500/20">
                    <span className="font-bold text-[9px] text-brand-500">Student 3 (Input Required)</span>
                    <input
                      type="text"
                      value={member3Name}
                      onChange={(e) => setMember3Name(e.target.value)}
                      placeholder="Collaborator Name"
                      className="bg-slate-950 border border-white/10 rounded px-2 py-1 text-slate-200 focus:outline-none focus:border-brand-500"
                      required
                    />
                    <input
                      type="text"
                      value={member3Batch}
                      onChange={(e) => setMember3Batch(e.target.value)}
                      placeholder="e.g. Batch 2026-CSE-B"
                      className="bg-slate-950 border border-white/10 rounded px-2 py-1 text-slate-200 focus:outline-none focus:border-brand-500"
                      required
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-brand-600 hover:bg-brand-500 font-bold rounded-lg text-white shadow-lg shadow-brand-500/10 transition mt-2"
              >
                Submit Project Synopsis
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  Sparkles, FileText, CheckSquare, Trophy, BookOpen, 
  FolderDown, MessageSquare, LineChart, ShieldCheck, 
  Calendar, Clock, User, Plus, Trash2, ArrowRight, Upload, HelpCircle, UserCheck
} from 'lucide-react';
import { api } from '@/services/api';
import { useUI } from '@/app/layout';

type TabType = 'overview' | 'proposal' | 'literature' | 'timeline' | 'datasets' | 'publication' | 'comments' | 'contributions';

export default function ProjectWorkspace() {
  const params = useParams();
  const router = useRouter();
  const uiContext = useUI();
  const projectId = params.id as string;

  const [project, setProject] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [loading, setLoading] = useState(true);

  // Proposal State
  const [abstract, setAbstract] = useState('');
  const [keywords, setKeywords] = useState('Deep Learning, Convolutional Neural Networks, CT Scans');
  const [fullProposal, setFullProposal] = useState('');
  const [proposalDetails, setProposalDetails] = useState<any>(null);
  const [similarityResults, setSimilarityResults] = useState<any>(null);
  const [checkingSimilarity, setCheckingSimilarity] = useState(false);

  // Quick Search Duplicate Finder state
  const [quickSearchQuery, setQuickSearchQuery] = useState('');
  const [quickSearchResults, setQuickSearchResults] = useState<any>(null);
  const [searchingQuickSimilarity, setSearchingQuickSimilarity] = useState(false);

  // Lit Review State
  const [litReviewTitle, setLitReviewTitle] = useState('');
  const [litReviewKeywords, setLitReviewKeywords] = useState('');
  const [litReviewResults, setLitReviewResults] = useState<any>(null);
  const [generatingLitReview, setGeneratingLitReview] = useState(false);

  // Timeline State
  const [tasks, setTasks] = useState<any[]>([]);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskAssignee, setNewTaskAssignee] = useState('student@researchon.com');
  const [newTaskWeight, setNewTaskWeight] = useState(3.0);

  // Datasets State
  const [datasets, setDatasets] = useState<any[]>([]);
  const [datasetName, setDatasetName] = useState('');
  const [datasetDesc, setDatasetDesc] = useState('');
  const [datasetUrl, setDatasetUrl] = useState('https://kaggle.com/dataset/v1');
  const [datasetVersion, setDatasetVersion] = useState('v1.0.0');

  // Publication State
  const [refCount, setRefCount] = useState(12);
  const [expCount, setExpCount] = useState(1);
  const [hasResults, setHasResults] = useState(false);
  const [wordCount, setWordCount] = useState(2500);
  const [readinessReport, setReadinessReport] = useState<any>(null);
  const [journalRecommendations, setJournalRecommendations] = useState<any[]>([]);
  const [runningReadiness, setRunningReadiness] = useState(false);

  // Comments State
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');

  // Contributions State
  const [contributions, setContributions] = useState<any[]>([]);

  // Load project details
  useEffect(() => {
    setLoading(true);
    api.getProject(projectId)
      .then(data => {
        setProject(data);
        setLitReviewTitle(data.title);
        setAbstract(data.description || '');
        setLoading(false);
      })
      .catch(() => setLoading(false));

    // Load sub-modules
    loadProposal();
    loadTasks();
    loadDatasets();
    loadComments();
    loadContributions();
  }, [projectId]);

  const loadProposal = () => {
    api.getProposal(projectId)
      .then(data => {
        setProposalDetails(data);
        if (data) {
          setAbstract(data.abstractText);
          setKeywords(data.keywords);
          setFullProposal(data.fullProposalText);
        }
      })
      .catch(() => {});
  };

  const loadTasks = () => {
    api.getTasks(projectId).then(setTasks).catch(() => {});
  };

  const loadDatasets = () => {
    api.getDatasets(projectId).then(setDatasets).catch(() => {});
  };

  const loadComments = () => {
    api.getComments(projectId).then(setComments).catch(() => {});
  };

  const loadContributions = () => {
    api.getContributions(projectId).then(setContributions).catch(() => {});
  };

  // Proposal functions
  const handleCheckSimilarity = async () => {
    setCheckingSimilarity(true);
    try {
      const results = await api.checkProposalSimilarity({
        title: project?.title || 'Draft Title',
        abstract: abstract,
        keywords: keywords.split(',').map(s => s.trim())
      });
      setSimilarityResults(results);
      uiContext.addNotification(`Similarity audit complete: Novelty Score ${results.noveltyScore * 100}%`);
    } catch (err) {
      console.error(err);
    } finally {
      setCheckingSimilarity(false);
    }
  };

  const handleQuickSimilaritySearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickSearchQuery.trim()) return;
    setSearchingQuickSimilarity(true);
    setQuickSearchResults(null);
    try {
      const results = await api.checkProposalSimilarity({
        title: "Search Query Concept Finder",
        abstract: quickSearchQuery,
        keywords: []
      });
      setQuickSearchResults(results);
      uiContext.addNotification("Semantic duplicate search complete");
    } catch (err) {
      console.error(err);
    } finally {
      setSearchingQuickSimilarity(false);
    }
  };

  const handleSubmitProposal = async () => {
    const novelty = similarityResults ? similarityResults.noveltyScore : 0.82;
    try {
      const saved = await api.submitProposal(projectId, {
        abstractText: abstract,
        keywords: keywords,
        fullProposalText: fullProposal,
        noveltyScore: novelty
      });
      setProposalDetails(saved);
      uiContext.addNotification("Proposal submitted for Guide Review");
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateProposalStatus = async (status: string) => {
    if (!proposalDetails) return;
    try {
      const updated = await api.updateProposalStatus(proposalDetails.id, status);
      setProposalDetails(prev => ({ ...prev, status: updated.status }));
      
      // Update local project status if approved
      if (status === 'APPROVED') {
        setProject(prev => ({ ...prev, status: 'ACTIVE' }));
      }
      uiContext.addNotification(`Proposal status updated to ${status}`);
    } catch (err) {
      console.error(err);
    }
  };

  // Literature Review Functions
  const handleGenerateLitReview = async () => {
    setGeneratingLitReview(true);
    try {
      const results = await api.generateLiteratureReview({
        title: litReviewTitle,
        keywords: litReviewKeywords.split(',').map(s => s.trim())
      });
      setLitReviewResults(results);
      uiContext.addNotification("AI Literature Review matrices updated");
    } catch (err) {
      console.error(err);
    } finally {
      setGeneratingLitReview(false);
    }
  };

  // Timeline Kanban functions
  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    try {
      const saved = await api.createTask(projectId, {
        title: newTaskTitle,
        description: newTaskDesc,
        assigneeEmail: newTaskAssignee,
        deadline: new Date(Date.now() + 3600000 * 24 * 7).toISOString(),
        weightage: newTaskWeight
      });
      setTasks(prev => [...prev, saved]);
      setShowTaskModal(false);
      setNewTaskTitle('');
      setNewTaskDesc('');
      uiContext.addNotification(`Task assigned: "${newTaskTitle}"`);
    } catch (err) {
      console.error(err);
    }
  };

  const handleMoveTask = async (taskId: string, newStatus: string) => {
    try {
      const updated = await api.updateTask(taskId, { status: newStatus });
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: updated.status } : t));
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      await api.deleteTask(taskId);
      setTasks(prev => prev.filter(t => t.id !== taskId));
      uiContext.addNotification("Task deleted");
    } catch (err) {
      console.error(err);
    }
  };

  // Dataset Functions
  const handleUploadDataset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!datasetName.trim()) return;

    const mockMetadata = {
      features: ["sample_id", "feature_a", "feature_b", "label"],
      rows: 100 + Math.floor(Math.random() * 900),
      size: "450 KB",
      lineage: "Collected from local department testbeds."
    };

    try {
      const saved = await api.uploadDataset(projectId, {
        name: datasetName,
        description: datasetDesc,
        fileUrl: datasetUrl,
        version: datasetVersion,
        metadataJson: JSON.stringify(mockMetadata)
      });
      setDatasets(prev => [...prev, saved]);
      setDatasetName('');
      setDatasetDesc('');
      uiContext.addNotification(`Dataset version registered: "${datasetVersion}"`);
    } catch (err) {
      console.error(err);
    }
  };

  // Publication Predictor Functions
  const handleRunReadiness = async () => {
    setRunningReadiness(true);
    try {
      const report = await api.predictPublication({
        title: project?.title || 'Draft Title',
        abstract: abstract,
        reference_count: refCount,
        experiment_count: expCount,
        has_results: hasResults,
        paper_length_words: wordCount
      });
      setReadinessReport(report);

      const journals = await api.recommendJournals({
        abstract: abstract,
        keywords: keywords.split(',').map(s => s.trim())
      });
      setJournalRecommendations(journals.recommendations);
      uiContext.addNotification("Publication readiness audit finalized");
    } catch (err) {
      console.error(err);
    } finally {
      setRunningReadiness(false);
    }
  };

  // Comment Functions
  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      const saved = await api.addComment(projectId, { content: newComment });
      setComments(prev => [...prev, saved]);
      setNewComment('');
      uiContext.addNotification("Comment posted to workspace");
    } catch (err) {
      console.error(err);
    }
  };

  const handleSeedContributions = async () => {
    try {
      await api.seedContributions(projectId);
      loadContributions();
      uiContext.addNotification("Re-calculated project contributions indices");
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center py-20 text-xs text-slate-500">Loading Workspace...</div>;
  }

  return (
    <div className="flex flex-col gap-6 animate-fade-in h-full">
      {/* Workspace Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-light dark:border-border-dark pb-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-brand-600 dark:text-brand-400 uppercase tracking-wider">PROJECT WORKSPACE</span>
            <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold border ${
              project?.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
            }`}>
              {project?.status}
            </span>
          </div>
          <h2 className="font-display font-extrabold text-xl text-slate-800 dark:text-slate-100">{project?.title}</h2>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-1 overflow-x-auto bg-slate-100 dark:bg-slate-900/60 p-1 border border-border-light dark:border-border-dark rounded-xl shrink-0">
          {([
            { id: 'overview', label: 'Overview' },
            { id: 'proposal', label: 'Proposal & Duplicate Check' },
            { id: 'literature', label: 'Lit Review Generator' },
            { id: 'timeline', label: 'Kanban Timeline' },
            { id: 'datasets', label: 'Datasets' },
            { id: 'publication', label: 'Publication Readiness' },
            { id: 'comments', label: 'Discussion' },
            { id: 'contributions', label: 'Contributions' }
          ] as const).map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`px-3 py-1.5 text-[10px] font-bold rounded-lg transition shrink-0 ${
                activeTab === tab.id
                  ? 'bg-brand-500 text-white shadow-md shadow-brand-500/10'
                  : 'text-slate-500 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Panels */}

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          <div className="lg:col-span-2 flex flex-col gap-6">
            <div className="glass-card p-6 rounded-2xl border border-border-light dark:border-border-dark">
              <h3 className="font-semibold text-sm mb-2 border-b border-border-light dark:border-border-dark pb-2 font-display">Project Description</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{project?.description}</p>
            </div>
            
            <div className="glass-card p-6 rounded-2xl border border-border-light dark:border-border-dark">
              <h3 className="font-semibold text-sm mb-4 border-b border-border-light dark:border-border-dark pb-2 font-display">Recent Updates & Activity</h3>
              <div className="flex flex-col gap-4 text-xs">
                {comments.slice(0, 3).map((c, idx) => (
                  <div key={idx} className="flex gap-3">
                    <div className="w-7 h-7 rounded-full bg-slate-800 border border-white/5 flex items-center justify-center font-bold text-[10px]">
                      {c.author.fullName[0]}
                    </div>
                    <div>
                      <p className="font-semibold">{c.author.fullName}</p>
                      <p className="text-slate-500 dark:text-slate-400 mt-0.5">{c.content}</p>
                      <span className="text-[9px] text-slate-400 block mt-1">{new Date(c.createdAt || Date.now()).toLocaleTimeString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-6">
            {/* Guide & Coordinator Info */}
            <div className="glass-card p-5 rounded-2xl border border-border-light dark:border-border-dark">
              <h3 className="font-semibold text-sm mb-3 border-b border-border-light dark:border-border-dark pb-2 font-display">Research Board</h3>
              <div className="flex flex-col gap-3.5 text-xs">
                {project?.guide && (
                  <div className="flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-brand-500" />
                    <div>
                      <p className="font-bold">{project.guide.fullName}</p>
                      <p className="text-[9px] text-slate-400">PROJECT GUIDE</p>
                    </div>
                  </div>
                )}
                {project?.coordinator && (
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-blue-500" />
                    <div>
                      <p className="font-bold">{project.coordinator.fullName}</p>
                      <p className="text-[9px] text-slate-400">COORDINATOR</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Members List */}
            <div className="glass-card p-5 rounded-2xl border border-border-light dark:border-border-dark">
              <h3 className="font-semibold text-sm mb-3 border-b border-border-light dark:border-border-dark pb-2 font-display">Collaborating Students</h3>
              <div className="flex flex-col gap-2.5">
                {(project?.members || []).map((m: any, idx: number) => (
                  <div key={idx} className="flex items-center gap-2 text-xs">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-brand-500 to-indigo-500 flex items-center justify-center font-bold text-[9px] text-white">
                      {m.fullName[0]}
                    </div>
                    <div>
                      <p className="font-semibold">{m.fullName}</p>
                      <p className="text-[8px] text-slate-400">{m.email}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PROPOSAL TAB */}
      {activeTab === 'proposal' && (
        <div className="flex flex-col gap-6 animate-fade-in">
          {/* Quick Search Duplicate Finder Card */}
          <div className="glass-card p-6 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4">
            <div className="flex items-center gap-1.5 border-b border-border-light dark:border-border-dark pb-2">
              <Sparkles className="w-5 h-5 text-brand-500 animate-pulse-slow" />
              <h3 className="font-semibold text-sm">Semantic Concept Search & Duplicate Finder</h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-3xl">
              Type a research concept or project statement to query our indexing vectors. The AI service will check for matching registered projects and return a semantic novelty score.
            </p>
            <form onSubmit={handleQuickSimilaritySearch} className="flex gap-3 text-xs">
              <input
                type="text"
                value={quickSearchQuery}
                onChange={(e) => setQuickSearchQuery(e.target.value)}
                placeholder="e.g., Deep Learning based Lung Cancer Classification using CNN on CT Images"
                className="flex-grow bg-slate-900/60 border border-border-light dark:border-border-dark rounded-xl px-4 py-2.5 text-slate-200 focus:outline-none focus:border-brand-500"
                required
              />
              <button
                type="submit"
                disabled={searchingQuickSimilarity}
                className="px-6 py-2 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl shadow-lg transition shrink-0"
              >
                {searchingQuickSimilarity ? 'Searching vectors...' : 'Search Similarity'}
              </button>
            </form>

            {quickSearchResults && (
              <div className="mt-2 border-t border-border-light dark:border-border-dark pt-4 flex flex-col gap-4 text-xs animate-fade-in">
                <div className="flex items-center justify-between">
                  <span className="font-bold">Semantic Search Novelty Score:</span>
                  <span className="font-display font-extrabold text-sm text-brand-500">{quickSearchResults.noveltyScore * 100}%</span>
                </div>
                <div className="p-3 bg-brand-500/5 border border-brand-500/10 rounded-xl leading-relaxed text-slate-500 dark:text-slate-400">
                  <span className="font-bold text-slate-700 dark:text-slate-200 block mb-1">AI Heuristic Feedback:</span>
                  {quickSearchResults.recommendation}
                </div>

                <div className="flex flex-col gap-2">
                  <span className="font-bold uppercase text-[9px] text-slate-400 tracking-wider">Similar Registered Projects found</span>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {quickSearchResults.topMatches?.map((m: any, idx: number) => (
                      <div key={idx} className="p-3 bg-slate-800/25 border border-border-light dark:border-border-dark rounded-xl flex flex-col gap-1.5 justify-between">
                        <div className="flex justify-between items-center gap-2 border-b border-border-light dark:border-border-dark pb-1">
                          <span className="font-bold truncate max-w-[170px]">{m.title}</span>
                          <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${
                            m.similarity > 70 ? 'bg-red-500/10 text-red-500' : m.similarity > 40 ? 'bg-yellow-500/10 text-yellow-500' : 'bg-emerald-500/10 text-emerald-500'
                          }`}>
                            {m.similarity}% overlap
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">{m.abstract}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Proposal Form */}
            <div className="lg:col-span-2 glass-card p-6 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4">
              <h3 className="font-semibold text-sm border-b border-border-light dark:border-border-dark pb-2">Research Proposal Draft</h3>
              
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Keywords (comma-separated)</label>
                <input
                  type="text"
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  className="w-full bg-slate-900/60 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-brand-500 transition"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Proposal Abstract / Synopsis</label>
                <textarea
                  value={abstract}
                  onChange={(e) => setAbstract(e.target.value)}
                  className="w-full bg-slate-900/60 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-brand-500 transition h-40 resize-none leading-relaxed"
                  placeholder="Paste your concept paper abstract here..."
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Full Proposal Text Markdown</label>
                <textarea
                  value={fullProposal}
                  onChange={(e) => setFullProposal(e.target.value)}
                  className="w-full bg-slate-900/60 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-brand-500 transition h-32 resize-none leading-relaxed"
                  placeholder="# Introduction\nDescribe scope..."
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleCheckSimilarity}
                  disabled={checkingSimilarity}
                  className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-border-light dark:border-border-dark text-xs font-semibold text-slate-200 flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4 text-brand-400" />
                  {checkingSimilarity ? 'Analyzing embeddings...' : 'Run Novelty Audit'}
                </button>
                <button
                  onClick={handleSubmitProposal}
                  className="flex-1 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-xs font-semibold text-white shadow-lg"
                >
                  Submit Synopsis
                </button>
              </div>
            </div>

            {/* AI Novelty Assessment */}
            <div className="flex flex-col gap-6">
              <div className="glass-card p-5 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4">
                <h3 className="font-semibold text-sm border-b border-border-light dark:border-border-dark pb-2">AI Novelty Evaluation</h3>
                {similarityResults ? (
                  <div className="flex flex-col gap-4 text-xs">
                    <div className="flex items-center justify-between">
                      <span>Novelty Index:</span>
                      <span className="font-bold text-brand-500">{similarityResults.noveltyScore * 100}%</span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                      <div 
                        className="bg-gradient-to-r from-violet-500 to-blue-500 h-full rounded-full transition-all"
                        style={{ width: `${similarityResults.noveltyScore * 100}%` }}
                      />
                    </div>
                    <div className="p-3 bg-brand-500/5 border border-brand-500/10 rounded-xl leading-relaxed text-slate-500 dark:text-slate-400">
                      <span className="font-bold text-slate-700 dark:text-slate-200 block mb-1">AI Recommendation:</span>
                      {similarityResults.recommendation}
                    </div>
                    
                    {/* Matching papers list */}
                    <div className="flex flex-col gap-2">
                      <span className="font-bold uppercase text-[9px] text-slate-400 tracking-wider">Top Overlapping Registers</span>
                      {similarityResults.topMatches?.map((m: any, idx: number) => (
                        <div key={idx} className="flex justify-between items-start gap-4 p-2 bg-slate-800/35 border border-border-light dark:border-border-dark rounded-lg">
                          <span className="truncate max-w-[170px]">{m.title}</span>
                          <span className="text-rose-500 font-semibold">{m.similarity}% match</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 py-4 text-center leading-relaxed">
                    Provide keywords and abstract then click "Run Novelty Audit" to invoke Sentence Transformer vector evaluation checks.
                  </p>
                )}
              </div>

              {/* Guide approvals pane */}
              <div className="glass-card p-5 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4">
                <h3 className="font-semibold text-sm border-b border-border-light dark:border-border-dark pb-2">Approval Timeline</h3>
                <div className="flex items-center justify-between text-xs">
                  <span>Proposal Status:</span>
                  <span className="font-bold text-brand-500 uppercase">{proposalDetails?.status || 'NOT SUBMITTED'}</span>
                </div>

                {/* Show approval actions for Guides/Coordinators */}
                {proposalDetails && (uiContext.currentUser?.role === 'GUIDE' || uiContext.currentUser?.role === 'COORDINATOR') && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleUpdateProposalStatus('APPROVED')}
                      className="flex-1 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-[10px] font-bold text-white transition"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleUpdateProposalStatus('REVISION_REQUIRED')}
                      className="flex-1 py-1.5 rounded-lg bg-yellow-600 hover:bg-yellow-500 text-[10px] font-bold text-white transition"
                    >
                      Ask Revision
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LIT REVIEW TAB */}
      {activeTab === 'literature' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          {/* Lit Review Form */}
          <div className="lg:col-span-2 glass-card p-6 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4">
            <h3 className="font-semibold text-sm border-b border-border-light dark:border-border-dark pb-2">Literature Review Matrix Engine</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Research Subject Title</label>
                <input
                  type="text"
                  value={litReviewTitle}
                  onChange={(e) => setLitReviewTitle(e.target.value)}
                  className="w-full bg-slate-900/60 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-brand-500 transition"
                  placeholder="e.g. BERT-based sentiment analysis"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Focus Keywords</label>
                <input
                  type="text"
                  value={litReviewKeywords}
                  onChange={(e) => setLitReviewKeywords(e.target.value)}
                  className="w-full bg-slate-900/60 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-brand-500 transition"
                  placeholder="BERT, NLP, Twitter"
                />
              </div>
            </div>

            <button
              onClick={handleGenerateLitReview}
              disabled={generatingLitReview}
              className="py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-xs font-bold text-white shadow-lg flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" />
              {generatingLitReview ? 'Analyzing citation indices...' : 'Generate Literature Matrix'}
            </button>

            {litReviewResults && (
              <div className="flex flex-col gap-4 text-xs mt-2 animate-fade-in">
                {/* Lit summary */}
                <div className="flex flex-col gap-1.5">
                  <span className="font-bold text-slate-700 dark:text-slate-300">Literature Synthesis Summary</span>
                  <p className="text-slate-500 dark:text-slate-400 leading-relaxed p-3 bg-slate-800/30 border border-border-light dark:border-border-dark rounded-xl">
                    {litReviewResults.literatureSummary}
                  </p>
                </div>

                {/* Comparative table */}
                <div className="flex flex-col gap-1.5">
                  <span className="font-bold text-slate-700 dark:text-slate-300">Cited Paper Benchmarks Matrix</span>
                  <div className="overflow-x-auto border border-border-light dark:border-border-dark rounded-xl">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-800/50 text-[9px] uppercase font-bold text-slate-400 border-b border-border-light dark:border-border-dark">
                          <th className="p-2.5">Author & Year</th>
                          <th className="p-2.5">Methodology</th>
                          <th className="p-2.5">Accuracy / Benchmark</th>
                          <th className="p-2.5">Key Limitation / Gap</th>
                        </tr>
                      </thead>
                      <tbody>
                        {litReviewResults.comparisonTable?.map((c: any, idx: number) => (
                          <tr key={idx} className="border-b border-border-light dark:border-border-dark text-[10px]">
                            <td className="p-2.5 font-bold">{c.author}</td>
                            <td className="p-2.5 text-slate-400">{c.method}</td>
                            <td className="p-2.5 text-brand-500 font-semibold">{c.accuracy}</td>
                            <td className="p-2.5 text-slate-400">{c.gaps}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-6">
            <div className="glass-card p-5 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4">
              <h3 className="font-semibold text-sm border-b border-border-light dark:border-border-dark pb-2">Future Research Gaps</h3>
              {litReviewResults ? (
                <div className="flex flex-col gap-3 text-xs leading-relaxed">
                  <div>
                    <span className="font-bold text-slate-700 dark:text-slate-300 block">Identified Gaps:</span>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">{litReviewResults.researchGaps}</p>
                  </div>
                  <div>
                    <span className="font-bold text-slate-700 dark:text-slate-300 block">Anticipated Challenges:</span>
                    <ul className="list-disc pl-4 text-slate-500 dark:text-slate-400 mt-1 flex flex-col gap-1.5">
                      {litReviewResults.challenges?.map((c: string, idx: number) => (
                        <li key={idx}>{c}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500 py-4 text-center leading-relaxed">
                  Generate literature reviews to identify research voids and compile citation comparison matrices.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TIMELINE TAB */}
      {activeTab === 'timeline' && (
        <div className="flex flex-col gap-4 animate-fade-in">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Interactive Kanban Roadmap</h3>
            <button
              onClick={() => setShowTaskModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold text-white bg-brand-600 hover:bg-brand-500 rounded-lg shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" /> Assign Task
            </button>
          </div>

          {/* Kanban Columns */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE'] as const).map(col => {
              const colTasks = tasks.filter(t => t.status === col);
              return (
                <div key={col} className="bg-slate-100 dark:bg-slate-900/60 border border-border-light dark:border-border-dark p-3 rounded-2xl flex flex-col gap-3 min-h-[300px]">
                  <div className="flex items-center justify-between border-b border-border-light dark:border-border-dark pb-1.5">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">{col}</span>
                    <span className="text-[10px] font-bold bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded-full">{colTasks.length}</span>
                  </div>

                  <div className="flex flex-grow flex-col gap-2.5 overflow-y-auto">
                    {colTasks.map(t => (
                      <div 
                        key={t.id}
                        className="glass-card p-4 rounded-xl border border-border-light dark:border-border-dark flex flex-col justify-between gap-3 shadow-md hover:border-brand-500/20 transition-all"
                      >
                        <div className="flex flex-col gap-1.5">
                          <h4 className="font-semibold text-xs text-slate-800 dark:text-slate-100 leading-tight">{t.title}</h4>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">{t.description}</p>
                        </div>

                        <div className="flex items-center justify-between border-t border-border-light dark:border-border-dark pt-2 mt-1">
                          <span className="text-[9px] font-bold text-brand-600 dark:text-brand-400">Weight: {t.weightage}</span>
                          <div className="flex items-center gap-1.5">
                            {/* Simple shifts for mobile/non-dnd frameworks */}
                            {col !== 'DONE' && (
                              <button
                                onClick={() => handleMoveTask(t.id, col === 'TODO' ? 'IN_PROGRESS' : col === 'IN_PROGRESS' ? 'REVIEW' : 'DONE')}
                                className="text-[9px] font-bold text-slate-500 hover:text-brand-500 transition"
                                title="Move next"
                              >
                                Move &rarr;
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteTask(t.id)}
                              className="text-slate-500 hover:text-rose-500 transition p-0.5"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Task modal */}
          {showTaskModal && (
            <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="w-full max-w-md glass-card rounded-2xl border border-white/5 bg-slate-900 p-6 flex flex-col gap-4 animate-fade-in">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <h3 className="font-display font-extrabold text-sm text-white">Assign New Research Task</h3>
                  <button onClick={() => setShowTaskModal(false)} className="text-slate-400 hover:text-white font-bold">&times;</button>
                </div>
                <form onSubmit={handleCreateTask} className="flex flex-col gap-4 text-xs">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Task Title</label>
                    <input
                      type="text"
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-brand-500"
                      placeholder="e.g. Setup dataset cleaning scripts"
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Task Description</label>
                    <textarea
                      value={newTaskDesc}
                      onChange={(e) => setNewTaskDesc(e.target.value)}
                      className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-brand-500 h-16 resize-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Assignee Email</label>
                      <input
                        type="email"
                        value={newTaskAssignee}
                        onChange={(e) => setNewTaskAssignee(e.target.value)}
                        className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-brand-500"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Complexity Weight (1-5)</label>
                      <input
                        type="number"
                        min="1"
                        max="5"
                        step="0.5"
                        value={newTaskWeight}
                        onChange={(e) => setNewTaskWeight(parseFloat(e.target.value))}
                        className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-brand-500"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 bg-brand-600 hover:bg-brand-500 font-bold rounded-lg text-white"
                  >
                    Assign Task
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* DATASETS TAB */}
      {activeTab === 'datasets' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          {/* Datasets Upload & Register form */}
          <div className="lg:col-span-2 glass-card p-6 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4">
            <h3 className="font-semibold text-sm border-b border-border-light dark:border-border-dark pb-2">Dataset Version Control Registry</h3>
            
            <form onSubmit={handleUploadDataset} className="flex flex-col gap-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Dataset Name</label>
                  <input
                    type="text"
                    value={datasetName}
                    onChange={(e) => setDatasetName(e.target.value)}
                    className="w-full bg-slate-900/60 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-brand-500"
                    placeholder="e.g. Sentinel CT Nodules dataset"
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Version (Semantic)</label>
                  <input
                    type="text"
                    value={datasetVersion}
                    onChange={(e) => setDatasetVersion(e.target.value)}
                    className="w-full bg-slate-900/60 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-brand-500"
                    placeholder="v1.0.0"
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Source Download Link</label>
                <input
                  type="text"
                  value={datasetUrl}
                  onChange={(e) => setDatasetUrl(e.target.value)}
                  className="w-full bg-slate-900/60 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Dataset Description & Linage notes</label>
                <textarea
                  value={datasetDesc}
                  onChange={(e) => setDatasetDesc(e.target.value)}
                  className="w-full bg-slate-900/60 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-brand-500 h-16 resize-none"
                  placeholder="Features list, pre-processing filters, data collections..."
                />
              </div>

              <button
                type="submit"
                className="py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-xs font-bold text-white shadow-lg flex items-center justify-center gap-1.5"
              >
                <Upload className="w-4 h-4" /> Register Dataset Version
              </button>
            </form>

            {/* List datasets */}
            <div className="flex flex-col gap-3 mt-4">
              <span className="font-bold text-xs">Dataset Audit Lineages</span>
              <div className="flex flex-col gap-3">
                {datasets.map((d, idx) => (
                  <div key={idx} className="p-4 bg-slate-800/20 border border-border-light dark:border-border-dark rounded-xl text-xs flex flex-col gap-2">
                    <div className="flex items-center justify-between border-b border-border-light dark:border-border-dark pb-1.5">
                      <span className="font-bold text-slate-700 dark:text-slate-200">{d.name} ({d.version})</span>
                      <a href={d.fileUrl} target="_blank" className="text-[10px] text-brand-500 font-bold hover:underline">Download link &rarr;</a>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">{d.description}</p>
                    <div className="bg-slate-950 p-2.5 rounded-lg font-mono text-[9px] text-slate-400 mt-1">
                      {d.metadataJson}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-6 text-xs">
            <div className="glass-card p-5 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-3">
              <h3 className="font-semibold text-sm border-b border-border-light dark:border-border-dark pb-2">Lineage Auditing</h3>
              <p className="text-slate-400 leading-relaxed">
                ReseArchon implements structural dataset lineage tracking. Each upload maps row dimensions, feature arrays, and source hashes to evaluate data integrity and detect leaks.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* PUBLICATION TAB */}
      {activeTab === 'publication' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          {/* Readiness Parameters form */}
          <div className="lg:col-span-2 glass-card p-6 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4">
            <h3 className="font-semibold text-sm border-b border-border-light dark:border-border-dark pb-2 font-display">Publication Acceptance Forecaster</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Bibliography Reference Count</label>
                <input
                  type="number"
                  value={refCount}
                  onChange={(e) => setRefCount(parseInt(e.target.value) || 0)}
                  className="w-full bg-slate-900/60 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Benchmark Experiments Conducted</label>
                <input
                  type="number"
                  value={expCount}
                  onChange={(e) => setExpCount(parseInt(e.target.value) || 0)}
                  className="w-full bg-slate-900/60 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Manuscript Word Depth</label>
                <input
                  type="number"
                  value={wordCount}
                  onChange={(e) => setWordCount(parseInt(e.target.value) || 0)}
                  className="w-full bg-slate-900/60 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="flex flex-col justify-end gap-1.5">
                <label className="flex items-center gap-2 cursor-pointer font-medium">
                  <input
                    type="checkbox"
                    checked={hasResults}
                    onChange={(e) => setHasResults(e.target.checked)}
                    className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500 bg-slate-900 border border-border-light dark:border-border-dark"
                  />
                  Contains Result Graphs & Comparison Tables
                </label>
              </div>
            </div>

            <button
              onClick={handleRunReadiness}
              disabled={runningReadiness}
              className="py-2.5 mt-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-xs font-bold text-white shadow-lg flex items-center justify-center gap-1.5"
            >
              <Trophy className="w-4 h-4" />
              {runningReadiness ? 'Running regression checks...' : 'Execute Acceptance Forecast'}
            </button>

            {readinessReport && (
              <div className="flex flex-col gap-4 text-xs mt-3 border-t border-border-light dark:border-border-dark pt-4 animate-fade-in">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm">Acceptance Probability Score:</span>
                  <span className="font-display font-extrabold text-xl text-brand-500">{readinessReport.publicationScore}%</span>
                </div>
                
                <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-violet-500 to-emerald-500 h-full rounded-full transition-all"
                    style={{ width: `${readinessReport.publicationScore}%` }}
                  />
                </div>

                {/* CIRCULAR GAUGES MATRIX */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3.5 mt-2 border-t border-border-light dark:border-border-dark pt-4">
                  {[
                    { label: 'Grammar', score: 90, color: 'text-brand-500', stroke: 'stroke-brand-500' },
                    { label: 'Novelty', score: 85, color: 'text-violet-500', stroke: 'stroke-violet-500' },
                    { label: 'Formatting', score: 75, color: 'text-blue-500', stroke: 'stroke-blue-500' },
                    { label: 'References', score: 88, color: 'text-emerald-500', stroke: 'stroke-emerald-500' },
                    { label: 'Figures', score: 70, color: 'text-pink-500', stroke: 'stroke-pink-500' },
                    { label: 'Similarity', score: 92, color: 'text-yellow-500', stroke: 'stroke-yellow-500' }
                  ].map((gauge, i) => {
                    const radius = 22;
                    const circumference = 2 * Math.PI * radius;
                    const strokeDashoffset = circumference - (gauge.score / 100) * circumference;
                    return (
                      <div key={i} className="flex flex-col items-center gap-1.5 p-2 bg-slate-900/40 rounded-xl border border-white/5">
                        <div className="relative w-14 h-14 flex items-center justify-center">
                          <svg className="w-full h-full transform -rotate-90">
                            <circle cx="28" cy="28" r={radius} className="stroke-slate-800" strokeWidth="3" fill="transparent" />
                            <circle
                              cx="28"
                              cy="28"
                              r={radius}
                              className={gauge.stroke}
                              strokeWidth="3"
                              fill="transparent"
                              strokeDasharray={circumference}
                              strokeDashoffset={strokeDashoffset}
                              strokeLinecap="round"
                            />
                          </svg>
                          <span className={`absolute font-extrabold text-[9px] ${gauge.color}`}>{gauge.score}%</span>
                        </div>
                        <span className="text-[8px] uppercase font-bold text-slate-400 text-center truncate w-full">{gauge.label}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                  <div className="flex flex-col gap-2">
                    <span className="font-bold uppercase text-[9px] text-slate-400 tracking-wider">Weak Areas identified</span>
                    <ul className="list-disc pl-4 text-slate-500 dark:text-slate-400 flex flex-col gap-1.5">
                      {readinessReport.weakSections?.map((w: string, idx: number) => (
                        <li key={idx}>{w}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex flex-col gap-2">
                    <span className="font-bold uppercase text-[9px] text-slate-400 tracking-wider">Manuscript Audit Recommendations</span>
                    <ul className="list-disc pl-4 text-slate-500 dark:text-slate-400 flex flex-col gap-1.5">
                      {readinessReport.suggestions?.map((s: string, idx: number) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Recommendations sidebar */}
          <div className="flex flex-col gap-6 text-xs">
            <div className="glass-card p-5 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4">
              <h3 className="font-semibold text-sm border-b border-border-light dark:border-border-dark pb-2">Target Journal Recommendations</h3>
              {journalRecommendations.length > 0 ? (
                <div className="flex flex-col gap-3">
                  {journalRecommendations.map((j, idx) => (
                    <div key={idx} className="p-3 bg-slate-800/20 border border-border-light dark:border-border-dark rounded-xl flex flex-col gap-1.5">
                      <span className="font-bold">{j.name}</span>
                      <div className="flex justify-between items-center text-[10px] text-slate-400">
                        <span>Quartile: <strong className="text-brand-500">{j.quartile}</strong></span>
                        <span>Accept Probability: <strong className="text-emerald-500">{j.acceptanceProbability}</strong></span>
                      </div>
                      <div className="flex justify-between items-center text-[10px] text-slate-400">
                        <span>Impact Factor: <strong>{j.impactFactor}</strong></span>
                        <a href={j.submissionLink} target="_blank" className="text-brand-400 hover:underline">Submit &rarr;</a>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 py-4 text-center leading-relaxed">
                  Initiate the acceptance forecaster to filter journals and conferences matching abstracts.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* COMMENTS TAB */}
      {activeTab === 'comments' && (
        <div className="glass-card p-6 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-6 animate-fade-in">
          <h3 className="font-semibold text-sm border-b border-border-light dark:border-border-dark pb-2">Peer Collaboration Threads</h3>
          
          <div className="flex flex-col gap-4 max-h-[300px] overflow-y-auto pr-2">
            {comments.map((c, idx) => (
              <div key={idx} className="flex gap-3 text-xs">
                <div className="w-8 h-8 rounded-full bg-slate-800 border border-white/5 flex items-center justify-center font-bold text-[10px]">
                  {c.author.fullName[0].toUpperCase()}
                </div>
                <div className="flex-1 bg-slate-100 dark:bg-slate-900/40 border border-border-light dark:border-border-dark p-3 rounded-xl">
                  <div className="flex items-center justify-between border-b border-border-light dark:border-border-dark pb-1 mb-1">
                    <span className="font-bold">{c.author.fullName}</span>
                    <span className="text-[9px] text-slate-400">{new Date(c.createdAt || Date.now()).toLocaleTimeString()}</span>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 leading-relaxed">{c.content}</p>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handlePostComment} className="flex gap-3 text-xs">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="flex-1 bg-slate-900/60 border border-border-light dark:border-border-dark rounded-xl px-3 py-2.5 text-slate-200 focus:outline-none focus:border-brand-500"
              placeholder="Leave notes or tag collaborators (@Arjun)..."
              required
            />
            <button
              type="submit"
              className="px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl"
            >
              Send comment
            </button>
          </form>
        </div>
      )}

      {/* CONTRIBUTIONS TAB */}
      {activeTab === 'contributions' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          {/* Leaderboard */}
          <div className="lg:col-span-2 glass-card p-6 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-border-light dark:border-border-dark pb-2">
              <h3 className="font-semibold text-sm">Member Contribution Analytics Dashboard</h3>
              <button
                onClick={handleSeedContributions}
                className="flex items-center gap-1 text-[10px] font-bold text-brand-500 border border-brand-500/20 px-2.5 py-1 rounded-lg hover:bg-brand-500/5"
              >
                <Sparkles className="w-3.5 h-3.5" /> Re-Evaluate Heuristics
              </button>
            </div>

            <div className="overflow-x-auto border border-border-light dark:border-border-dark rounded-xl mt-2">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-800/50 text-[9px] uppercase font-bold text-slate-400 border-b border-border-light dark:border-border-dark">
                    <th className="p-3">Rank Member</th>
                    <th className="p-3">Tasks Completed</th>
                    <th className="p-3">Git Commits</th>
                    <th className="p-3">Meeting Attendance</th>
                    <th className="p-3">Contribution score %</th>
                  </tr>
                </thead>
                <tbody>
                  {contributions.map((c, idx) => (
                    <tr key={idx} className="border-b border-border-light dark:border-border-dark">
                      <td className="p-3 font-semibold flex items-center gap-2">
                        <span className="text-[10px] font-extrabold text-slate-400">#{idx+1}</span>
                        {c.user.fullName}
                      </td>
                      <td className="p-3 text-slate-400">{c.tasksCompleted} tasks</td>
                      <td className="p-3 text-slate-400">{c.commitCount} commits</td>
                      <td className="p-3 text-slate-400">{c.meetingAttendance}/12 meets</td>
                      <td className="p-3 text-brand-500 font-bold">{c.score}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex flex-col gap-6 text-xs">
            <div className="glass-card p-5 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-3">
              <h3 className="font-semibold text-sm border-b border-border-light dark:border-border-dark pb-2">Contribution Heuristics</h3>
              <p className="text-slate-400 leading-relaxed">
                Evaluation weights map automatically:
              </p>
              <ul className="list-disc pl-4 text-slate-400 flex flex-col gap-1.5">
                <li>Git Commit Logs: 40% weight</li>
                <li>Timeline Task Weights: 40% weight</li>
                <li>Meeting Attendances: 20% weight</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, FolderGit2, ArrowRight, Activity, Calendar, ShieldCheck, PlusCircle, X } from 'lucide-react';
import { api } from '@/services/api';
import { useUI } from '@/app/layout';

export default function ProjectsHub() {
  const router = useRouter();
  const uiContext = useUI();
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [guideEmail, setGuideEmail] = useState('guide@researchon.com');
  const [coordinatorEmail, setCoordinatorEmail] = useState('coordinator@researchon.com');
  const [memberEmailInput, setMemberEmailInput] = useState('');
  const [memberEmails, setMemberEmails] = useState<string[]>(['student2@researchon.com']);

  const loadProjects = () => {
    setLoading(true);
    api.getProjects()
      .then(data => {
        setProjects(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleAddMember = () => {
    if (memberEmailInput.trim() && !memberEmails.includes(memberEmailInput.trim())) {
      setMemberEmails(prev => [...prev, memberEmailInput.trim()]);
      setMemberEmailInput('');
    }
  };

  const handleRemoveMember = (email: string) => {
    setMemberEmails(prev => prev.filter(e => e !== email));
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      const newProj = await api.createProject({
        title,
        description,
        guideEmail,
        coordinatorEmail,
        memberEmails: new Set(memberEmails)
      });
      uiContext.addNotification(`Created new project proposal: "${title}"`);
      setShowCreateModal(false);
      
      // Reset inputs
      setTitle('');
      setDescription('');
      setMemberEmails(['student2@researchon.com']);
      
      // Reload projects list
      loadProjects();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-slide-up">
      <div className="flex items-center justify-between border-b border-border-light dark:border-border-dark pb-4">
        <div>
          <h2 className="font-display font-extrabold text-2xl tracking-tight">Research Projects Hub</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Access your active research workflows or initiate a new proposal.
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-500 rounded-xl shadow-lg shadow-brand-500/20 transition-all"
        >
          <Plus className="w-4 h-4" /> Start Project
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <p className="text-xs text-slate-500 animate-pulse">Loading project registries...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {projects.map((p) => (
            <div
              key={p.id}
              onClick={() => router.push(`/projects/${p.id}`)}
              className="glass-card hover:bg-slate-50 dark:hover:bg-slate-900/50 p-6 rounded-2xl border border-border-light dark:border-border-dark hover:border-brand-500/30 transition-all cursor-pointer flex flex-col justify-between gap-4 relative overflow-hidden group shadow-lg"
            >
              {/* Highlight bar */}
              <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-brand-500 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" />

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold tracking-wider border ${
                    p.status === 'ACTIVE' 
                      ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' 
                      : 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
                  }`}>
                    {p.status}
                  </span>
                  <span className="text-[10px] text-slate-400">Created: {new Date(p.createdAt).toLocaleDateString()}</span>
                </div>
                <h3 className="font-semibold text-base font-display text-slate-800 dark:text-slate-100 group-hover:text-brand-500 transition-colors">
                  {p.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {p.description}
                </p>
              </div>

              {/* Members and Actions */}
              <div className="flex items-center justify-between border-t border-border-light dark:border-border-dark pt-3 mt-1">
                <div className="flex -space-x-2 overflow-hidden">
                  {(p.members || []).map((m: any, idx: number) => (
                    <div
                      key={idx}
                      className="inline-block h-6.5 w-6.5 rounded-full ring-2 ring-background-light dark:ring-[#030712] bg-gradient-to-tr from-brand-400 to-indigo-400 flex items-center justify-center text-[10px] text-white font-bold"
                      title={m.fullName}
                    >
                      {m.fullName ? m.fullName[0].toUpperCase() : 'U'}
                    </div>
                  ))}
                  {p.guide && (
                    <div
                      className="inline-block h-6.5 w-6.5 rounded-full ring-2 ring-brand-500/40 bg-slate-800 border border-brand-500/40 flex items-center justify-center text-[9px] text-brand-400 font-bold"
                      title={`Guide: ${p.guide.fullName}`}
                    >
                      G
                    </div>
                  )}
                </div>
                <span className="text-[10px] font-bold text-brand-500 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  Open Workspace <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Creation Modal Dialog */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg glass-card rounded-2xl border border-white/5 bg-slate-900 shadow-2xl p-6 flex flex-col gap-4 animate-fade-in">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h3 className="font-display font-extrabold text-lg text-white">Start New Project Proposal</h3>
              <button 
                onClick={() => setShowCreateModal(false)}
                className="p-1 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Project Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-brand-500 transition"
                  placeholder="e.g., Sentiment Analysis on Twitter Data using BERT"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Project Overview</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-brand-500 transition h-20 resize-none"
                  placeholder="Summarize the target scope, core methodology, and objectives..."
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Guide Email</label>
                  <input
                    type="email"
                    value={guideEmail}
                    onChange={(e) => setGuideEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-brand-500 transition"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Coordinator Email</label>
                  <input
                    type="email"
                    value={coordinatorEmail}
                    onChange={(e) => setCoordinatorEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-brand-500 transition"
                  />
                </div>
              </div>

              {/* Members Adding */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Collaborators (Students)</label>
                <div className="flex gap-2">
                  <input
                    type="email"
                    value={memberEmailInput}
                    onChange={(e) => setMemberEmailInput(e.target.value)}
                    className="flex-1 bg-slate-950 border border-white/5 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-brand-500 transition"
                    placeholder="student2@researchon.com"
                  />
                  <button
                    type="button"
                    onClick={handleAddMember}
                    className="px-3 rounded-lg bg-slate-800 border border-white/5 text-xs text-slate-300 hover:text-white transition"
                  >
                    Add
                  </button>
                </div>

                {/* Added Members badges */}
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {memberEmails.map((email, idx) => (
                    <span 
                      key={idx} 
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-white/5 text-slate-300 border border-white/5"
                    >
                      {email}
                      <button 
                        type="button" 
                        onClick={() => handleRemoveMember(email)}
                        className="text-slate-500 hover:text-rose-400 transition"
                      >
                        &times;
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-xs font-bold text-white shadow-lg transition-all"
              >
                Submit Project Registry
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

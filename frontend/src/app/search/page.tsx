'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, Sparkles, FileText, User, Database, Layers, Filter } from 'lucide-react';
import { api } from '@/services/api';
import { useUI } from '@/app/layout';

export default function GlobalSmartSearch() {
  const searchParams = useSearchParams();
  const uiContext = useUI();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Filters state
  const [filterType, setFilterType] = useState('ALL');
  const [filterDomain, setFilterDomain] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');

  useEffect(() => {
    const q = searchParams.get('q') || '';
    setQuery(q);
    executeSearch(q);
  }, [searchParams]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeSearch(query);
  };

  const executeSearch = async (searchTerm: string) => {
    setLoading(true);
    try {
      // Fetch both projects and submissions to search across all databases
      const projs = await api.getProjects();
      const subs = await api.getSubmissions();
      
      const allItems = [
        ...projs.map(p => ({ ...p, type: 'Project', source: 'Projects Hub' })),
        ...subs.map(s => ({ ...s, type: 'Submission', source: 'Project Submissions' }))
      ];

      const sLower = searchTerm.toLowerCase().trim();
      let filtered = allItems;

      if (sLower) {
        filtered = allItems.filter(item => 
          item.title.toLowerCase().includes(sLower) ||
          item.description?.toLowerCase().includes(sLower) ||
          item.abstract?.toLowerCase().includes(sLower) ||
          item.domain?.toLowerCase().includes(sLower) ||
          item.techStack?.toLowerCase().includes(sLower) ||
          (item.guide && item.guide.fullName.toLowerCase().includes(sLower)) ||
          (item.members && item.members.some((m: any) => m.fullName.toLowerCase().includes(sLower))) ||
          (item.teamMembers && item.teamMembers.some((t: any) => t.name.toLowerCase().includes(sLower)))
        );
      }

      setResults(filtered);
      uiContext.addNotification(`Smart Search: Found ${filtered.length} matching entities.`);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getResultIcon = (type: string) => {
    switch (type) {
      case 'Project': return <Layers className="w-4 h-4 text-pink-500" />;
      case 'Submission': return <FileText className="w-4 h-4 text-brand-500" />;
      default: return <Database className="w-4 h-4 text-blue-500" />;
    }
  };

  const finalResults = results.filter(item => {
    if (filterType !== 'ALL' && item.type !== filterType) return false;
    if (filterDomain !== 'ALL' && item.domain !== filterDomain && !item.title.toLowerCase().includes(filterDomain.toLowerCase())) return false;
    if (filterStatus !== 'ALL' && item.status !== filterStatus) return false;
    return true;
  });

  return (
    <div className="flex flex-col gap-6 animate-slide-up h-full">
      <div className="border-b border-border-light dark:border-border-dark pb-4">
        <h2 className="font-display font-extrabold text-2xl tracking-tight flex items-center gap-2">
          <Search className="w-6 h-6 text-brand-500" />
          Global Smart Search
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Perform unified indexing searches across active projects, synopses submissions, guides, and datasets.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Left Column: Filters Sidebar */}
        <div className="glass-card p-5 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4 text-xs">
          <div className="flex items-center gap-1.5 border-b border-border-light dark:border-border-dark pb-2">
            <Filter className="w-4 h-4 text-brand-500" />
            <h3 className="font-semibold text-sm">Search Filters</h3>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[9px] uppercase font-bold text-slate-400">Filter by Module</label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="bg-slate-900 border border-border-light dark:border-border-dark rounded-xl px-2 py-2 text-slate-200"
            >
              <option value="ALL">All Modules</option>
              <option value="Project">Projects Hub Only</option>
              <option value="Submission">Project Submissions Only</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[9px] uppercase font-bold text-slate-400">Filter by Domain</label>
            <select
              value={filterDomain}
              onChange={(e) => setFilterDomain(e.target.value)}
              className="bg-slate-900 border border-border-light dark:border-border-dark rounded-xl px-2 py-2 text-slate-200"
            >
              <option value="ALL">All Domains</option>
              <option value="Software">Software Engineering</option>
              <option value="Learning">Machine Learning / CNN</option>
              <option value="Blockchain">Blockchain Networks</option>
              <option value="IoT">IoT / LoRaWAN</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[9px] uppercase font-bold text-slate-400">Filter by Status</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-slate-900 border border-border-light dark:border-border-dark rounded-xl px-2 py-2 text-slate-200"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="PROPOSED">PROPOSED</option>
              <option value="SUBMITTED">SUBMITTED</option>
              <option value="APPROVED">APPROVED</option>
              <option value="COMPLETED">COMPLETED</option>
            </select>
          </div>
        </div>

        {/* Right Column: Search bar & Unified Results List */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <div className="relative flex-grow">
              <Search className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by student name, guide email, tech stack..."
                className="w-full bg-slate-900 border border-border-light dark:border-border-dark rounded-xl pl-9 pr-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-brand-500"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2 bg-brand-600 hover:bg-brand-500 font-bold rounded-xl text-xs text-white"
            >
              Search
            </button>
          </form>

          {loading ? (
            <div className="flex items-center justify-center py-20 text-xs text-slate-500">
              <p className="animate-pulse">Querying database indexes...</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3.5">
              <span className="font-bold text-xs text-slate-500 dark:text-slate-400">
                Search Results ({finalResults.length} matches found)
              </span>

              {finalResults.length > 0 ? (
                finalResults.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 bg-slate-800/15 border border-border-light dark:border-border-dark rounded-2xl flex flex-col gap-2 hover:border-slate-700 transition"
                  >
                    <div className="flex justify-between items-center gap-4">
                      <div className="flex items-center gap-2">
                        {getResultIcon(item.type)}
                        <span className="font-bold text-xs truncate max-w-[280px]">{item.title}</span>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-white/5 border border-white/5 text-[8px] font-bold uppercase text-slate-400">
                        {item.source}
                      </span>
                    </div>

                    <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {item.description || item.abstract}
                    </p>

                    <div className="flex gap-4 text-[9px] text-slate-400 border-t border-border-light/5 dark:border-border-dark/30 pt-1.5 mt-1">
                      <span>Status: <strong>{item.status}</strong></span>
                      {item.guide && <span>Guide: <strong>{item.guide.fullName}</strong></span>}
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-slate-500 text-xs leading-relaxed glass-card rounded-2xl border border-border-light dark:border-border-dark">
                  No matching projects or synopses found. Try clearing filters or refining your search keywords.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

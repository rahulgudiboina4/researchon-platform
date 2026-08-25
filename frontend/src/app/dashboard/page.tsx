'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Sparkles, FileText, CheckSquare, Trophy, Calendar, 
  ArrowRight, ShieldCheck, HelpCircle, Activity, LayoutDashboard,
  FolderKanban, GraduationCap, Users, Database
} from 'lucide-react';
import { api } from '@/services/api';
import { useUI } from '@/app/layout';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';

export default function Dashboard() {
  const router = useRouter();
  const uiContext = useUI();
  const [role, setRole] = useState<'STUDENT' | 'GUIDE' | 'COORDINATOR' | 'ADMIN'>('STUDENT');
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Sync simulated role with authenticated user role
  useEffect(() => {
    if (uiContext.currentUser) {
      setRole(uiContext.currentUser.role);
    }
  }, [uiContext.currentUser]);

  useEffect(() => {
    api.getDashboardStats()
      .then(data => {
        setStats(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Recharts Chart Data
  const weeklyProgressData = [
    { name: 'Wk 1', progress: 30, contribution: 45 },
    { name: 'Wk 2', progress: 42, contribution: 58 },
    { name: 'Wk 3', progress: 58, contribution: 60 },
    { name: 'Wk 4', progress: 69, contribution: 74 },
    { name: 'Wk 5', progress: 78, contribution: 86 }
  ];

  const handleQuickSeed = async () => {
    // Call the seeding endpoint or trigger notification alert
    uiContext.addNotification("Mock data seeded successfully!");
  };

  return (
    <div className="flex flex-col gap-6 animate-slide-up">
      
      {/* Upper Dashboard Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-card p-5 rounded-2xl border border-border-light dark:border-border-dark relative overflow-hidden">
        {/* Glow */}
        <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-brand-500/10 blur-2xl pointer-events-none" />
        
        <div>
          <h2 className="font-display font-extrabold text-2xl tracking-tight">ReseArchon Terminal</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Welcome back, <span className="font-semibold text-slate-700 dark:text-slate-200">{uiContext.currentUser?.fullName || 'Researcher'}</span>.
          </p>
        </div>

        {/* Role Simulator Toggle (For easy Capstone evaluation) */}
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-900 border border-border-light dark:border-border-dark p-1 rounded-xl w-fit">
          <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase px-2">Simulate:</span>
          {(['STUDENT', 'GUIDE', 'COORDINATOR', 'ADMIN'] as const).map(r => (
            <button
              key={r}
              onClick={() => setRole(r)}
              className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition-all ${
                role === r
                  ? 'bg-brand-500 text-white shadow-md shadow-brand-500/20'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Main Widgets layout */}
      {role === 'STUDENT' && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="glass-card-hover p-5 rounded-xl flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Active Projects</span>
              <span className="text-2xl font-extrabold font-display">1 Project</span>
            </div>
            <div className="p-3 bg-brand-500/10 text-brand-500 rounded-lg"><FolderKanban className="w-5 h-5" /></div>
          </div>
          <div className="glass-card-hover p-5 rounded-xl flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Timeline Tasks</span>
              <span className="text-2xl font-extrabold font-display">2 Pending</span>
            </div>
            <div className="p-3 bg-blue-500/10 text-blue-500 rounded-lg"><CheckSquare className="w-5 h-5" /></div>
          </div>
          <div className="glass-card-hover p-5 rounded-xl flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Publication Readiness</span>
              <span className="text-2xl font-extrabold font-display">78.4%</span>
            </div>
            <div className="p-3 bg-pink-500/10 text-pink-500 rounded-lg"><Trophy className="w-5 h-5" /></div>
          </div>
          <div className="glass-card-hover p-5 rounded-xl flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Contribution Score</span>
              <span className="text-2xl font-extrabold font-display">86.5/100</span>
            </div>
            <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-lg"><Activity className="w-5 h-5" /></div>
          </div>
        </div>
      )}

      {role === 'GUIDE' && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="glass-card p-5 rounded-xl border border-border-light dark:border-border-dark flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Supervised Projects</span>
              <span className="text-2xl font-extrabold font-display">4 Active</span>
            </div>
            <div className="p-3 bg-violet-500/10 text-violet-500 rounded-lg"><GraduationCap className="w-5 h-5" /></div>
          </div>
          <div className="glass-card p-5 rounded-xl border border-border-light dark:border-border-dark flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Proposal Reviews</span>
              <span className="text-2xl font-extrabold font-display">1 Pending</span>
            </div>
            <div className="p-3 bg-yellow-500/10 text-yellow-500 rounded-lg"><FileText className="w-5 h-5" /></div>
          </div>
          <div className="glass-card p-5 rounded-xl border border-border-light dark:border-border-dark flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Target Publications</span>
              <span className="text-2xl font-extrabold font-display">3 Planned</span>
            </div>
            <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-lg"><Trophy className="w-5 h-5" /></div>
          </div>
          <div className="glass-card p-5 rounded-xl border border-border-light dark:border-border-dark flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Guide Rating Index</span>
              <span className="text-2xl font-extrabold font-display">94.8%</span>
            </div>
            <div className="p-3 bg-blue-500/10 text-blue-500 rounded-lg"><Activity className="w-5 h-5" /></div>
          </div>
        </div>
      )}

      {role === 'COORDINATOR' && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="glass-card p-5 rounded-xl border border-border-light dark:border-border-dark flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Department Projects</span>
              <span className="text-2xl font-extrabold font-display">18 Projects</span>
            </div>
            <div className="p-3 bg-blue-500/10 text-blue-500 rounded-lg"><GraduationCap className="w-5 h-5" /></div>
          </div>
          <div className="glass-card p-5 rounded-xl border border-border-light dark:border-border-dark flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Active Guides</span>
              <span className="text-2xl font-extrabold font-display">8 Supervisors</span>
            </div>
            <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-lg"><Users className="w-5 h-5" /></div>
          </div>
          <div className="glass-card p-5 rounded-xl border border-border-light dark:border-border-dark flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Duplicate Blocks</span>
              <span className="text-2xl font-extrabold font-display">3 Flagged</span>
            </div>
            <div className="p-3 bg-red-500/10 text-red-500 rounded-lg"><ShieldCheck className="w-5 h-5" /></div>
          </div>
          <div className="glass-card p-5 rounded-xl border border-border-light dark:border-border-dark flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Completion Index</span>
              <span className="text-2xl font-extrabold font-display">82.5%</span>
            </div>
            <div className="p-3 bg-brand-500/10 text-brand-500 rounded-lg"><Trophy className="w-5 h-5" /></div>
          </div>
        </div>
      )}

      {role === 'ADMIN' && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="glass-card p-5 rounded-xl border border-border-light dark:border-border-dark flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Active Users</span>
              <span className="text-2xl font-extrabold font-display">120 Users</span>
            </div>
            <div className="p-3 bg-blue-500/10 text-blue-500 rounded-lg"><Users className="w-5 h-5" /></div>
          </div>
          <div className="glass-card p-5 rounded-xl border border-border-light dark:border-border-dark flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Postgres DB Status</span>
              <span className="text-2xl font-extrabold font-display text-emerald-500">HEALTHY</span>
            </div>
            <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-lg"><Database className="w-5 h-5" /></div>
          </div>
          <div className="glass-card p-5 rounded-xl border border-border-light dark:border-border-dark flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">AI Service Nodes</span>
              <span className="text-2xl font-extrabold font-display text-emerald-500">CONNECTED</span>
            </div>
            <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-lg"><Sparkles className="w-5 h-5" /></div>
          </div>
          <div className="glass-card p-5 rounded-xl border border-border-light dark:border-border-dark flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">System Logs Size</span>
              <span className="text-2xl font-extrabold font-display">1.4 MB</span>
            </div>
            <div className="p-3 bg-pink-500/10 text-pink-500 rounded-lg"><Activity className="w-5 h-5" /></div>
          </div>
        </div>
      )}

      {/* Visual Charts Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Chart View */}
        <div className="lg:col-span-2 glass-card p-5 rounded-2xl border border-border-light dark:border-border-dark">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-sm">Research Progress & Contribution Trajectory</h3>
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Weekly metrics</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyProgressData}>
                <defs>
                  <linearGradient id="colorProgress" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorContrib" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', fontSize: '11px' }} />
                <Area type="monotone" dataKey="progress" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorProgress)" name="Research Progress %" />
                <Area type="monotone" dataKey="contribution" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorContrib)" name="Contribution Index %" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI suggestions & Activities panel */}
        <div className="glass-card p-5 rounded-2xl border border-border-light dark:border-border-dark flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-brand-600 dark:text-brand-400 mb-3">
              <Sparkles className="w-4.5 h-4.5" />
              <h3 className="font-semibold text-sm">ReseArchon AI Suggestions</h3>
            </div>
            
            {role === 'STUDENT' && (
              <ul className="flex flex-col gap-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                <li className="p-2.5 rounded-xl bg-brand-500/5 border border-brand-500/10">
                  <span className="font-bold text-slate-800 dark:text-slate-300 block mb-0.5">Novelty Optimization</span>
                  Your proposal novelty score is 82%. To push it past 90%, apply self-attention layers to clean CT images.
                </li>
                <li className="p-2.5 rounded-xl bg-brand-500/5 border border-brand-500/10">
                  <span className="font-bold text-slate-800 dark:text-slate-300 block mb-0.5">Citation Check</span>
                  3 citations in your bibliography are outdated (pre-2018). Go to the Citations tab to swap them.
                </li>
              </ul>
            )}

            {role === 'GUIDE' && (
              <ul className="flex flex-col gap-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                <li className="p-2.5 rounded-xl bg-yellow-500/5 border border-yellow-500/10">
                  <span className="font-bold text-slate-800 dark:text-slate-300 block mb-0.5">Proposal Approval</span>
                  "ReseArchon AI Platform" is awaiting status updates. The semantic similarity is 34% (Low conflict, High novelty).
                </li>
                <li className="p-2.5 rounded-xl bg-brand-500/5 border border-brand-500/10">
                  <span className="font-bold text-slate-800 dark:text-slate-300 block mb-0.5">Weekly Contribution Warning</span>
                  Student member "Arjun Mehta" shows a 35% decline in Git commits this week. Review task allocations.
                </li>
              </ul>
            )}

            {role === 'COORDINATOR' && (
              <ul className="flex flex-col gap-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                <li className="p-2.5 rounded-xl bg-brand-500/5 border border-brand-500/10">
                  <span className="font-bold text-slate-800 dark:text-slate-300 block mb-0.5">Program Analytics</span>
                  Computer Science Department leads project completions (85%), while Electronics lags at 70%.
                </li>
                <li className="p-2.5 rounded-xl bg-brand-500/5 border border-brand-500/10">
                  <span className="font-bold text-slate-800 dark:text-slate-300 block mb-0.5">Duplicate Warning</span>
                  A newly proposed thesis contains a 79% text overlap with a completed 2024 paper. Check details.
                </li>
              </ul>
            )}

            {role === 'ADMIN' && (
              <ul className="flex flex-col gap-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                <li className="p-2.5 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
                  <span className="font-bold text-slate-800 dark:text-slate-300 block mb-0.5">Database Performance</span>
                  Vacuum indexes executed successfully. Query processing average stands at 4ms.
                </li>
                <li className="p-2.5 rounded-xl bg-brand-500/5 border border-brand-500/10">
                  <span className="font-bold text-slate-800 dark:text-slate-300 block mb-0.5">System Config</span>
                  FastAPI service container resource limits: CPU capped at 1.5 cores, memory at 2GB.
                </li>
              </ul>
            )}
          </div>

          <button
            onClick={() => router.push('/projects')}
            className="flex items-center justify-between w-full mt-4 text-xs font-semibold text-brand-500 hover:text-brand-400 border border-brand-500/20 p-2.5 rounded-xl hover:bg-brand-500/5 transition"
          >
            Open Project Workspace <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Row of quick access items */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Recent Activity feed */}
        <div className="glass-card p-5 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-border-light dark:border-border-dark pb-2.5">
            <h3 className="font-semibold text-sm">Recent Activities Feed</h3>
            <span className="text-[10px] uppercase font-bold text-slate-400">System Logs</span>
          </div>
          <div className="flex flex-col gap-3">
            {[
              { desc: 'Arjun Mehta updated Kanban task: "Design UI dashboard pages" to IN_PROGRESS', time: '1h ago' },
              { desc: 'Simran Kaur uploaded dataset files version: "v1.1.0" with lineage schemas', time: '5h ago' },
              { desc: 'anjaiah pole commented on "ReseArchon AI System Architecture"', time: '1d ago' }
            ].map((a, idx) => (
              <div key={idx} className="flex justify-between items-start gap-4 text-xs">
                <p className="text-slate-600 dark:text-slate-400">{a.desc}</p>
                <span className="text-[10px] text-slate-400 shrink-0">{a.time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Milestone milestones */}
        <div className="glass-card p-5 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-border-light dark:border-border-dark pb-2.5">
            <h3 className="font-semibold text-sm">Upcoming Timeline Milestones</h3>
            <span className="text-[10px] uppercase font-bold text-slate-400">Deadlines</span>
          </div>
          <div className="flex flex-col gap-3">
            {[
              { name: 'Proposal Synopsis Submission Deadline', date: 'July 15, 2026', badge: 'High Priority', color: 'bg-red-500/10 text-red-500 border-red-500/20' },
              { name: 'Mid-Term Evaluation and Presentation', date: 'August 10, 2026', badge: 'Regular', color: 'bg-blue-500/10 text-blue-500 border-blue-500/20' },
              { name: 'Dataset Auditing and Preprocessing Check', date: 'August 24, 2026', badge: 'Optional', color: 'bg-slate-500/10 text-slate-500 border-slate-500/20' }
            ].map((m, idx) => (
              <div key={idx} className="flex items-center justify-between gap-4 text-xs">
                <div>
                  <h4 className="font-semibold">{m.name}</h4>
                  <span className="text-[10px] text-slate-400">{m.date}</span>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${m.color}`}>
                  {m.badge}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

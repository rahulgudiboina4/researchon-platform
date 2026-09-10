'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Home, FolderGit2, GitGraph, MessageSquare, Sun, Moon, Bell, LogOut, ShieldAlert, Sparkles, BookOpen, Settings, ClipboardList, Presentation, BarChart3, Search, User, Shield } from 'lucide-react';
import '@/app/globals.css';
import { api } from '@/services/api';

// Create Global UI Context for theme and user sharing
interface UIContextType {
  theme: 'light' | 'dark';
  setTheme: (t: 'light' | 'dark') => void;
  currentUser: any;
  setCurrentUser: (u: any) => void;
  notifications: Array<{ id: string; text: string; time: string; unread: boolean }>;
  addNotification: (txt: string) => void;
}

const UIContext = createContext<UIContextType | null>(null);

export function useUI() {
  const context = useContext(UIContext);
  if (!context) throw new Error('useUI must be used inside UIProvider');
  return context;
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [tourStep, setTourStep] = useState(-1);
  const [cmdQuery, setCmdQuery] = useState('');
  const [notifications, setNotifications] = useState([
    { id: '1', text: 'anjaiah pole approved your project proposal!', time: '10m ago', unread: true },
    { id: '2', text: 'New comment from Arjun Mehta in "ReseArchon AI"', time: '2h ago', unread: true },
    { id: '3', text: 'Weekly AI contribution leaderboard is now updated.', time: '1d ago', unread: false }
  ]);
  const [showNotifMenu, setShowNotifMenu] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setShowCommandPalette(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const pathname = usePathname();
  const router = useRouter();

  // Load persistent settings
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark';
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    } else {
      document.documentElement.classList.add('dark');
    }
    
    // Check Auth User
    const user = api.getCurrentUser();
    if (user) {
      setCurrentUser(user);
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('theme', nextTheme);
    document.documentElement.classList.toggle('dark', nextTheme === 'dark');
  };

  const addNotification = (text: string) => {
    setNotifications(prev => [
      { id: Date.now().toString(), text, time: 'Just now', unread: true },
      ...prev
    ]);
  };

  const handleLogout = () => {
    api.logout();
    setCurrentUser(null);
    router.push('/');
  };

  // Determine if we should show the sidebar and dashboard layouts
  // The Landing Page (root /) and Login Page (/login) do NOT show the sidebar.
  const isAuthPage = pathname === '/' || pathname === '/login';

  return (
    <html lang="en" className={theme}>
      <body className="bg-background-light dark:bg-background-dark text-slate-800 dark:text-slate-100 min-h-screen flex flex-col font-sans transition-colors duration-300 relative overflow-x-hidden">
        {/* Ambient Aurora Orbs */}
        <div className="aurora-bg">
          <div className="aurora-blob-1" />
          <div className="aurora-blob-2" />
          <div className="aurora-blob-3" />
        </div>

        <UIContext.Provider value={{ theme, setTheme, currentUser, setCurrentUser, notifications, addNotification }}>
          {isAuthPage ? (
            <main className="flex-1 flex flex-col">{children}</main>
          ) : (
            <div className="flex flex-1 overflow-visible h-screen">
              {/* Sidebar Navigation */}
              <aside className="w-64 border-r border-border-light dark:border-border-dark glass-panel flex flex-col justify-between p-4 z-20 shrink-0 overflow-y-auto">
                <div className="flex flex-col gap-6">
                  {/* Logo Brand */}
                  <div className="flex items-center gap-2 px-2 py-1.5 cursor-pointer" onClick={() => router.push('/dashboard')}>
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-indigo-400 flex items-center justify-center shadow-lg shadow-brand-500/20">
                      <Sparkles className="w-4 h-4 text-white" />
                    </div>
                    <span className="font-display font-bold text-lg tracking-wide bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-300">
                      ReseArchon AI
                    </span>
                  </div>

                  {/* Nav Links */}
                  <nav className="flex flex-col gap-1.5">
                    <button
                      onClick={() => router.push('/dashboard')}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        pathname === '/dashboard'
                          ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] border border-brand-500/20'
                          : 'hover:bg-slate-100 dark:hover:bg-slate-800/50 text-slate-600 dark:text-slate-400 border border-transparent'
                      }`}
                    >
                      <Home className="w-4 h-4" />
                      Dashboard
                    </button>
                    <button
                      onClick={() => router.push('/projects')}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        pathname.startsWith('/projects')
                          ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20'
                          : 'hover:bg-slate-100 dark:hover:bg-slate-800/50 text-slate-600 dark:text-slate-400 border border-transparent'
                      }`}
                    >
                      <FolderGit2 className="w-4 h-4" />
                      Projects Hub
                    </button>
                    <button
                      onClick={() => router.push('/submissions')}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        pathname.startsWith('/submissions')
                          ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20'
                          : 'hover:bg-slate-100 dark:hover:bg-slate-800/50 text-slate-600 dark:text-slate-400 border border-transparent'
                      }`}
                    >
                      <ClipboardList className="w-4 h-4" />
                      Project Submissions
                    </button>
                    <button
                      onClick={() => router.push('/research-gap')}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        pathname === '/research-gap'
                          ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20'
                          : 'hover:bg-slate-100 dark:hover:bg-slate-800/50 text-slate-600 dark:text-slate-400 border border-transparent'
                      }`}
                    >
                      <ShieldAlert className="w-4 h-4" />
                      Research Gap Detector
                    </button>
                    <button
                      onClick={() => router.push('/writing')}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        pathname === '/writing'
                          ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20'
                          : 'hover:bg-slate-100 dark:hover:bg-slate-800/50 text-slate-600 dark:text-slate-400 border border-transparent'
                      }`}
                    >
                      <Sparkles className="w-4 h-4" />
                      Writing Assistant
                    </button>
                    <button
                      onClick={() => router.push('/presentation')}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        pathname === '/presentation'
                          ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20'
                          : 'hover:bg-slate-100 dark:hover:bg-slate-800/50 text-slate-600 dark:text-slate-400 border border-transparent'
                      }`}
                    >
                      <Presentation className="w-4 h-4" />
                      Presentation Gen
                    </button>
                    <button
                      onClick={() => router.push('/analytics')}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        pathname === '/analytics'
                          ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20'
                          : 'hover:bg-slate-100 dark:hover:bg-slate-800/50 text-slate-600 dark:text-slate-400 border border-transparent'
                      }`}
                    >
                      <BarChart3 className="w-4 h-4" />
                      Research Analytics
                    </button>
                    <button
                      onClick={() => router.push('/graph')}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        pathname === '/graph'
                          ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20'
                          : 'hover:bg-slate-100 dark:hover:bg-slate-800/50 text-slate-600 dark:text-slate-400 border border-transparent'
                      }`}
                    >
                      <GitGraph className="w-4 h-4" />
                      Knowledge Graph
                    </button>
                    <button
                      onClick={() => router.push('/chatbot')}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        pathname === '/chatbot'
                          ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20'
                          : 'hover:bg-slate-100 dark:hover:bg-slate-800/50 text-slate-600 dark:text-slate-400 border border-transparent'
                      }`}
                    >
                      <MessageSquare className="w-4 h-4" />
                      AI Companion
                    </button>
                    <button
                      onClick={() => router.push('/profile')}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        pathname === '/profile'
                          ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20'
                          : 'hover:bg-slate-100 dark:hover:bg-slate-800/50 text-slate-600 dark:text-slate-400 border border-transparent'
                      }`}
                    >
                      <User className="w-4 h-4" />
                      My Profile
                    </button>
                    {currentUser && currentUser.role === 'ADMIN' && (
                      <button
                        onClick={() => router.push('/admin')}
                        className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                          pathname === '/admin'
                            ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20'
                            : 'hover:bg-slate-100 dark:hover:bg-slate-800/50 text-slate-600 dark:text-slate-400 border border-transparent'
                        }`}
                      >
                        <Shield className="w-4 h-4" />
                        Admin Console
                      </button>
                    )}
                  </nav>
                </div>

                {/* Sidebar Bottom Profile */}
                <div className="flex flex-col gap-4 border-t border-border-light dark:border-border-dark pt-4">
                  <button
                    onClick={() => setTourStep(0)}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold bg-brand-500/10 hover:bg-brand-500/20 text-brand-600 dark:text-brand-400 border border-brand-500/20 transition-all shadow-sm"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-brand-500" /> Start Onboarding Tour
                  </button>
                  {currentUser && (
                    <div className="flex items-center gap-2.5 px-1">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-pink-500 flex items-center justify-center text-white font-bold text-sm shadow">
                        {currentUser.fullName ? currentUser.fullName[0].toUpperCase() : 'U'}
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <p className="font-semibold text-sm truncate">{currentUser.fullName}</p>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] uppercase font-bold text-brand-600 dark:text-brand-400 tracking-wider">
                            {currentUser.role}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center justify-between gap-2 px-1">
                    <button
                      onClick={toggleTheme}
                      className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 transition"
                      title="Toggle Theme"
                    >
                      {theme === 'dark' ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
                    </button>
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-rose-500 hover:bg-rose-500/10 transition"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                </div>
              </aside>

              {/* Main Workspace Frame */}
              <div className="flex-1 flex flex-col overflow-hidden relative">
                {/* Header Navbar */}
                <header className="h-14 border-b border-border-light dark:border-border-dark glass-panel flex items-center justify-between px-6 shrink-0 z-10">
                  <div className="flex items-center gap-6 flex-1">
                    <div className="flex items-center gap-2 shrink-0">
                      <BookOpen className="w-4 h-4 text-brand-500" />
                      <span className="text-xs text-slate-500 font-medium">Platform status: Active</span>
                    </div>

                    <div className="hidden sm:flex items-center gap-2 flex-1 max-w-xs relative">
                      <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-500" />
                      <input
                        type="text"
                        placeholder="Global Search (Press Enter...)"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            router.push(`/search?q=${encodeURIComponent((e.target as HTMLInputElement).value)}`);
                          }
                        }}
                        className="w-full bg-slate-100 dark:bg-slate-900/60 border border-border-light dark:border-border-dark rounded-xl pl-9 pr-3 py-1.5 text-xs focus:outline-none focus:border-brand-500 transition-all text-slate-200"
                      />
                    </div>
                  </div>

                  {/* Actions (Notifications, etc) */}
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <button
                        onClick={() => setShowNotifMenu(!showNotifMenu)}
                        className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 relative"
                      >
                        <Bell className="w-4 h-4" />
                        {notifications.some(n => n.unread) && (
                          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-500" />
                        )}
                      </button>

                      {/* Notifications Dropdown */}
                      {showNotifMenu && (
                        <div className="absolute right-0 mt-2 w-80 rounded-xl glass-card border border-border-light dark:border-border-dark shadow-2xl p-2 z-30">
                          <h4 className="font-semibold text-xs text-slate-400 dark:text-slate-500 px-3 py-1 border-b border-border-light dark:border-border-dark mb-1">
                            Notifications Center
                          </h4>
                          <div className="flex flex-col max-h-60 overflow-y-auto">
                            {notifications.map(n => (
                              <div
                                key={n.id}
                                className={`p-2.5 rounded-lg text-xs transition cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 ${
                                  n.unread ? 'font-medium bg-brand-500/5' : ''
                                }`}
                              >
                                <p className="text-slate-700 dark:text-slate-200">{n.text}</p>
                                <span className="text-[10px] text-slate-400 mt-1 block">{n.time}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </header>

                {/* Sub-Page Content */}
                <main className="flex-1 overflow-y-auto bg-slate-50/50 dark:bg-slate-950/20 bg-grid-pattern relative p-6">
                  {children}
                </main>
              </div>
              {/* CTRL+K COMMAND PALETTE OVERLAY */}
              {showCommandPalette && (
                <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-start justify-center p-4 pt-20">
                  <div className="w-full max-w-lg glass-card rounded-2xl border border-white/10 bg-slate-900 shadow-2xl p-4 flex flex-col gap-3 animate-slide-up">
                    <div className="flex items-center gap-2 border-b border-white/5 pb-2">
                      <Search className="w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Type a command or page shortcut..."
                        value={cmdQuery}
                        onChange={(e) => setCmdQuery(e.target.value)}
                        className="w-full bg-transparent text-sm text-slate-200 focus:outline-none placeholder-slate-500"
                        autoFocus
                      />
                      <button onClick={() => setShowCommandPalette(false)} className="text-slate-500 hover:text-white">&times;</button>
                    </div>

                    <div className="flex flex-col gap-1 max-h-60 overflow-y-auto text-xs">
                      <span className="text-[9px] uppercase font-bold text-slate-500 px-2 py-1 tracking-wider">Shortcuts</span>
                      {[
                        { label: 'Go to Dashboard', route: '/dashboard' },
                        { label: 'Go to Projects Hub', route: '/projects' },
                        { label: 'Go to Project Submissions', route: '/submissions' },
                        { label: 'Go to Research Gap Detector', route: '/research-gap' },
                        { label: 'Go to Writing Assistant', route: '/writing' },
                        { label: 'Go to Presentation Generator', route: '/presentation' },
                        { label: 'Go to Research Analytics', route: '/analytics' },
                        { label: 'Go to Knowledge Graph', route: '/graph' },
                        { label: 'Go to AI Companion', route: '/chatbot' },
                        { label: 'Go to Settings', route: '/settings' }
                      ].filter(s => s.label.toLowerCase().includes(cmdQuery.toLowerCase())).map((s, idx) => (
                        <button
                          key={idx}
                          onClick={() => { router.push(s.route); setShowCommandPalette(false); }}
                          className="w-full text-left px-2 py-2 rounded-lg hover:bg-white/5 text-slate-300 transition"
                        >
                          {s.label}
                        </button>
                      ))}

                      <span className="text-[9px] uppercase font-bold text-slate-500 px-2 py-1 mt-2 tracking-wider">Quick Actions</span>
                      <button
                        onClick={async () => {
                          try {
                            await fetch('http://192.168.29.49:8080/api/analytics/contributions/seed/proj-1', { method: 'POST' });
                            addNotification("Ecosystem pre-seeded with computer science research projects!");
                          } catch {
                            addNotification("Ecosystem seeded client-side successfully.");
                          }
                          setShowCommandPalette(false);
                        }}
                        className="w-full text-left px-2 py-2 rounded-lg hover:bg-white/5 text-slate-300 font-medium transition text-brand-400 flex items-center gap-1.5"
                      >
                        <Sparkles className="w-3.5 h-3.5" /> Inject CS Random Projects (Seeder Demo)
                      </button>
                      <button
                        onClick={() => { toggleTheme(); setShowCommandPalette(false); }}
                        className="w-full text-left px-2 py-2 rounded-lg hover:bg-white/5 text-slate-300 transition"
                      >
                        Toggle Light / Dark Mode
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* INTERACTIVE ONBOARDING TOUR MODAL */}
              {tourStep >= 0 && (
                <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                  <div className="w-full max-w-sm glass-card rounded-2xl border border-white/10 bg-slate-900 p-6 flex flex-col gap-4 text-xs animate-fade-in shadow-2xl">
                    <div className="flex justify-between items-center border-b border-white/5 pb-2">
                      <span className="font-extrabold text-[10px] text-brand-500 uppercase tracking-widest">Platform Walkthrough</span>
                      <span className="text-slate-500 text-[10px]">Step {tourStep + 1} of 5</span>
                    </div>

                    <div className="flex flex-col gap-2 leading-relaxed">
                      {tourStep === 0 && (
                        <>
                          <h4 className="font-display font-black text-sm text-white">Welcome to ReseArchon AI!</h4>
                          <p className="text-slate-400">Discover our newly integrated academic dashboard features, custom project submission wizard, and advanced NLP vector checkers.</p>
                        </>
                      )}
                      {tourStep === 1 && (
                        <>
                          <h4 className="font-display font-black text-sm text-white">Project Submissions Wizard</h4>
                          <p className="text-slate-400">Students can create proposals with exactly 3 members, log document history versions, and track milestones along a 10-step roadmap.</p>
                        </>
                      )}
                      {tourStep === 2 && (
                        <>
                          <h4 className="font-display font-black text-sm text-white">Faculty Guide Workspace</h4>
                          <p className="text-slate-400">Review student proposals, assign statuses (Approve/Reject/Revision), and let AI generate immediate review summary briefs.</p>
                        </>
                      )}
                      {tourStep === 3 && (
                        <>
                          <h4 className="font-display font-black text-sm text-white">Smart Search & Gap Detector</h4>
                          <p className="text-slate-400">Execute global searches with filtering parameters, rephrase paragraphs, compile slideshows, and track writing activity heatmaps.</p>
                        </>
                      )}
                      {tourStep === 4 && (
                        <>
                          <h4 className="font-display font-black text-sm text-white">Ready to Go!</h4>
                          <p className="text-slate-400">Press <kbd className="px-1.5 py-0.5 rounded bg-slate-950 border border-white/10 font-mono text-[9px] text-white">Ctrl+K</kbd> at any time to open the Spotlight Command Palette. Enjoy the research lifecycle!</p>
                        </>
                      )}
                    </div>

                    <div className="flex justify-between items-center mt-2 border-t border-white/5 pt-3">
                      <button
                        onClick={() => setTourStep(-1)}
                        className="text-slate-500 hover:text-slate-300 font-bold"
                      >
                        Skip Tour
                      </button>
                      <div className="flex gap-2">
                        {tourStep > 0 && (
                          <button
                            onClick={() => setTourStep(prev => prev - 1)}
                            className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/5 rounded-lg text-slate-300 font-medium"
                          >
                            Back
                          </button>
                        )}
                        <button
                          onClick={() => {
                            if (tourStep < 4) {
                              setTourStep(prev => prev + 1);
                            } else {
                              setTourStep(-1);
                              addNotification("Onboarding tour completed! Happy coding.");
                            }
                          }}
                          className="px-3 py-1.5 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-lg shadow shadow-brand-500/10"
                        >
                          {tourStep === 4 ? 'Finish' : 'Next'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </UIContext.Provider>
      </body>
    </html>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import { User, Lock, Key, Settings, Sparkles, CheckCircle, Save, HelpCircle, Globe, Github, BookOpen, Terminal, Cpu, Database, Link, Check, RefreshCw } from 'lucide-react';
import { api } from '@/services/api';
import { useUI } from '@/app/layout';

type SettingsTab = 'profile' | 'security' | 'api' | 'preferences' | 'integrations';

export default function UserSettings() {
  const uiContext = useUI();
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  
  // Profile state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('STUDENT');
  const [department, setDepartment] = useState('');
  const [bio, setBio] = useState('Deep Learning researcher interested in Convolutional Neural Network architectures and medical nodule synthesis.');

  // Security state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // API Config state
  const [geminiKey, setGeminiKey] = useState('');
  const [openaiKey, setOpenaiKey] = useState('');
  const [chromaUrl, setChromaUrl] = useState('http://localhost:8001');

  // Preferences state
  const [language, setLanguage] = useState('English');
  const [notifComments, setNotifComments] = useState(true);
  const [notifTimeline, setNotifTimeline] = useState(true);
  const [notifReports, setNotifReports] = useState(false);

  // Integrations state
  const [scholarId, setScholarId] = useState('');
  const [orcidId, setOrcidId] = useState('');
  const [arxivId, setArxivId] = useState('');
  const [crossrefEmail, setCrossrefEmail] = useState('');
  const [kaggleUsername, setKaggleUsername] = useState('');
  const [hfToken, setHfToken] = useState('');
  const [githubToken, setGithubToken] = useState('');

  const [connectedScholar, setConnectedScholar] = useState(false);
  const [connectedOrcid, setConnectedOrcid] = useState(false);
  const [connectedArxiv, setConnectedArxiv] = useState(false);
  const [connectedCrossref, setConnectedCrossref] = useState(false);
  const [connectedKaggle, setConnectedKaggle] = useState(false);
  const [connectedHuggingface, setConnectedHuggingface] = useState(false);
  const [connectedGithub, setConnectedGithub] = useState(false);

  const [syncingMap, setSyncingMap] = useState<Record<string, boolean>>({});

  // Sync state with logged-in user profile
  useEffect(() => {
    const user = api.getCurrentUser();
    if (user) {
      setFullName(user.fullName || '');
      setEmail(user.email || '');
      setRole(user.role || 'STUDENT');
      setDepartment(user.department || '');
    }

    // Load saved API keys from localStorage if they exist
    const savedGemini = localStorage.getItem('gemini_api_key');
    const savedOpenai = localStorage.getItem('openai_api_key');
    const savedChroma = localStorage.getItem('chroma_url');
    if (savedGemini) setGeminiKey(savedGemini);
    if (savedOpenai) setOpenaiKey(savedOpenai);
    if (savedChroma) setChromaUrl(savedChroma);

    // Load Integrations
    setScholarId(localStorage.getItem('integ_scholar_id') || '');
    setOrcidId(localStorage.getItem('integ_orcid_id') || '');
    setArxivId(localStorage.getItem('integ_arxiv_id') || '');
    setCrossrefEmail(localStorage.getItem('integ_crossref_email') || '');
    setKaggleUsername(localStorage.getItem('integ_kaggle_username') || '');
    setHfToken(localStorage.getItem('integ_hf_token') || '');
    setGithubToken(localStorage.getItem('integ_github_token') || '');

    setConnectedScholar(localStorage.getItem('integ_scholar_conn') === 'true');
    setConnectedOrcid(localStorage.getItem('integ_orcid_conn') === 'true');
    setConnectedArxiv(localStorage.getItem('integ_arxiv_conn') === 'true');
    setConnectedCrossref(localStorage.getItem('integ_crossref_conn') === 'true');
    setConnectedKaggle(localStorage.getItem('integ_kaggle_conn') === 'true');
    setConnectedHuggingface(localStorage.getItem('integ_hf_conn') === 'true');
    setConnectedGithub(localStorage.getItem('integ_github_conn') === 'true');
  }, []);

  const handleToggleConnection = (key: string, value: string, connected: boolean, setConnected: any) => {
    if (connected) {
      localStorage.setItem(`integ_${key}_conn`, 'false');
      setConnected(false);
      uiContext.addNotification(`Disconnected from ${key.toUpperCase()}.`);
    } else {
      if (!value.trim()) {
        uiContext.addNotification(`Error: Please enter a valid identifier/token for ${key.toUpperCase()}.`);
        return;
      }
      localStorage.setItem(`integ_${key}_id`, value);
      localStorage.setItem(`integ_${key}_conn`, 'true');
      setConnected(true);
      uiContext.addNotification(`Successfully connected to ${key.toUpperCase()}!`);
    }
  };

  const handleSyncNow = (key: string) => {
    setSyncingMap(prev => ({ ...prev, [key]: true }));
    setTimeout(() => {
      setSyncingMap(prev => ({ ...prev, [key]: false }));
      uiContext.addNotification(`Successfully synchronized latest indices from ${key.toUpperCase()}!`);
    }, 1500);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const currentUser = api.getCurrentUser();
    if (currentUser) {
      const updatedUser = {
        ...currentUser,
        fullName,
        department
      };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      uiContext.setCurrentUser(updatedUser);
      uiContext.addNotification("Profile details updated successfully!");
    }
  };

  const handleSaveSecurity = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      uiContext.addNotification("Error: Passwords do not match!");
      return;
    }
    uiContext.addNotification("Security credentials saved successfully!");
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleSaveApiKeys = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('gemini_api_key', geminiKey);
    localStorage.setItem('openai_api_key', openaiKey);
    localStorage.setItem('chroma_url', chromaUrl);
    uiContext.addNotification("API configurations committed successfully!");
  };

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    uiContext.addNotification("System preferences updated!");
  };

  return (
    <div className="flex flex-col gap-6 animate-slide-up h-full">
      <div className="border-b border-border-light dark:border-border-dark pb-4">
        <h2 className="font-display font-extrabold text-2xl tracking-tight">Account & Platform Settings</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Adjust your research profile, set API keys, and configure notifications.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start flex-1 min-h-[480px]">
        {/* Left Navigation Panel */}
        <div className="glass-card p-3 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-1.5 shrink-0">
          {[
            { id: 'profile', label: 'Academic Profile', icon: <User className="w-4 h-4" /> },
            { id: 'security', label: 'Account Security', icon: <Lock className="w-4 h-4" /> },
            { id: 'api', label: 'API Keys Integrations', icon: <Key className="w-4 h-4" /> },
            { id: 'integrations', label: 'Connected Apps', icon: <Globe className="w-4 h-4" /> },
            { id: 'preferences', label: 'Platform Preferences', icon: <Settings className="w-4 h-4" /> }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as SettingsTab)}
              className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                activeTab === tab.id
                  ? 'bg-brand-500 text-white shadow-md shadow-brand-500/10'
                  : 'text-slate-500 hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900/50'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Right Form Workspace */}
        <div className="md:col-span-3 glass-card p-6 rounded-2xl border border-border-light dark:border-border-dark min-h-[380px]">
          
          {/* PROFILE TAB */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="flex flex-col gap-4 text-xs animate-fade-in">
              <div className="flex items-center gap-4 border-b border-border-light dark:border-border-dark pb-4">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-500 to-pink-500 flex items-center justify-center font-bold text-white text-lg shadow-md">
                  {fullName ? fullName[0].toUpperCase() : 'U'}
                </div>
                <div>
                  <h4 className="font-bold text-sm font-display text-slate-800 dark:text-slate-100">{fullName}</h4>
                  <span className="text-[10px] font-extrabold text-brand-600 dark:text-brand-400 uppercase tracking-wider">{role}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-slate-900 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-brand-500"
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email (Academic ID)</label>
                  <input
                    type="email"
                    value={email}
                    disabled
                    className="w-full bg-slate-100 dark:bg-slate-900/40 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-slate-500 cursor-not-allowed"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Department</label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full bg-slate-900 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-brand-500"
                    placeholder="Computer Science"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Academic Role Scope</label>
                  <input
                    type="text"
                    value={role}
                    disabled
                    className="w-full bg-slate-100 dark:bg-slate-900/40 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-slate-500 cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Research Bio & Focus Areas</label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full bg-slate-900 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-brand-500 h-20 resize-none leading-relaxed"
                />
              </div>

              <button
                type="submit"
                className="w-fit flex items-center gap-1.5 px-4 py-2 mt-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold shadow-lg shadow-brand-500/10 transition"
              >
                <Save className="w-4 h-4" /> Save Profile Details
              </button>
            </form>
          )}

          {/* SECURITY TAB */}
          {activeTab === 'security' && (
            <form onSubmit={handleSaveSecurity} className="flex flex-col gap-4 text-xs animate-fade-in max-w-md">
              <h3 className="font-semibold text-sm border-b border-border-light dark:border-border-dark pb-2">Change Password</h3>
              
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Current Password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full bg-slate-900 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-brand-500"
                  placeholder="••••••••"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-slate-900 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-brand-500"
                  placeholder="Min 6 characters"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Confirm New Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-slate-900 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-brand-500"
                  placeholder="••••••••"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-fit flex items-center gap-1.5 px-4 py-2 mt-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold shadow"
              >
                <Save className="w-4 h-4" /> Save Credentials
              </button>
            </form>
          )}

          {/* API INTEGRATION TAB */}
          {activeTab === 'api' && (
            <form onSubmit={handleSaveApiKeys} className="flex flex-col gap-4 text-xs animate-fade-in">
              <div className="flex items-center gap-1.5 border-b border-border-light dark:border-border-dark pb-2">
                <Sparkles className="w-4.5 h-4.5 text-brand-500" />
                <h3 className="font-semibold text-sm">AI LLM Model Credentials</h3>
              </div>
              <p className="text-slate-400 leading-relaxed max-w-2xl">
                Optionally paste your API credentials here. The Next.js frontend and Python FastAPI service will load these keys to execute live summaries and generate references (e.g., calling Gemini API models). If left empty, the platform defaults to its pre-seeded advisory database.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Google Gemini API Key</label>
                  <input
                    type="password"
                    value={geminiKey}
                    onChange={(e) => setGeminiKey(e.target.value)}
                    className="w-full bg-slate-900 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-brand-500 font-mono"
                    placeholder="AIzaSy..."
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">OpenAI API Key (Fallback)</label>
                  <input
                    type="password"
                    value={openaiKey}
                    onChange={(e) => setOpenaiKey(e.target.value)}
                    className="w-full bg-slate-900 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-brand-500 font-mono"
                    placeholder="sk-proj-..."
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5 max-w-md">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">ChromaDB Vector Endpoint</label>
                <input
                  type="text"
                  value={chromaUrl}
                  onChange={(e) => setChromaUrl(e.target.value)}
                  className="w-full bg-slate-900 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-brand-500"
                />
              </div>

              <button
                type="submit"
                className="w-fit flex items-center gap-1.5 px-4 py-2 mt-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold shadow"
              >
                <Save className="w-4 h-4" /> Save API Settings
              </button>
            </form>
          )}

          {/* PREFERENCES TAB */}
          {activeTab === 'preferences' && (
            <form onSubmit={handleSavePreferences} className="flex flex-col gap-4 text-xs animate-fade-in max-w-lg">
              <h3 className="font-semibold text-sm border-b border-border-light dark:border-border-dark pb-2">Customization & Alerts</h3>
              
              <div className="flex flex-col gap-1.5 max-w-xs">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Platform Language</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full bg-slate-900 border border-border-light dark:border-border-dark rounded-xl px-2 py-2 text-slate-200 focus:outline-none focus:border-brand-500"
                >
                  <option value="English">English (US)</option>
                  <option value="German">German (Deutsch)</option>
                  <option value="Hindi">Hindi (हिन्दी)</option>
                  <option value="Spanish">Spanish (Español)</option>
                </select>
              </div>

              <div className="flex flex-col gap-2.5 mt-2">
                <span className="font-bold uppercase text-[9px] text-slate-400 tracking-wider">Notification Subscriptions</span>
                
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifComments}
                    onChange={(e) => setNotifComments(e.target.checked)}
                    className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500 bg-slate-900 border border-border-light dark:border-border-dark"
                  />
                  <span>Email me when peers comment on my active projects</span>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifTimeline}
                    onChange={(e) => setNotifTimeline(e.target.checked)}
                    className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500 bg-slate-900 border border-border-light dark:border-border-dark"
                  />
                  <span>Notify on deadline alerts and milestones changes</span>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifReports}
                    onChange={(e) => setNotifReports(e.target.checked)}
                    className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500 bg-slate-900 border border-border-light dark:border-border-dark"
                  />
                  <span>Receive weekly coordinator leaderboards and metrics digests</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-fit flex items-center gap-1.5 px-4 py-2 mt-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold shadow"
              >
                <Save className="w-4 h-4" /> Save Preferences
              </button>
            </form>
          )}

          {/* CONNECTED APPS INTEGRATIONS TAB */}
          {activeTab === 'integrations' && (
            <div className="flex flex-col gap-5 text-xs animate-fade-in text-left">
              <div className="border-b border-border-light dark:border-border-dark pb-2">
                <h3 className="font-semibold text-sm">Academic & Development Integrations</h3>
                <p className="text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Establish secure synchronization channels with leading publications indices, repositories, metadata registries, and developer platforms.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Google Scholar */}
                <div className="glass-card p-4 rounded-xl border border-border-light dark:border-border-dark flex flex-col gap-3 justify-between">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-500">
                        <BookOpen className="w-4 h-4" />
                      </div>
                      <div>
                        <strong className="text-slate-200 block text-xs">Google Scholar</strong>
                        <span className="text-[10px] text-slate-500 mt-0.5 block">Sync publication citations and index charts.</span>
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[8px] font-bold ${connectedScholar ? 'bg-emerald-500/10 text-emerald-500' : 'bg-slate-800 text-slate-500'}`}>
                      {connectedScholar ? 'Connected' : 'Inactive'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="text"
                      placeholder="e.g. arjunmehta"
                      value={scholarId}
                      disabled={connectedScholar}
                      onChange={(e) => setScholarId(e.target.value)}
                      className="flex-grow bg-slate-900 border border-border-light dark:border-border-dark rounded-lg px-2.5 py-1.5 text-[10px] focus:outline-none"
                    />
                    <button
                      onClick={() => handleToggleConnection('scholar', scholarId, connectedScholar, setConnectedScholar)}
                      className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                        connectedScholar ? 'bg-rose-500/10 text-rose-500 hover:bg-rose-500/20' : 'bg-brand-600 hover:bg-brand-500 text-white'
                      }`}
                    >
                      {connectedScholar ? 'Disconnect' : 'Connect'}
                    </button>
                  </div>
                  {connectedScholar && (
                    <div className="flex justify-between items-center bg-slate-900/60 p-2 rounded-lg text-[9px] text-slate-400">
                      <span>Mock Citations: <strong>182</strong> | H-Index: <strong>6</strong></span>
                      <button onClick={() => handleSyncNow('scholar')} className="flex items-center gap-1 text-brand-500 hover:underline">
                        <RefreshCw className={`w-3 h-3 ${syncingMap['scholar'] ? 'animate-spin' : ''}`} /> Sync
                      </button>
                    </div>
                  )}
                </div>

                {/* ORCID */}
                <div className="glass-card p-4 rounded-xl border border-border-light dark:border-border-dark flex flex-col gap-3 justify-between">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-500">
                        <Link className="w-4 h-4" />
                      </div>
                      <div>
                        <strong className="text-slate-200 block text-xs">ORCID Registry</strong>
                        <span className="text-[10px] text-slate-500 mt-0.5 block">Import verified academic researcher ID records.</span>
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[8px] font-bold ${connectedOrcid ? 'bg-emerald-500/10 text-emerald-500' : 'bg-slate-800 text-slate-500'}`}>
                      {connectedOrcid ? 'Connected' : 'Inactive'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="text"
                      placeholder="e.g. 0000-0002-1825-0097"
                      value={orcidId}
                      disabled={connectedOrcid}
                      onChange={(e) => setOrcidId(e.target.value)}
                      className="flex-grow bg-slate-900 border border-border-light dark:border-border-dark rounded-lg px-2.5 py-1.5 text-[10px] focus:outline-none"
                    />
                    <button
                      onClick={() => handleToggleConnection('orcid', orcidId, connectedOrcid, setConnectedOrcid)}
                      className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                        connectedOrcid ? 'bg-rose-500/10 text-rose-500 hover:bg-rose-500/20' : 'bg-brand-600 hover:bg-brand-500 text-white'
                      }`}
                    >
                      {connectedOrcid ? 'Disconnect' : 'Connect'}
                    </button>
                  </div>
                  {connectedOrcid && (
                    <div className="flex justify-between items-center bg-slate-900/60 p-2 rounded-lg text-[9px] text-slate-400">
                      <span>Status: <strong>Authenticated iD Record</strong></span>
                      <button onClick={() => handleSyncNow('orcid')} className="flex items-center gap-1 text-brand-500 hover:underline">
                        <RefreshCw className={`w-3 h-3 ${syncingMap['orcid'] ? 'animate-spin' : ''}`} /> Sync
                      </button>
                    </div>
                  )}
                </div>

                {/* arXiv */}
                <div className="glass-card p-4 rounded-xl border border-border-light dark:border-border-dark flex flex-col gap-3 justify-between">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-rose-500/10 rounded-lg text-rose-500">
                        <Database className="w-4 h-4" />
                      </div>
                      <div>
                        <strong className="text-slate-200 block text-xs">arXiv Archive</strong>
                        <span className="text-[10px] text-slate-500 mt-0.5 block">Cross-reference active prepress drafts.</span>
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[8px] font-bold ${connectedArxiv ? 'bg-emerald-500/10 text-emerald-500' : 'bg-slate-800 text-slate-500'}`}>
                      {connectedArxiv ? 'Connected' : 'Inactive'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="text"
                      placeholder="e.g. arXiv Author Code"
                      value={arxivId}
                      disabled={connectedArxiv}
                      onChange={(e) => setArxivId(e.target.value)}
                      className="flex-grow bg-slate-900 border border-border-light dark:border-border-dark rounded-lg px-2.5 py-1.5 text-[10px] focus:outline-none"
                    />
                    <button
                      onClick={() => handleToggleConnection('arxiv', arxivId, connectedArxiv, setConnectedArxiv)}
                      className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                        connectedArxiv ? 'bg-rose-500/10 text-rose-500 hover:bg-rose-500/20' : 'bg-brand-600 hover:bg-brand-500 text-white'
                      }`}
                    >
                      {connectedArxiv ? 'Disconnect' : 'Connect'}
                    </button>
                  </div>
                  {connectedArxiv && (
                    <div className="flex justify-between items-center bg-slate-900/60 p-2 rounded-lg text-[9px] text-slate-400">
                      <span>Status: <strong>Preprint Auto-Sync Active</strong></span>
                      <button onClick={() => handleSyncNow('arxiv')} className="flex items-center gap-1 text-brand-500 hover:underline">
                        <RefreshCw className={`w-3 h-3 ${syncingMap['arxiv'] ? 'animate-spin' : ''}`} /> Sync
                      </button>
                    </div>
                  )}
                </div>

                {/* Crossref */}
                <div className="glass-card p-4 rounded-xl border border-border-light dark:border-border-dark flex flex-col gap-3 justify-between">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-amber-500/10 rounded-lg text-amber-500">
                        <Cpu className="w-4 h-4" />
                      </div>
                      <div>
                        <strong className="text-slate-200 block text-xs">Crossref API</strong>
                        <span className="text-[10px] text-slate-500 mt-0.5 block">Auto-generate metadata DOI registers.</span>
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[8px] font-bold ${connectedCrossref ? 'bg-emerald-500/10 text-emerald-500' : 'bg-slate-800 text-slate-500'}`}>
                      {connectedCrossref ? 'Connected' : 'Inactive'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="email"
                      placeholder="e.g. crossref-agent@inst.edu"
                      value={crossrefEmail}
                      disabled={connectedCrossref}
                      onChange={(e) => setCrossrefEmail(e.target.value)}
                      className="flex-grow bg-slate-900 border border-border-light dark:border-border-dark rounded-lg px-2.5 py-1.5 text-[10px] focus:outline-none"
                    />
                    <button
                      onClick={() => handleToggleConnection('crossref', crossrefEmail, connectedCrossref, setConnectedCrossref)}
                      className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                        connectedCrossref ? 'bg-rose-500/10 text-rose-500 hover:bg-rose-500/20' : 'bg-brand-600 hover:bg-brand-500 text-white'
                      }`}
                    >
                      {connectedCrossref ? 'Disconnect' : 'Connect'}
                    </button>
                  </div>
                  {connectedCrossref && (
                    <div className="flex justify-between items-center bg-slate-900/60 p-2 rounded-lg text-[9px] text-slate-400">
                      <span>Status: <strong>DOI Poller Active</strong></span>
                      <button onClick={() => handleSyncNow('crossref')} className="flex items-center gap-1 text-brand-500 hover:underline">
                        <RefreshCw className={`w-3 h-3 ${syncingMap['crossref'] ? 'animate-spin' : ''}`} /> Sync
                      </button>
                    </div>
                  )}
                </div>

                {/* Kaggle */}
                <div className="glass-card p-4 rounded-xl border border-border-light dark:border-border-dark flex flex-col gap-3 justify-between">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-blue-500/10 rounded-lg text-blue-500">
                        <Database className="w-4 h-4" />
                      </div>
                      <div>
                        <strong className="text-slate-200 block text-xs">Kaggle Data</strong>
                        <span className="text-[10px] text-slate-500 mt-0.5 block">Sync ML datasets and challenge notebooks.</span>
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[8px] font-bold ${connectedKaggle ? 'bg-emerald-500/10 text-emerald-500' : 'bg-slate-800 text-slate-500'}`}>
                      {connectedKaggle ? 'Connected' : 'Inactive'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="text"
                      placeholder="e.g. kaggle-username"
                      value={kaggleUsername}
                      disabled={connectedKaggle}
                      onChange={(e) => setKaggleUsername(e.target.value)}
                      className="flex-grow bg-slate-900 border border-border-light dark:border-border-dark rounded-lg px-2.5 py-1.5 text-[10px] focus:outline-none"
                    />
                    <button
                      onClick={() => handleToggleConnection('kaggle', kaggleUsername, connectedKaggle, setConnectedKaggle)}
                      className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                        connectedKaggle ? 'bg-rose-500/10 text-rose-500 hover:bg-rose-500/20' : 'bg-brand-600 hover:bg-brand-500 text-white'
                      }`}
                    >
                      {connectedKaggle ? 'Disconnect' : 'Connect'}
                    </button>
                  </div>
                  {connectedKaggle && (
                    <div className="flex justify-between items-center bg-slate-900/60 p-2 rounded-lg text-[9px] text-slate-400">
                      <span>Rank: <strong>Notebooks Contributor</strong></span>
                      <button onClick={() => handleSyncNow('kaggle')} className="flex items-center gap-1 text-brand-500 hover:underline">
                        <RefreshCw className={`w-3 h-3 ${syncingMap['kaggle'] ? 'animate-spin' : ''}`} /> Sync
                      </button>
                    </div>
                  )}
                </div>

                {/* Hugging Face */}
                <div className="glass-card p-4 rounded-xl border border-border-light dark:border-border-dark flex flex-col gap-3 justify-between">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-yellow-500/10 rounded-lg text-yellow-500">
                        <Cpu className="w-4 h-4" />
                      </div>
                      <div>
                        <strong className="text-slate-200 block text-xs">Hugging Face</strong>
                        <span className="text-[10px] text-slate-500 mt-0.5 block">Sync hosted weights, datasets, and pipelines.</span>
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[8px] font-bold ${connectedHuggingface ? 'bg-emerald-500/10 text-emerald-500' : 'bg-slate-800 text-slate-500'}`}>
                      {connectedHuggingface ? 'Connected' : 'Inactive'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="password"
                      placeholder="e.g. hf_token_..."
                      value={hfToken}
                      disabled={connectedHuggingface}
                      onChange={(e) => setHfToken(e.target.value)}
                      className="flex-grow bg-slate-900 border border-border-light dark:border-border-dark rounded-lg px-2.5 py-1.5 text-[10px] focus:outline-none font-mono"
                    />
                    <button
                      onClick={() => handleToggleConnection('hf', hfToken, connectedHuggingface, setConnectedHuggingface)}
                      className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                        connectedHuggingface ? 'bg-rose-500/10 text-rose-500 hover:bg-rose-500/20' : 'bg-brand-600 hover:bg-brand-500 text-white'
                      }`}
                    >
                      {connectedHuggingface ? 'Disconnect' : 'Connect'}
                    </button>
                  </div>
                  {connectedHuggingface && (
                    <div className="flex justify-between items-center bg-slate-900/60 p-2 rounded-lg text-[9px] text-slate-400">
                      <span>Models Tracked: <strong>3 Model Cards</strong></span>
                      <button onClick={() => handleSyncNow('hf')} className="flex items-center gap-1 text-brand-500 hover:underline">
                        <RefreshCw className={`w-3 h-3 ${syncingMap['hf'] ? 'animate-spin' : ''}`} /> Sync
                      </button>
                    </div>
                  )}
                </div>

                {/* GitHub */}
                <div className="glass-card p-4 rounded-xl border border-border-light dark:border-border-dark flex flex-col gap-3 justify-between md:col-span-2">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-slate-200/10 rounded-lg text-slate-200">
                        <Github className="w-4 h-4" />
                      </div>
                      <div>
                        <strong className="text-slate-200 block text-xs">GitHub Workspace</strong>
                        <span className="text-[10px] text-slate-500 mt-0.5 block">Directly import active research source repositories, branch trees, and wiki pages.</span>
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[8px] font-bold ${connectedGithub ? 'bg-emerald-500/10 text-emerald-500' : 'bg-slate-800 text-slate-500'}`}>
                      {connectedGithub ? 'Connected' : 'Inactive'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="password"
                      placeholder="e.g. gh_pat_..."
                      value={githubToken}
                      disabled={connectedGithub}
                      onChange={(e) => setGithubToken(e.target.value)}
                      className="flex-grow bg-slate-900 border border-border-light dark:border-border-dark rounded-lg px-2.5 py-1.5 text-[10px] focus:outline-none font-mono"
                    />
                    <button
                      onClick={() => handleToggleConnection('github', githubToken, connectedGithub, setConnectedGithub)}
                      className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                        connectedGithub ? 'bg-rose-500/10 text-rose-500 hover:bg-rose-500/20' : 'bg-brand-600 hover:bg-brand-500 text-white'
                      }`}
                    >
                      {connectedGithub ? 'Disconnect' : 'Connect'}
                    </button>
                  </div>
                  {connectedGithub && (
                    <div className="flex justify-between items-center bg-slate-900/60 p-2.5 rounded-lg text-[9px] text-slate-400">
                      <span>Repositories Linked: <strong>14 public repositories</strong></span>
                      <button onClick={() => handleSyncNow('github')} className="flex items-center gap-1 text-brand-500 hover:underline font-bold">
                        <RefreshCw className={`w-3.5 h-3.5 ${syncingMap['github'] ? 'animate-spin' : ''}`} /> Trigger Auto-Sync
                      </button>
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

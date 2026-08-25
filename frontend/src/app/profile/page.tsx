'use client';

import React, { useState, useEffect } from 'react';
import { User, Phone, MapPin, Award, BookOpen, FileText, Globe, Github, Linkedin, Save } from 'lucide-react';
import { api } from '@/services/api';
import { useUI } from '@/app/layout';

export default function UserProfile() {
  const uiContext = useUI();
  const [profile, setProfile] = useState<any>({
    name: '', email: '', phone: '', university: '', department: '',
    year: '', branch: '', skills: '', interests: '', bio: '',
    github: '', linkedin: '', scholar: '', orcid: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const data = await api.getProfile();
      setProfile(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.updateProfile(profile);
      const updatedUser = api.getCurrentUser();
      if (updatedUser && uiContext.setCurrentUser) {
        uiContext.setCurrentUser(updatedUser);
      }
      uiContext.addNotification("User Profile card updated successfully.");
    } catch (err) {
      console.error(err);
      uiContext.addNotification("Profile update failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-slide-up h-full">
      <div className="border-b border-border-light dark:border-border-dark pb-4">
        <h2 className="font-display font-extrabold text-2xl tracking-tight flex items-center gap-2">
          <User className="w-6 h-6 text-brand-500" />
          My Profile settings
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Customize your academic resume, technical skills sets, research interests, and bibliography indexes.
        </p>
      </div>

      <form onSubmit={handleUpdate} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start text-xs">
        {/* Biography & Picture card */}
        <div className="glass-card p-6 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4 text-center items-center">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500 to-pink-500 flex items-center justify-center text-white font-display font-black text-2xl shadow-xl">
            {profile.name ? profile.name[0].toUpperCase() : 'U'}
          </div>
          <div className="flex flex-col gap-1">
            <strong className="text-sm font-bold">{profile.name}</strong>
            <span className="text-slate-500">{profile.email}</span>
          </div>

          <div className="w-full flex flex-col gap-1 text-left mt-2">
            <label className="text-[9px] uppercase font-bold text-slate-400">Short Biography</label>
            <textarea
              value={profile.bio || ''}
              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              className="w-full bg-slate-900 border border-border-light dark:border-border-dark rounded-xl p-2.5 h-24 resize-none leading-relaxed text-slate-300"
              placeholder="Tell guides about your academic focuses..."
            />
          </div>
        </div>

        {/* Form Grid */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          
          {/* Academic Info */}
          <div className="glass-card p-6 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4">
            <h3 className="font-semibold text-sm border-b border-border-light dark:border-border-dark pb-2">Academic & Contact Credentials</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
                <input
                  type="text"
                  value={profile.name || ''}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="bg-slate-900 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-slate-200"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Phone Contact</label>
                <input
                  type="text"
                  value={profile.phone || ''}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  className="bg-slate-900 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-slate-200"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">University / Institute</label>
                <input
                  type="text"
                  value={profile.university || ''}
                  onChange={(e) => setProfile({ ...profile, university: e.target.value })}
                  className="bg-slate-900 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-slate-200"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2 flex flex-col gap-1.5">
                  <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Department</label>
                  <input
                    type="text"
                    value={profile.department || ''}
                    onChange={(e) => setProfile({ ...profile, department: e.target.value })}
                    className="bg-slate-900 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-slate-200"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Year</label>
                  <input
                    type="text"
                    value={profile.year || ''}
                    onChange={(e) => setProfile({ ...profile, year: e.target.value })}
                    className="bg-slate-900 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-slate-200"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Research Parameters */}
          <div className="glass-card p-6 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4">
            <h3 className="font-semibold text-sm border-b border-border-light dark:border-border-dark pb-2">Skills & Research Interests</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Technical Skills (Comma separated)</label>
                <input
                  type="text"
                  value={profile.skills || ''}
                  onChange={(e) => setProfile({ ...profile, skills: e.target.value })}
                  className="bg-slate-900 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-slate-200"
                  placeholder="Python, React, Pytorch"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Research Focus Areas</label>
                <input
                  type="text"
                  value={profile.interests || ''}
                  onChange={(e) => setProfile({ ...profile, interests: e.target.value })}
                  className="bg-slate-900 border border-border-light dark:border-border-dark rounded-xl px-3 py-2 text-slate-200"
                />
              </div>
            </div>
          </div>

          {/* Bibliography Links */}
          <div className="glass-card p-6 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4">
            <h3 className="font-semibold text-sm border-b border-border-light dark:border-border-dark pb-2">Academic & Social References</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">GitHub Username</label>
                <div className="relative">
                  <Github className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={profile.github || ''}
                    onChange={(e) => setProfile({ ...profile, github: e.target.value })}
                    className="w-full bg-slate-900 border border-border-light dark:border-border-dark rounded-xl pl-9 pr-3 py-2 text-slate-200"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">LinkedIn Profile URL</label>
                <div className="relative">
                  <Linkedin className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={profile.linkedin || ''}
                    onChange={(e) => setProfile({ ...profile, linkedin: e.target.value })}
                    className="w-full bg-slate-900 border border-border-light dark:border-border-dark rounded-xl pl-9 pr-3 py-2 text-slate-200"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Google Scholar URL</label>
                <div className="relative">
                  <Globe className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={profile.scholar || ''}
                    onChange={(e) => setProfile({ ...profile, scholar: e.target.value })}
                    className="w-full bg-slate-900 border border-border-light dark:border-border-dark rounded-xl pl-9 pr-3 py-2 text-slate-200"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">ORCID ID</label>
                <div className="relative">
                  <Award className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={profile.orcid || ''}
                    onChange={(e) => setProfile({ ...profile, orcid: e.target.value })}
                    className="w-full bg-slate-900 border border-border-light dark:border-border-dark rounded-xl pl-9 pr-3 py-2 text-slate-200"
                  />
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl shadow flex items-center justify-center gap-1.5 transition"
          >
            <Save className="w-4 h-4" />
            {loading ? 'Saving adjustments...' : 'Save Profile Adjustments'}
          </button>
        </div>
      </form>
    </div>
  );
}

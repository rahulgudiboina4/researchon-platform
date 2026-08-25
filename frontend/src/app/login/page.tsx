'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, Mail, Lock, User, Briefcase, Chrome } from 'lucide-react';
import { api } from '@/services/api';
import { useUI } from '@/app/layout';

export default function LoginPage() {
  const router = useRouter();
  const uiContext = useUI();
  const [tab, setTab] = useState<'signin' | 'signup'>('signin');
  
  // Sign In inputs
  const [signInEmail, setSignInEmail] = useState('student@researchon.com');
  const [signInPassword, setSignInPassword] = useState('password123');

  // Sign Up inputs
  const [signUpName, setSignUpName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [signUpRole, setSignUpRole] = useState('STUDENT');
  const [signUpDept, setSignUpDept] = useState('');

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const user = await api.login({ email: signInEmail, password: signInPassword });
      uiContext.setCurrentUser(user);
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Failed to authenticate. Check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const res = await api.signup({
        email: signUpEmail,
        password: signUpPassword,
        fullName: signUpName,
        role: signUpRole,
        department: signUpDept || 'Computer Science & Engineering'
      });
      setMessage(res.message || 'Registration successful! Proceed to Sign In.');
      setTab('signin');
      setSignInEmail(signUpEmail);
      setSignInPassword(signUpPassword);
    } catch (err: any) {
      setError(err.message || 'Failed to register. Email may be in use.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    
    // Choose role context for google login demo based on selected role in sign up just in case
    try {
      const user = await api.googleLogin({
        email: 'google-academic@gmail.com',
        fullName: 'Dr. Sarah Connor',
        role: 'GUIDE'
      });
      uiContext.setCurrentUser(user);
      router.push('/dashboard');
    } catch (err: any) {
      setError('OAuth simulation failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-grow flex items-center justify-center bg-slate-900 bg-grid-pattern relative min-h-screen px-4 py-8">
      {/* Background Blur elements */}
      <div className="absolute top-1/4 left-1/3 w-[400px] h-[400px] rounded-full bg-brand-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/3 w-[350px] h-[350px] rounded-full bg-blue-500/10 blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md glass-card rounded-2xl border border-white/5 bg-slate-950/80 shadow-2xl p-8 relative z-10">
        
        {/* Brand Banner */}
        <div className="flex flex-col items-center gap-2 mb-8 text-center">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-400 flex items-center justify-center shadow-lg">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <h2 className="font-display font-extrabold text-2xl tracking-tight text-white">ReseArchon AI</h2>
          <p className="text-slate-400 text-xs">The Intelligent Research Lifecycle Platform</p>
        </div>

        {/* Tabs */}
        <div className="flex rounded-lg bg-slate-800/50 p-1 border border-white/5 mb-6">
          <button
            onClick={() => { setTab('signin'); setError(''); }}
            className={`flex-1 py-2 text-xs font-semibold rounded-md transition-all ${
              tab === 'signin' 
                ? 'bg-slate-700 text-white shadow-sm' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => { setTab('signup'); setError(''); }}
            className={`flex-1 py-2 text-xs font-semibold rounded-md transition-all ${
              tab === 'signup' 
                ? 'bg-slate-700 text-white shadow-sm' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Notifications */}
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400 font-medium">
            {error}
          </div>
        )}
        {message && (
          <div className="mb-4 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 font-medium">
            {message}
          </div>
        )}

        {/* Auth Forms */}
        {tab === 'signin' ? (
          <form onSubmit={handleSignIn} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  value={signInEmail}
                  onChange={(e) => setSignInEmail(e.target.value)}
                  className="w-full bg-slate-900 border border-white/5 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-brand-500 transition"
                  placeholder="student@researchon.com"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Password</label>
                <a href="#" className="text-[10px] font-bold text-brand-400 hover:text-brand-300">Forgot?</a>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="password"
                  value={signInPassword}
                  onChange={(e) => setSignInPassword(e.target.value)}
                  className="w-full bg-slate-900 border border-white/5 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-brand-500 transition"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 mt-2 rounded-lg bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 font-semibold text-sm text-white shadow transition-all"
            >
              {loading ? 'Processing...' : 'Sign In'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleSignUp} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  value={signUpName}
                  onChange={(e) => setSignUpName(e.target.value)}
                  className="w-full bg-slate-900 border border-white/5 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-brand-500 transition"
                  placeholder="Arjun Mehta"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  value={signUpEmail}
                  onChange={(e) => setSignUpEmail(e.target.value)}
                  className="w-full bg-slate-900 border border-white/5 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-brand-500 transition"
                  placeholder="name@university.com"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="password"
                  value={signUpPassword}
                  onChange={(e) => setSignUpPassword(e.target.value)}
                  className="w-full bg-slate-900 border border-white/5 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-brand-500 transition"
                  placeholder="Min 6 characters"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Role</label>
                <select
                  value={signUpRole}
                  onChange={(e) => setSignUpRole(e.target.value)}
                  className="w-full bg-slate-900 border border-white/5 rounded-lg px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-brand-500 transition"
                >
                  <option value="STUDENT">Student</option>
                  <option value="GUIDE">Project Guide</option>
                  <option value="COORDINATOR">Coordinator</option>
                  <option value="ADMIN">Administrator</option>
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Department</label>
                <div className="relative">
                  <Briefcase className="absolute left-2.5 top-3 w-3.5 h-3.5 text-slate-500" />
                  <input
                    type="text"
                    value={signUpDept}
                    onChange={(e) => setSignUpDept(e.target.value)}
                    className="w-full bg-slate-900 border border-white/5 rounded-lg pl-8 pr-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-brand-500 transition"
                    placeholder="CSE / IT"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 mt-2 rounded-lg bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 font-semibold text-sm text-white shadow transition-all"
            >
              {loading ? 'Registering...' : 'Register'}
            </button>
          </form>
        )}

        {/* Separator */}
        <div className="flex items-center my-6">
          <div className="flex-1 border-t border-white/5"></div>
          <span className="text-[10px] font-bold uppercase text-slate-500 px-3">or</span>
          <div className="flex-1 border-t border-white/5"></div>
        </div>

        {/* Google Authentication */}
        <button
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full flex items-center justify-center gap-2.5 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-xs font-semibold text-slate-200 hover:text-white transition"
        >
          <Chrome className="w-4 h-4 text-brand-400" />
          Continue with Google
        </button>

        {/* Quick Credentials Info */}
        <div className="mt-6 border-t border-white/5 pt-4 text-center">
          <p className="text-[10px] text-slate-500 leading-relaxed">
            Demo Logins:<br />
            Student: <span className="text-slate-400">student@researchon.com</span> / <span className="text-slate-400">password123</span><br />
            Guide: <span className="text-slate-400">guide@researchon.com</span> / <span className="text-slate-400">password123</span>
          </p>
        </div>
      </div>
    </div>
  );
}

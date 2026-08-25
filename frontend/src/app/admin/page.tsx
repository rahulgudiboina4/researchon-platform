'use client';

import React, { useState, useEffect } from 'react';
import { Shield, Users, Power, Trash2, Activity, Database, Server } from 'lucide-react';
import { api } from '@/services/api';
import { useUI } from '@/app/layout';

export default function AdminDashboard() {
  const uiContext = useUI();
  const [users, setUsers] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Only fetch if admin
    const currUser = api.getCurrentUser();
    if (currUser && currUser.role === 'ADMIN') {
      loadAdminData();
    }
  }, []);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const ulist = await api.adminGetUsers();
      setUsers(ulist);
      const llist = await api.adminGetLogs();
      setLogs(llist);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleUser = async (uid: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'ACTIVE' ? 'DISABLED' : 'ACTIVE';
    try {
      await api.adminToggleUser(uid, nextStatus);
      setUsers(prev => prev.map(u => u.id === uid ? { ...u, account_status: nextStatus } : u));
      uiContext.addNotification(`User account ${uid} status set to ${nextStatus}.`);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteUser = async (uid: string) => {
    if (!confirm("Are you sure you want to permanently delete this user?")) return;
    try {
      await api.adminDeleteUser(uid);
      setUsers(prev => prev.filter(u => u.id !== uid));
      uiContext.addNotification(`Permanently deleted user account ${uid}.`);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-slide-up h-full">
      <div className="border-b border-border-light dark:border-border-dark pb-4">
        <h2 className="font-display font-extrabold text-2xl tracking-tight flex items-center gap-2">
          <Shield className="w-6 h-6 text-brand-500" />
          Administrative Console
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Perform user management, inspect activity audit logs, and toggle system access control rules.
        </p>
      </div>

      {/* Admin stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
        {[
          { label: 'Total Registered Users', value: users.length, icon: <Users className="w-5 h-5 text-brand-500" /> },
          { label: 'Disabled Accounts', value: users.filter(u => u.account_status === 'DISABLED').length, icon: <Power className="w-5 h-5 text-rose-500" /> },
          { label: 'System Logs Captured', value: logs.length, icon: <Activity className="w-5 h-5 text-blue-500" /> }
        ].map((stat, idx) => (
          <div key={idx} className="glass-card p-5 rounded-2xl border border-border-light dark:border-border-dark flex items-center justify-between gap-4">
            <div className="text-left">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">{stat.label}</span>
              <strong className="text-xl font-display font-black text-slate-700 dark:text-slate-200">{stat.value}</strong>
            </div>
            <div className="p-2 bg-slate-900 border border-white/5 rounded-xl">
              {stat.icon}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start text-xs">
        
        {/* User Management List */}
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4">
          <h3 className="font-semibold text-sm border-b border-border-light dark:border-border-dark pb-2">User Registry</h3>
          
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse text-[10px]">
              <thead>
                <tr className="border-b border-border-light dark:border-border-dark text-slate-400 uppercase font-bold">
                  <th className="py-2.5 px-2">Name</th>
                  <th className="py-2.5 px-2">Email</th>
                  <th className="py-2.5 px-2">Role</th>
                  <th className="py-2.5 px-2">Status</th>
                  <th className="py-2.5 px-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} className="border-b border-border-light/40 dark:border-border-dark/20 text-slate-500 dark:text-slate-300">
                    <td className="py-3 px-2 font-semibold">{u.name}</td>
                    <td className="py-3 px-2">{u.email}</td>
                    <td className="py-3 px-2">
                      <span className="px-1.5 py-0.5 rounded bg-white/5 border border-white/5 uppercase text-[8px] font-bold">
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 px-2">
                      <span className={`px-1.5 py-0.5 rounded uppercase text-[8px] font-bold ${
                        u.account_status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'
                      }`}>
                        {u.account_status}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-right flex justify-end gap-2">
                      <button
                        onClick={() => handleToggleUser(u.id, u.account_status)}
                        className={`p-1 rounded hover:bg-slate-800 transition ${
                          u.account_status === 'ACTIVE' ? 'text-rose-500' : 'text-emerald-500'
                        }`}
                        title={u.account_status === 'ACTIVE' ? 'Disable Account' : 'Activate Account'}
                      >
                        <Power className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteUser(u.id)}
                        className="p-1 text-slate-500 hover:text-rose-500 transition"
                        title="Delete User"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Audit Activity Logs */}
        <div className="glass-card p-6 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4">
          <h3 className="font-semibold text-sm border-b border-border-light dark:border-border-dark pb-2">System Audit Trail</h3>
          
          <div className="flex flex-col gap-3 max-h-[350px] overflow-y-auto pr-1">
            {logs.map(log => (
              <div key={log.id} className="p-3 bg-slate-800/25 border border-border-light dark:border-border-dark rounded-xl flex flex-col gap-1 text-[10px]">
                <div className="flex justify-between items-center text-slate-400">
                  <span className="font-bold text-brand-500 uppercase">{log.action}</span>
                  <span>{log.ip_address}</span>
                </div>
                <p className="text-slate-500 dark:text-slate-300 mt-1">{log.details}</p>
                <span className="text-[8px] text-slate-500 mt-1 block">{new Date(log.created_at || Date.now()).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

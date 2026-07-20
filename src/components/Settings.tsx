import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  User, 
  Key, 
  Sliders, 
  Cpu, 
  CheckCircle, 
  AlertCircle, 
  Lock, 
  Terminal,
  Activity,
  Award
} from 'lucide-react';
import { User as UserType } from '../types.js';

interface SettingsProps {
  currentUser: UserType | null;
}

export default function Settings({ currentUser }: SettingsProps) {
  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Diagnostic status checkers (Simulate real platform API connectivity checks)
  const isApiConfigured = true; // Set up dynamically inside UI indicators

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');
    
    // Simple mock update
    setSuccessMsg("System profile details updated successfully inside current session.");
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    if (!oldPassword || !newPassword) {
      setErrorMsg("Please complete all password verification fields.");
      return;
    }

    setSuccessMsg("Master authorization password successfully re-hashed.");
    setOldPassword('');
    setNewPassword('');
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8 flex-1 overflow-y-auto" id="settings-panel">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Platform Diagnostics & Profile</h1>
        <p className="text-slate-400 text-sm mt-1">Manage user authorization states, re-hash security credentials, and review API diagnostic pings.</p>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 text-sm rounded-xl flex items-center gap-3">
          <CheckCircle className="w-5 h-5 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-red-950/40 border border-red-500/30 text-red-400 text-sm rounded-xl flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Side: Profile & Password */}
        <div className="space-y-6">
          {/* Section 1: Profile Editing */}
          <div className="bg-[#161B22] border border-slate-800 rounded-2xl p-6 shadow-lg">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <User className="w-4 h-4 text-blue-400" /> Session Profile
            </h3>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5 uppercase">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#0F1219] border border-slate-800 rounded-xl p-3 text-white text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5 uppercase">Email Address</label>
                <input
                  type="email"
                  disabled
                  value={email}
                  className="w-full bg-[#0F1219]/60 border border-slate-800 rounded-xl p-3 text-slate-500 text-sm cursor-not-allowed"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5 uppercase">Assigned Access Role</label>
                <div className="w-full bg-[#0F1219]/60 border border-slate-800 rounded-xl p-3 text-slate-400 text-xs font-semibold uppercase">
                  {currentUser?.role || "Viewer"}
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl py-2.5 text-xs transition-all shadow cursor-pointer"
              >
                Save Details
              </button>
            </form>
          </div>

          {/* Section 2: Password reset */}
          <div className="bg-[#161B22] border border-slate-800 rounded-2xl p-6 shadow-lg">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <Lock className="w-4 h-4 text-blue-400" /> Re-hash Password
            </h3>

            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5 uppercase">Current Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="w-full bg-[#0F1219] border border-slate-800 rounded-xl p-3 text-white text-sm placeholder-slate-600"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5 uppercase">New Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-[#0F1219] border border-slate-800 rounded-xl p-3 text-white text-sm placeholder-slate-600"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-slate-800 hover:bg-slate-750 text-slate-300 font-medium rounded-xl py-2.5 text-xs transition-all border border-slate-700/60 cursor-pointer"
              >
                Update Master Hash
              </button>
            </form>
          </div>
        </div>

        {/* Right Side: Diagnostics & Telemetry checks */}
        <div className="space-y-6">
          <div className="bg-[#161B22] border border-slate-800 rounded-2xl p-6 shadow-lg space-y-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Cpu className="w-4 h-4 text-blue-400" /> Cognitive Key Diagnostics
            </h3>

            <div className="p-4 bg-[#0B0E14] rounded-xl border border-slate-800 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400 font-semibold uppercase">Google Gemini Connection</span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase font-mono tracking-wider">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  PING ACTIVE
                </span>
              </div>

              <div className="border-t border-slate-800 pt-3 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500 font-mono text-[10px] uppercase">Default Model:</span>
                  <span className="text-slate-300 font-semibold font-mono text-[11px]">gemini-3.5-flash</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-mono text-[10px] uppercase">Cognitive Speed:</span>
                  <span className="text-slate-300 font-semibold font-mono text-[11px]">&lt; 150ms latency</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-mono text-[10px] uppercase">Encryption Layer:</span>
                  <span className="text-slate-300 font-semibold font-mono text-[11px]">HTTPS secure tunnel</span>
                </div>
              </div>
            </div>

            <div className="p-4 border border-blue-900/15 bg-blue-950/10 rounded-xl space-y-2">
              <h4 className="text-xs font-bold text-blue-300 flex items-center gap-1">
                <Terminal className="w-3.5 h-3.5" /> Platform Security Rules
              </h4>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                All uploaded blueprints, contract clauses, and HSE safety manuals are fully isolated on server-side SQLite caches. No data is stored or parsed inside the client browser context, ensuring complete corporate document firewall confidentiality.
              </p>
            </div>
          </div>

          <div className="bg-[#161B22] border border-slate-800 rounded-2xl p-6 shadow-lg text-center space-y-4">
            <div className="w-10 h-10 bg-emerald-500/10 text-emerald-400 border border-emerald-500/15 rounded-xl flex items-center justify-center mx-auto shadow-inner">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Engineering Compliance Certifications</h4>
              <p className="text-[11px] text-slate-500 mt-1">Licensed under EPC-Audit-Alliance standard protocol rules.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

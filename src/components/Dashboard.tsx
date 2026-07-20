import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { 
  FileText, 
  AlertTriangle, 
  Percent, 
  HeartPulse, 
  RefreshCw, 
  Clock, 
  Plus, 
  ArrowUpRight,
  Sparkles,
  Zap,
  Activity as ActivityIcon
} from 'lucide-react';
import { api } from '../lib/api.js';
import { Project } from '../types.js';

interface DashboardProps {
  currentProject: Project | null;
  projects: Project[];
  onProjectChange: (p: Project) => void;
  onNavigateToUpload: () => void;
}

export default function Dashboard({ currentProject, projects, onProjectChange, onNavigateToUpload }: DashboardProps) {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showNewProjModal, setShowNewProjModal] = useState(false);
  const [newProjName, setNewProjName] = useState('');
  const [newProjDesc, setNewProjDesc] = useState('');

  const loadStats = async () => {
    setLoading(true);
    try {
      const data = await api.getDashboardStats();
      setStats(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, [currentProject]);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjName) return;

    try {
      await api.createProject({ name: newProjName, description: newProjDesc });
      setNewProjName('');
      setNewProjDesc('');
      setShowNewProjModal(false);
      // Let parent reload projects
      window.location.reload(); // Quick reset to sync
    } catch (err) {
      console.error(err);
    }
  };

  if (loading || !stats) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-screen bg-[#0B0E14]" id="dashboard-loading">
        <div className="flex flex-col items-center gap-4">
          <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
          <p className="text-slate-400 text-sm">Gating control room analytics telemetry...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8 flex-1 max-w-7xl mx-auto overflow-y-auto" id="dashboard-container">
      {/* Header and Project Switcher */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white font-sans tracking-tight">Project Control Room</h1>
          <p className="text-slate-400 text-sm mt-1">
            Real-time compliance oversight, risk vectors, and engineering document intelligence.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-[#0F1219] border border-slate-800 rounded-xl px-4 py-2 flex items-center gap-2">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">PROJECT:</span>
            <select
              value={currentProject?.id || ''}
              onChange={(e) => {
                const found = projects.find(p => p.id === e.target.value);
                if (found) onProjectChange(found);
              }}
              className="bg-transparent text-white text-sm font-semibold focus:outline-none cursor-pointer"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id} className="bg-[#0F1219]">{p.name}</option>
              ))}
            </select>
          </div>

          <button
            onClick={() => setShowNewProjModal(true)}
            className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center gap-2 cursor-pointer shadow-lg shadow-blue-900/30"
          >
            <Plus className="w-4 h-4" />
            <span>New Site</span>
          </button>
        </div>
      </div>

      {/* Main Grid Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Metric 1: Total Docs */}
        <motion.div 
          whileHover={{ y: -4 }}
          className="bg-[#161B22] border border-slate-800 rounded-2xl p-6 relative overflow-hidden shadow-lg"
        >
          <div className="flex justify-between items-start">
            <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">Ingested Vault</span>
            <span className="text-blue-500 bg-blue-500/10 p-2.5 rounded-xl"><FileText className="w-5 h-5" /></span>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-extrabold text-white tracking-tight">{stats.totalDocuments}</h3>
            <p className="text-slate-500 text-xs mt-2 flex items-center gap-1">
              <Zap className="w-3 h-3 text-blue-400" /> Auto-scanned & parsed
            </p>
          </div>
        </motion.div>

        {/* Metric 2: Open Risks */}
        <motion.div 
          whileHover={{ y: -4 }}
          className="bg-[#161B22] border border-slate-800 rounded-2xl p-6 relative overflow-hidden shadow-lg"
        >
          <div className="flex justify-between items-start">
            <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">Flagged Liabilities</span>
            <span className="text-amber-500 bg-amber-500/10 p-2.5 rounded-xl"><AlertTriangle className="w-5 h-5" /></span>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-extrabold text-white tracking-tight">{stats.totalRisks}</h3>
            <p className="text-slate-500 text-xs mt-2 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-400" /> Staged in Risk matrix
            </p>
          </div>
        </motion.div>

        {/* Metric 3: Compliance score */}
        <motion.div 
          whileHover={{ y: -4 }}
          className="bg-[#161B22] border border-slate-800 rounded-2xl p-6 relative overflow-hidden shadow-lg"
        >
          <div className="flex justify-between items-start">
            <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">Compliance Vetting</span>
            <span className="text-emerald-500 bg-emerald-500/10 p-2.5 rounded-xl"><Percent className="w-5 h-5" /></span>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <h3 className="text-3xl font-extrabold text-white tracking-tight">{stats.complianceScore}%</h3>
            <span className="text-xs text-emerald-400 font-semibold">ASME/ISO aligned</span>
          </div>
          <p className="text-slate-500 text-xs mt-2">Overall contract safety index</p>
        </motion.div>

        {/* Metric 4: Project Health */}
        <motion.div 
          whileHover={{ y: -4 }}
          className="bg-[#161B22] border border-slate-800 rounded-2xl p-6 relative overflow-hidden shadow-lg"
        >
          <div className="flex justify-between items-start">
            <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">Regulatory Health</span>
            <span className="text-rose-500 bg-rose-500/10 p-2.5 rounded-xl"><HeartPulse className="w-5 h-5" /></span>
          </div>
          <div className="mt-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-sm font-bold tracking-wide">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              {stats.projectHealth}
            </div>
            <p className="text-slate-500 text-xs mt-3">Computed via risk density</p>
          </div>
        </motion.div>
      </div>

      {/* Visual Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Compliance Progress - Custom Animated Line Chart */}
        <div className="bg-[#161B22] border border-slate-800 rounded-2xl p-6 lg:col-span-2 shadow-lg">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Audit Execution Trend</h3>
              <p className="text-xs text-slate-500 mt-1">Compliance vs. Document intake counts</p>
            </div>
            <span className="text-[10px] bg-[#0F1219] px-2 py-1 border border-slate-800 text-slate-400 font-bold rounded">LIVE FEED</span>
          </div>

          {/* Visual Custom SVG Line Chart */}
          <div className="h-48 relative flex items-end">
            <svg className="w-full h-full overflow-visible" viewBox="0 0 400 150">
              <defs>
                <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
                </linearGradient>
              </defs>
              {/* Grid Lines */}
              <line x1="0" y1="30" x2="400" y2="30" stroke="#1e293b" strokeWidth="1" strokeDasharray="4 4" />
              <line x1="0" y1="75" x2="400" y2="75" stroke="#1e293b" strokeWidth="1" strokeDasharray="4 4" />
              <line x1="0" y1="120" x2="400" y2="120" stroke="#1e293b" strokeWidth="1" strokeDasharray="4 4" />

              {/* Area Under Line */}
              <path 
                d="M 10 150 L 10 130 Q 80 110 100 100 T 200 60 T 300 45 T 390 35 L 390 150 Z" 
                fill="url(#chartGlow)" 
              />

              {/* Glowing Line */}
              <motion.path 
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                d="M 10 130 Q 80 110 100 100 T 200 60 T 300 45 T 390 35" 
                fill="none" 
                stroke="#3b82f6" 
                strokeWidth="3.5" 
                strokeLinecap="round"
              />

              {/* Tooltip Indicators */}
              <circle cx="100" cy="100" r="5" fill="#3b82f6" stroke="#ffffff" strokeWidth="1.5" className="cursor-pointer" />
              <circle cx="200" cy="60" r="5" fill="#3b82f6" stroke="#ffffff" strokeWidth="1.5" className="cursor-pointer" />
              <circle cx="390" cy="35" r="5" fill="#10b981" stroke="#ffffff" strokeWidth="1.5" className="cursor-pointer" />
            </svg>
          </div>

          <div className="flex justify-between text-[10px] text-slate-500 font-semibold mt-4">
            <span>WEEK 1 (INIT)</span>
            <span>WEEK 2</span>
            <span>WEEK 3 (AUDITED)</span>
            <span>WEEK 4 (OPTIMIZED)</span>
          </div>
        </div>

        {/* Risk Categories - Custom Interactive Pie/Donut Chart */}
        <div className="bg-[#161B22] border border-slate-800 rounded-2xl p-6 shadow-lg">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-6">Threat Distribution</h3>
          
          <div className="flex justify-center items-center h-40 relative">
            {/* Custom SVG Donut */}
            <svg width="120" height="120" viewBox="0 0 42 42" className="transform -rotate-90">
              <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#1e293b" strokeWidth="4" />
              {/* Contract: 40% */}
              <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#3b82f6" strokeWidth="4.2" strokeDasharray="40 60" strokeDashoffset="100" />
              {/* Safety: 30% */}
              <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#f59e0b" strokeWidth="4.2" strokeDasharray="30 70" strokeDashoffset="60" />
              {/* Compliance: 20% */}
              <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#10b981" strokeWidth="4.2" strokeDasharray="20 80" strokeDashoffset="30" />
              {/* Delay: 10% */}
              <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#ef4444" strokeWidth="4.2" strokeDasharray="10 90" strokeDashoffset="10" />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-xl font-black text-white">{stats.totalRisks}</span>
              <span className="text-[9px] text-slate-500 font-bold uppercase">Risks</span>
            </div>
          </div>

          {/* Legend Items */}
          <div className="grid grid-cols-2 gap-3 mt-4 text-xs font-semibold">
            <div className="flex items-center gap-2 text-slate-400">
              <span className="w-2.5 h-2.5 rounded bg-blue-500" /> Contract
            </div>
            <div className="flex items-center gap-2 text-slate-400">
              <span className="w-2.5 h-2.5 rounded bg-amber-500" /> Safety
            </div>
            <div className="flex items-center gap-2 text-slate-400">
              <span className="w-2.5 h-2.5 rounded bg-emerald-500" /> Compliance
            </div>
            <div className="flex items-center gap-2 text-slate-400">
              <span className="w-2.5 h-2.5 rounded bg-red-500" /> Delay
            </div>
          </div>
        </div>
      </div>

      {/* Recent Audit Activities log */}
      <div className="bg-[#161B22] border border-slate-800 rounded-2xl p-6 shadow-lg">
        <div className="flex items-center gap-2 mb-6">
          <ActivityIcon className="w-4 h-4 text-blue-400" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Workspace Event Stream</h3>
        </div>

        <div className="space-y-4">
          {stats.activities.map((act: any) => (
            <div key={act.id} className="flex items-start gap-4 p-3.5 bg-[#0F1219]/30 rounded-xl border border-slate-800/60 hover:bg-[#0F1219]/50 transition-all">
              <div className="p-2 bg-blue-900/20 text-blue-400 border border-blue-500/10 rounded-lg">
                <Clock className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start gap-2">
                  <h4 className="text-xs font-bold text-slate-200">{act.action}</h4>
                  <span className="text-[10px] text-slate-500 font-semibold">{new Date(act.createdAt).toLocaleTimeString()}</span>
                </div>
                <p className="text-slate-400 text-xs mt-1">{act.details}</p>
                <span className="text-[9px] text-slate-500 font-bold uppercase mt-1.5 block">Triggered by: {act.userName}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* New Project Dialog Modal */}
      {showNewProjModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-md bg-[#0F1219] border border-slate-800 rounded-2xl p-6 shadow-2xl"
          >
            <h2 className="text-lg font-bold text-white mb-2">Configure New Project Site</h2>
            <p className="text-slate-400 text-xs mb-4">Add a new physical site, rig, pipeline, or development plan to compile audits for.</p>

            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5 uppercase">Site Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Queensland Clean Hydrogen Facility"
                  value={newProjName}
                  onChange={(e) => setNewProjName(e.target.value)}
                  className="w-full bg-[#161B22] border border-slate-800 rounded-xl p-3 text-white text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5 uppercase">Description</label>
                <textarea
                  rows={3}
                  placeholder="Provide scope overview, contractor targets, or general geographical context..."
                  value={newProjDesc}
                  onChange={(e) => setNewProjDesc(e.target.value)}
                  className="w-full bg-[#161B22] border border-slate-800 rounded-xl p-3 text-white text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewProjModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-xl text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-medium shadow-lg"
                >
                  Launch Site
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

import React from 'react';
import { motion } from 'motion/react';
import { 
  LayoutDashboard, 
  UploadCloud, 
  FileCode, 
  Bot, 
  AlertTriangle, 
  CheckCircle2, 
  FileText, 
  Settings as SettingsIcon, 
  LogOut, 
  Shield,
  Activity,
  UserCheck
} from 'lucide-react';
import { User } from '../types.js';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: User | null;
  onLogout: () => void;
}

export default function Sidebar({ activeTab, setActiveTab, currentUser, onLogout }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', name: 'Control Room', icon: LayoutDashboard },
    { id: 'upload', name: 'Document Ingestion', icon: UploadCloud },
    { id: 'library', name: 'Document Vault', icon: FileCode },
    { id: 'ai-hub', name: 'AI Intel Hub', icon: Bot },
    { id: 'risks', name: 'Vulnerabilities', icon: AlertTriangle },
    { id: 'compliance', name: 'Standards Check', icon: CheckCircle2 },
    { id: 'report', name: 'Executive Report', icon: FileText },
    { id: 'settings', name: 'Diagnostics', icon: SettingsIcon },
  ];

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'Admin': return 'bg-red-500/10 text-red-400 border border-red-500/20';
      case 'Engineer': return 'bg-blue-500/10 text-blue-400 border border-blue-500/20';
      case 'Compliance': return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border border-slate-500/20';
    }
  };

  return (
    <aside className="w-64 bg-[#0F1219] border-r border-slate-800 flex flex-col justify-between h-screen sticky top-0" id="sidebar-panel">
      {/* Upper Logo and Section */}
      <div>
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20 font-bold text-lg">
            EPC
          </div>
          <div>
            <h1 className="text-sm font-bold text-white tracking-tight uppercase">EPC Intelligence</h1>
            <span className="text-[10px] text-slate-500 tracking-widest font-semibold block uppercase">PLATFORM v1.4</span>
          </div>
        </div>

        {/* Menu items */}
        <nav className="p-4 space-y-1.5 flex-1">
          <span className="text-[10px] font-bold text-slate-500 tracking-wider uppercase px-3 mb-2 block">
            Navigation Units
          </span>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm transition-all relative ${
                  isActive 
                    ? 'text-white bg-blue-600/10 font-medium border border-blue-500/25 shadow-inner shadow-blue-900/10' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/20'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-slate-400'}`} />
                <span>{item.name}</span>
                {isActive && (
                  <motion.div 
                    layoutId="activeIndicator"
                    className="absolute right-2 w-1.5 h-1.5 rounded-full bg-blue-500 shadow-md shadow-blue-400"
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* User Info and Footer Operations */}
      <div className="p-4 border-t border-slate-800 bg-[#0B0E14]/40 space-y-4">
        {currentUser && (
          <div className="p-3 bg-[#161B22]/80 rounded-xl border border-slate-800 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-blue-900/40 border border-blue-700/30 flex items-center justify-center text-blue-400 font-bold text-sm shadow-inner">
              {currentUser.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-xs font-semibold text-white truncate">{currentUser.name}</h4>
              <span className={`inline-block text-[9px] font-bold px-1.5 py-0.5 rounded mt-1 uppercase ${getRoleColor(currentUser.role)}`}>
                {currentUser.role}
              </span>
            </div>
          </div>
        )}

        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3.5 px-4 py-2.5 rounded-xl text-sm text-red-400 hover:text-red-300 hover:bg-red-950/20 transition-all cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Exit Workspace</span>
        </button>
      </div>
    </aside>
  );
}

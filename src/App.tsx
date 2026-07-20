import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCw, FileText, Bot, AlertTriangle, ShieldCheck, HeartPulse } from 'lucide-react';

import Login from './components/Login.js';
import Sidebar from './components/Sidebar.js';
import Dashboard from './components/Dashboard.js';
import UploadCenter from './components/UploadCenter.js';
import DocumentLibrary from './components/DocumentLibrary.js';
import AIIntelligenceHub from './components/AIIntelligenceHub.js';
import RiskComplianceBoard from './components/RiskComplianceBoard.js';
import ComplianceChecker from './components/ComplianceChecker.js';
import ExecutiveReport from './components/ExecutiveReport.js';
import Settings from './components/Settings.js';

import { api } from './lib/api.js';
import { User, Project } from './types.js';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Project state
  const [projects, setProjects] = useState<Project[]>([]);
  const [currentProject, setCurrentProject] = useState<Project | null>(null);

  // Tab navigation
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [initialSelectedDocId, setInitialSelectedDocId] = useState<string | null>(null);

  // Validate session on first load
  useEffect(() => {
    const savedToken = localStorage.getItem('epc_token');
    if (savedToken) {
      setToken(savedToken);
      api.getMe()
        .then(res => {
          setCurrentUser(res.user);
          return api.getProjects();
        })
        .then(projs => {
          setProjects(projs);
          if (projs.length > 0) {
            setCurrentProject(projs[0]);
          }
          setLoading(false);
        })
        .catch(err => {
          console.error("Session restoration failed:", err);
          localStorage.removeItem('epc_token');
          setToken(null);
          setCurrentUser(null);
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const handleAuthSuccess = async (user: User, userToken: string) => {
    localStorage.setItem('epc_token', userToken);
    setToken(userToken);
    setCurrentUser(user);
    setLoading(true);

    try {
      const projs = await api.getProjects();
      setProjects(projs);
      if (projs.length > 0) {
        setCurrentProject(projs[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('epc_token');
    setToken(null);
    setCurrentUser(null);
    setProjects([]);
    setCurrentProject(null);
    setActiveTab('dashboard');
  };

  const handleNavigateToChat = (docId: string) => {
    setInitialSelectedDocId(docId);
    setActiveTab('ai-hub');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0B0E14]" id="workspace-loading-panel">
        <div className="flex flex-col items-center gap-4">
          <RefreshCw className="w-10 h-10 text-blue-500 animate-spin" />
          <h2 className="text-white font-bold text-sm">Synchronizing Secure Workspace Enclave...</h2>
          <p className="text-slate-500 text-xs">Decoupling databases & initializing Gemini models...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <Login onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="min-h-screen flex bg-[#0B0E14] text-slate-200" id="main-application-shell">
      {/* Side Navigation panel */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setInitialSelectedDocId(null); // Reset deep linked context on direct click
        }} 
        currentUser={currentUser} 
        onLogout={handleLogout} 
      />

      {/* Main viewport panels */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden bg-[#0B0E14] relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: 'easeInOut' }}
            className="flex-1 flex flex-col overflow-hidden"
          >
            {activeTab === 'dashboard' && (
              <Dashboard 
                currentProject={currentProject} 
                projects={projects} 
                onProjectChange={setCurrentProject}
                onNavigateToUpload={() => setActiveTab('upload')}
              />
            )}

            {activeTab === 'upload' && (
              <UploadCenter 
                currentProject={currentProject} 
                onUploadSuccess={() => setActiveTab('library')}
              />
            )}

            {activeTab === 'library' && (
              <DocumentLibrary 
                currentProject={currentProject} 
                onNavigateToChat={handleNavigateToChat}
              />
            )}

            {activeTab === 'ai-hub' && (
              <AIIntelligenceHub 
                currentProject={currentProject} 
                initialSelectedDocId={initialSelectedDocId}
              />
            )}

            {activeTab === 'risks' && (
              <RiskComplianceBoard 
                currentProject={currentProject} 
              />
            )}

            {activeTab === 'compliance' && (
              <ComplianceChecker 
                currentProject={currentProject} 
              />
            )}

            {activeTab === 'report' && (
              <ExecutiveReport 
                currentProject={currentProject} 
              />
            )}

            {activeTab === 'settings' && (
              <Settings 
                currentUser={currentUser} 
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

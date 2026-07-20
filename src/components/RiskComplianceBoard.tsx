import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  AlertTriangle, 
  CheckCircle, 
  HelpCircle, 
  TrendingUp, 
  Layers, 
  FileText, 
  Sparkles, 
  CheckCircle2, 
  RotateCcw,
  Zap,
  RefreshCw
} from 'lucide-react';
import { api } from '../lib/api.js';
import { Document, Risk, Project } from '../types.js';

interface RiskComplianceBoardProps {
  currentProject: Project | null;
}

export default function RiskComplianceBoard({ currentProject }: RiskComplianceBoardProps) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string>('ALL');
  const [risks, setRisks] = useState<Risk[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDocsAndRisks = async () => {
    setLoading(true);
    try {
      const docsData = await api.getDocuments(currentProject?.id);
      setDocuments(docsData);

      // Fetch all risks for current project documents
      const allRisks: Risk[] = [];
      for (const d of docsData) {
        const fullDoc = await api.getDocumentById(d.id);
        if (fullDoc.risks && Array.isArray(fullDoc.risks)) {
          allRisks.push(...fullDoc.risks);
        }
      }
      setRisks(allRisks);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocsAndRisks();
  }, [currentProject]);

  const handleUpdateStatus = async (riskId: string, status: 'Open' | 'Mitigated' | 'Ignored') => {
    try {
      await api.updateRiskStatus(riskId, status);
      setRisks(prev => prev.map(r => r.id === riskId ? { ...r, status } : r));
    } catch (err) {
      console.error(err);
    }
  };

  const getSeverityBadge = (level: string) => {
    switch (level) {
      case 'Critical': return 'bg-red-500/10 text-red-400 border border-red-500/25 font-extrabold';
      case 'High': return 'bg-orange-500/10 text-orange-400 border border-orange-500/20';
      case 'Medium': return 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20';
      default: return 'bg-blue-500/10 text-blue-400 border border-blue-500/20';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Mitigated': return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case 'Ignored': return 'bg-slate-800 text-slate-400 border border-slate-700';
      default: return 'bg-red-500/10 text-red-400 border border-red-500/20 animate-pulse';
    }
  };

  const filteredRisks = risks.filter(r => selectedDocId === 'ALL' || r.documentId === selectedDocId);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 flex-1 overflow-y-auto" id="risk-board-view">
      {/* Header and doc filter */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">System Risk Board</h1>
          <p className="text-slate-400 text-sm mt-1">Cross-sectional review of identified financial, safety, compliance, and delay threats.</p>
        </div>

        <div className="flex items-center gap-2 bg-[#161B22] border border-slate-800 px-3.5 py-2 rounded-xl">
          <FileText className="w-4 h-4 text-blue-400" />
          <span className="text-[10px] text-slate-500 font-black uppercase font-mono">FILTER:</span>
          <select
            value={selectedDocId}
            onChange={(e) => setSelectedDocId(e.target.value)}
            className="bg-transparent text-white text-xs font-semibold focus:outline-none cursor-pointer max-w-[200px]"
          >
            <option value="ALL">All project documents</option>
            {documents.map((d) => (
              <option key={d.id} value={d.id} className="bg-[#161B22]">{d.title}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-48">
          <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
        </div>
      ) : filteredRisks.length === 0 ? (
        <div className="text-center bg-[#161B22] border border-slate-800 rounded-2xl p-12">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
          <h3 className="text-white font-bold">Zero active risks detected</h3>
          <p className="text-slate-400 text-sm mt-1">Staged documents are 100% compliant with general engineering codes.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Bento statistics row specifically for risks */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#161B22] border border-slate-800 rounded-2xl p-5 shadow">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Aggregate Thread Count</span>
              <span className="text-2xl font-black text-white mt-1 block">{filteredRisks.length}</span>
            </div>
            <div className="bg-[#161B22] border border-slate-800 rounded-2xl p-5 shadow">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Critical & High Threats</span>
              <span className="text-2xl font-black text-rose-500 mt-1 block">
                {filteredRisks.filter(r => r.level === 'Critical' || r.level === 'High').length}
              </span>
            </div>
            <div className="bg-[#161B22] border border-slate-800 rounded-2xl p-5 shadow">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Mitigated to Date</span>
              <span className="text-2xl font-black text-emerald-400 mt-1 block">
                {filteredRisks.filter(r => r.status === 'Mitigated').length}
              </span>
            </div>
          </div>

          {/* Interactive Risks Matrix Grid list */}
          <div className="space-y-4">
            <AnimatePresence>
              {filteredRisks.map((risk) => (
                <motion.div
                  key={risk.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-[#161B22] border border-slate-800 rounded-2xl p-6 shadow-md hover:border-slate-700/80 transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
                >
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center flex-wrap gap-2.5">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${getSeverityBadge(risk.level)}`}>
                        {risk.level} Severity
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-900/10 text-blue-400 border border-blue-500/15 uppercase">
                        {risk.category} Risk
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${getStatusBadge(risk.status)}`}>
                        {risk.status}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-white leading-snug">{risk.description}</h4>
                      <p className="text-[10px] text-slate-500 mt-1 font-semibold uppercase">SOURCE DOC: {documents.find(d => d.id === risk.documentId)?.title || "Unknown Document"}</p>
                    </div>

                    <div className="p-3 bg-[#0F1219]/50 border border-slate-800/60 rounded-xl text-xs text-blue-300">
                      <strong>Mitigation Recommendation:</strong> {risk.recommendation}
                    </div>
                  </div>

                  {/* Mitigation Actions dropdown toggle */}
                  <div className="flex-shrink-0 flex items-center gap-2 border border-slate-800 bg-[#0F1219]/40 rounded-xl p-2 w-full md:w-auto justify-end">
                    <span className="text-[9px] text-slate-500 font-bold uppercase mr-1">ACTION:</span>
                    {risk.status === 'Open' ? (
                      <div className="flex gap-1">
                        <button
                          onClick={() => handleUpdateStatus(risk.id, 'Mitigated')}
                          className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-all cursor-pointer"
                        >
                          Mitigate
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(risk.id, 'Ignored')}
                          className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs px-3 py-1.5 rounded-lg transition-all cursor-pointer"
                        >
                          Decline
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleUpdateStatus(risk.id, 'Open')}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs px-2.5 py-1.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Re-open
                      </button>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}

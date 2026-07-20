import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Percent, 
  FileText, 
  RefreshCw, 
  BookOpen, 
  ArrowRight,
  ShieldCheck,
  Award
} from 'lucide-react';
import { api } from '../lib/api.js';
import { Document, ComplianceItem, Project } from '../types.js';

interface ComplianceCheckerProps {
  currentProject: Project | null;
}

export default function ComplianceChecker({ currentProject }: ComplianceCheckerProps) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string>('');
  const [complianceList, setComplianceList] = useState<ComplianceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeDoc, setActiveDoc] = useState<Document | null>(null);

  const fetchDocsAndCompliance = async () => {
    setLoading(true);
    try {
      const docsData = await api.getDocuments(currentProject?.id);
      setDocuments(docsData);

      if (docsData.length > 0) {
        const initialDoc = docsData[0];
        setSelectedDocId(initialDoc.id);
        setActiveDoc(initialDoc);
        
        const fullDoc = await api.getDocumentById(initialDoc.id);
        setComplianceList(fullDoc.compliance || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocsAndCompliance();
  }, [currentProject]);

  const handleDocumentChange = async (docId: string) => {
    setSelectedDocId(docId);
    const doc = documents.find(d => d.id === docId);
    if (doc) setActiveDoc(doc);

    setLoading(true);
    try {
      const fullDoc = await api.getDocumentById(docId);
      setComplianceList(fullDoc.compliance || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Compliant': return <CheckCircle2 className="w-5 h-5 text-emerald-400" />;
      case 'Non-Compliant': return <AlertCircle className="w-5 h-5 text-amber-400 animate-pulse" />;
      default: return <XCircle className="w-5 h-5 text-rose-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Compliant': return 'border-emerald-500/20 bg-emerald-500/5';
      case 'Non-Compliant': return 'border-amber-500/20 bg-amber-500/5';
      default: return 'border-rose-500/20 bg-rose-500/5';
    }
  };

  const getPercentageColor = (pct: number) => {
    if (pct === 100) return 'text-emerald-400 bg-emerald-500/15';
    if (pct > 40) return 'text-amber-400 bg-amber-500/15';
    return 'text-rose-400 bg-rose-500/15';
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 flex-1 overflow-y-auto" id="compliance-view">
      {/* Header and selector */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Contract & Code Standards Vetting</h1>
          <p className="text-slate-400 text-sm mt-1">Verify contract sections against standard ASME piping, HAZOP security, and OSHA frameworks.</p>
        </div>

        {documents.length > 0 && (
          <div className="flex items-center gap-2 bg-[#161B22] border border-slate-800 px-3.5 py-2 rounded-xl">
            <FileText className="w-4 h-4 text-blue-400" />
            <span className="text-[10px] text-slate-500 font-black uppercase font-mono">DOCUMENT:</span>
            <select
              value={selectedDocId}
              onChange={(e) => handleDocumentChange(e.target.value)}
              className="bg-transparent text-white text-xs font-semibold focus:outline-none cursor-pointer max-w-[200px]"
            >
              {documents.map((d) => (
                <option key={d.id} value={d.id} className="bg-[#161B22]">{d.title}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-48">
          <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
        </div>
      ) : documents.length === 0 ? (
        <div className="text-center bg-[#161B22] border border-slate-800 rounded-2xl p-12">
          <Award className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <h3 className="text-white font-bold">No documents uploaded yet</h3>
          <p className="text-slate-400 text-sm mt-1">Please ingest contract safety files or layouts to configure audit checking.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Main big compliance percentage visualizer card */}
          <div className="bg-[#161B22] border border-slate-800 rounded-2xl p-6 md:p-8 shadow-lg flex flex-col md:flex-row gap-8 items-center justify-between">
            <div className="space-y-4 max-w-lg">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-wide">
                <ShieldCheck className="w-3.5 h-3.5" /> Google Gemini Audit Check
              </div>
              <h2 className="text-xl font-bold text-white">Vetting Alignment: {activeDoc?.complianceScore}%</h2>
              <p className="text-slate-400 text-xs leading-relaxed">
                This document is verified against ASME industrial standards. Flagged areas highlight missing critical sub-clauses, inadequate safety intervals, or contract notice liabilities.
              </p>
            </div>

            {/* Circular dial meter */}
            <div className="flex-shrink-0 relative w-36 h-36 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-slate-800"
                  strokeWidth="3"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <motion.path
                  initial={{ strokeDasharray: "0, 100" }}
                  animate={{ strokeDasharray: `${activeDoc?.complianceScore || 0}, 100` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className="text-blue-500"
                  strokeWidth="3"
                  strokeDasharray="0, 100"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="absolute text-center">
                <span className="text-2xl font-black text-white">{activeDoc?.complianceScore}%</span>
                <span className="text-[9px] text-slate-500 font-bold block uppercase tracking-wider">VETTED</span>
              </div>
            </div>
          </div>

          {/* List of compliance vetting items */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-400" /> Inspected Clauses & Standards Matrix
            </h3>

            <div className="space-y-4">
              {complianceList.map((item) => (
                <div 
                  key={item.id} 
                  className={`border rounded-2xl p-5 md:p-6 shadow-md transition-all flex flex-col sm:flex-row justify-between items-start gap-4 ${getStatusColor(item.status)}`}
                >
                  <div className="flex gap-4 items-start flex-1">
                    <span className="mt-1 flex-shrink-0">{getStatusIcon(item.status)}</span>
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-white">{item.clauseName}</h4>
                      <p className="text-slate-300 text-xs leading-relaxed">{item.details}</p>
                    </div>
                  </div>

                  {/* Compliance percentage tag */}
                  <div className={`px-3 py-1 rounded-lg text-xs font-bold font-mono tracking-wide ${getPercentageColor(item.percentage)}`}>
                    {item.percentage}% Align
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

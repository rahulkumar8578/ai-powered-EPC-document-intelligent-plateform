import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  FileText, 
  Download, 
  Brain, 
  RefreshCw, 
  Sparkles, 
  AlertCircle, 
  CheckCircle2, 
  HeartPulse,
  Award
} from 'lucide-react';
import { api } from '../lib/api.js';
import { Project } from '../types.js';

interface ExecutiveReportProps {
  currentProject: Project | null;
}

export default function ExecutiveReport({ currentProject }: ExecutiveReportProps) {
  const [report, setReport] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerateReport = async () => {
    if (!currentProject) return;

    setLoading(true);
    setError('');
    setReport('');

    try {
      const data = await api.generateReport(currentProject.id);
      setReport(data.report);
    } catch (err: any) {
      setError(err.message || "Failed to compile the executive report. Ensure the site has ingested documents.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!report || !currentProject) return;

    const element = document.createElement("a");
    const file = new Blob([report], {type: 'text/markdown'});
    element.href = URL.createObjectURL(file);
    element.download = `${currentProject.name.replace(/\s+/g, "_")}_Executive_Report.md`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Basic custom markdown parser for report display
  const renderMarkdown = (text: string) => {
    return text.split('\n').map((line, i) => {
      const trimmed = line.trim();

      if (trimmed.startsWith('# ')) {
        return (
          <h1 key={i} className="text-xl md:text-2xl font-black text-white mt-6 mb-4 border-b border-slate-800 pb-2.5">
            {trimmed.replace(/^#\s+/, "")}
          </h1>
        );
      }

      if (trimmed.startsWith('## ')) {
        return (
          <h2 key={i} className="text-base md:text-lg font-bold text-white mt-5 mb-3 flex items-center gap-1.5 uppercase tracking-wide">
            <Sparkles className="w-4 h-4 text-blue-400" />
            {trimmed.replace(/^##\s+/, "")}
          </h2>
        );
      }

      if (trimmed.startsWith('### ')) {
        return (
          <h3 key={i} className="text-sm font-bold text-white mt-4 mb-2.5 border-l-2 border-blue-500 pl-2">
            {trimmed.replace(/^###\s+/, "")}
          </h3>
        );
      }

      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        return (
          <li key={i} className="ml-4 list-disc text-slate-300 text-xs mb-1.5 leading-relaxed">
            {trimmed.replace(/^[-*]\s+/, "")}
          </li>
        );
      }

      if (trimmed === '---') {
        return <hr key={i} className="border-slate-800/85 my-5" />;
      }

      if (trimmed === '') {
        return <div key={i} className="h-3" />;
      }

      return (
        <p key={i} className="text-slate-300 text-xs leading-relaxed mb-3">
          {trimmed}
        </p>
      );
    });
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8 flex-1 overflow-y-auto" id="executive-report-panel">
      {/* Upper header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Executive Intelligence Compiler</h1>
          <p className="text-slate-400 text-sm mt-1">Compile comprehensive risk, safety, and compliance summaries for physical site operations.</p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-950/40 border border-red-500/30 text-red-400 text-sm rounded-xl flex items-start gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Compiler Trigger Card */}
      {!report && !loading && (
        <div className="bg-[#161B22] border border-slate-800 rounded-2xl p-8 text-center space-y-6 shadow-xl">
          <div className="w-14 h-14 rounded-2xl bg-blue-600/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mx-auto shadow-inner">
            <FileText className="w-7 h-7" />
          </div>

          <div className="space-y-2 max-w-md mx-auto">
            <h3 className="text-white font-bold text-base">Generate Project Vetting Summary</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Synthesize and merge all active contract threats, ASME pipeline deviations, force majeure notice liabilities, and safety indicators into an audit-ready executive document.
            </p>
          </div>

          <button
            onClick={handleGenerateReport}
            className="bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl px-6 py-3 text-sm transition-all shadow-lg shadow-blue-900/30 inline-flex items-center gap-2 cursor-pointer"
          >
            <Brain className="w-4 h-4" />
            <span>Compile Briefing Report</span>
          </button>
        </div>
      )}

      {/* Loading state visualizer */}
      {loading && (
        <div className="bg-[#161B22] border border-slate-800 rounded-2xl p-12 text-center space-y-4 shadow-xl min-h-[300px] flex flex-col justify-center items-center">
          <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
          <p className="text-sm text-slate-400">Google Gemini synthesizing active liabilities & compliance checklists...</p>
        </div>
      )}

      {/* Render Compiled Markdown Report */}
      {report && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Download toolbar */}
          <div className="flex justify-between items-center bg-[#0F1219] border border-slate-800 rounded-xl px-5 py-3">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest font-mono">STATUS: REPORT COMPILED</span>
            
            <button
              onClick={handleDownload}
              className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-4 py-2 rounded-lg flex items-center gap-2 cursor-pointer shadow"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Markdown</span>
            </button>
          </div>

          {/* Paper View box */}
          <div className="bg-[#161B22] border border-slate-800 rounded-2xl p-8 md:p-10 shadow-2xl relative">
            <div className="absolute top-8 right-8 inline-flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/25 px-3 py-1 rounded-full text-emerald-400 text-[10px] font-black uppercase tracking-wider">
              <HeartPulse className="w-3 h-3 animate-pulse" /> Verified Brief
            </div>

            <div className="prose prose-invert max-w-none space-y-4 select-text">
              {renderMarkdown(report)}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}

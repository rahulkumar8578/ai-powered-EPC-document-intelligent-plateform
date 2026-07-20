import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  UploadCloud, 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  Search, 
  ShieldAlert, 
  Zap,
  Info,
  Brain,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { api } from '../lib/api.js';
import { Project } from '../types.js';

interface UploadCenterProps {
  currentProject: Project | null;
  onUploadSuccess: () => void;
}

export default function UploadCenter({ currentProject, onUploadSuccess }: UploadCenterProps) {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  
  const [uploading, setUploading] = useState(false);
  const [scanStep, setScanStep] = useState(0); // 0: Idle, 1: Reading, 2: AI Scanning, 3: Success
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scanLogs = [
    "Reading raw file block structures...",
    "Extracting metadata stream and content bytes...",
    "Executing optical OCR character models...",
    "Matching clauses against ASME/HAZOP/ISO standards...",
    "Detecting contract liability, financial, and delay risks...",
    "Compiling intelligence indicators and scores..."
  ];

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      handleFileSelected(droppedFile);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelected(e.target.files[0]);
    }
  };

  const handleFileSelected = (selectedFile: File) => {
    const validTypes = ['.pdf', '.docx', '.txt'];
    const ext = selectedFile.name.substring(selectedFile.name.lastIndexOf('.')).toLowerCase();
    
    if (!validTypes.includes(ext)) {
      setError("Unsupported file format. Please upload PDF, DOCX, or TXT documents.");
      return;
    }

    setError('');
    setFile(selectedFile);
    setTitle(selectedFile.name.replace(/\.[^/.]+$/, "")); // Strip extension for title
  };

  const triggerUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !currentProject) return;

    setUploading(true);
    setScanStep(1);
    setProgress(15);
    setError('');

    // Simulate stepping through scan stages visually
    const interval = setInterval(() => {
      setProgress(p => {
        if (p < 90) {
          const next = p + Math.round(Math.random() * 12);
          // Sync scan steps
          if (next > 30 && next <= 60) setScanStep(2);
          if (next > 60 && next <= 85) setScanStep(3);
          if (next > 85) setScanStep(4);
          return next;
        }
        return p;
      });
    }, 900);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('title', title);
      formData.append('description', description);
      formData.append('projectId', currentProject.id);

      await api.uploadDocument(formData);
      
      clearInterval(interval);
      setProgress(100);
      setScanStep(5); // Success

      setTimeout(() => {
        // Clear state
        setFile(null);
        setTitle('');
        setDescription('');
        setUploading(false);
        setScanStep(0);
        setProgress(0);
        onUploadSuccess();
      }, 1500);

    } catch (err: any) {
      clearInterval(interval);
      setError(err.message || "Ingestion workflow crashed during text parsing.");
      setUploading(false);
      setScanStep(0);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8 flex-1 overflow-y-auto" id="upload-center-view">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Document Ingestion Center</h1>
        <p className="text-slate-400 text-sm mt-1">
          Ingest new project contracts, tender documents, or safety procedures to trigger automatic AI audits.
        </p>
      </div>

      {error && (
        <div className="p-4 bg-red-950/40 border border-red-500/30 text-red-400 text-sm rounded-xl flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {uploading ? (
        /* Highly Interactive Scanner Visualizer Screen */
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-[#161B22] border border-slate-800 rounded-2xl p-8 text-center relative overflow-hidden shadow-2xl min-h-[400px] flex flex-col justify-center items-center"
        >
          {/* Neon Scanner overlay effect */}
          <div className="absolute inset-x-0 top-0 h-0.5 bg-blue-500 scanning-line shadow-[0_0_15px_#3b82f6] pointer-events-none" />

          <div className="max-w-md w-full space-y-6 z-10">
            <div className="relative inline-flex items-center justify-center">
              {/* Outer pulsing ring */}
              <div className="absolute inset-0 w-16 h-16 rounded-full bg-blue-500/20 animate-ping" />
              <div className="w-16 h-16 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-400 flex items-center justify-center">
                {scanStep < 4 ? <RefreshCw className="w-8 h-8 animate-spin" /> : <Brain className="w-8 h-8 text-emerald-400" />}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-bold text-white">
                {scanStep < 5 ? "Running Intelligent Document Extraction" : "Vetting Matrix Completed!"}
              </h3>
              <p className="text-xs text-slate-500 mt-1 uppercase tracking-widest font-bold font-mono">
                {file?.name} ({Math.round((file?.size || 0) / 1024)} KB)
              </p>
            </div>

            {/* Glowing Progress bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-slate-400 font-mono">
                <span>Ingestion Progress</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 bg-[#0F1219] rounded-full overflow-hidden border border-slate-800">
                <motion.div 
                   className="h-full bg-gradient-to-r from-blue-500 to-indigo-500"
                   animate={{ width: `${progress}%` }}
                   transition={{ duration: 0.3 }}
                />
              </div>
            </div>

            {/* Live activity log ticker */}
            <div className="p-4 bg-[#0B0E14] rounded-xl border border-slate-800/80 text-left min-h-[60px]">
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block mb-1">OCR Scan Event Logs</span>
              <AnimatePresence mode="wait">
                <motion.p 
                  key={scanStep}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="text-xs text-blue-400 font-mono flex items-center gap-2"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                  {scanLogs[scanStep]}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      ) : (
        /* Normal form & file-selector drop zone */
        <form onSubmit={triggerUpload} className="space-y-6">
          {/* File selector drag area */}
          <div 
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${
              dragActive 
                ? 'border-blue-500 bg-blue-500/5' 
                : file 
                  ? 'border-emerald-500/50 bg-emerald-500/5' 
                  : 'border-slate-800 hover:border-slate-700 bg-[#161B22]'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".pdf,.docx,.txt"
              className="hidden"
            />

            <div className="flex flex-col items-center gap-4">
              <div className={`p-4 rounded-xl border ${
                file 
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                  : 'bg-slate-800/50 border-slate-700/80 text-slate-400'
              }`}>
                {file ? <CheckCircle2 className="w-8 h-8 animate-bounce" /> : <UploadCloud className="w-8 h-8" />}
              </div>

              {file ? (
                <div>
                  <h4 className="text-sm font-semibold text-white">{file.name}</h4>
                  <p className="text-xs text-slate-400 mt-1">File staged successfully. Ready to trigger AI ingestion pipeline.</p>
                </div>
              ) : (
                <div>
                  <h4 className="text-sm font-semibold text-white">Drag & drop or click to ingest documents</h4>
                  <p className="text-xs text-slate-400 mt-1">Supports PDF, DOCX, and TXT (Max size 25MB)</p>
                </div>
              )}
            </div>
          </div>

          {/* Additional text fields */}
          <div className="bg-[#161B22] border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-2">Metadata Configuration</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300 block uppercase">Document Title</label>
                <input
                  type="text"
                  required
                  disabled={!file}
                  placeholder="Enter custom title or leave default..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-[#0F1219] border border-slate-800 rounded-xl p-3 text-white text-sm placeholder-slate-500 disabled:opacity-40"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300 block uppercase">Project Target Location</label>
                <div className="w-full bg-[#0F1219] border border-slate-800 rounded-xl p-3 text-white text-sm">
                  {currentProject ? currentProject.name : "No active project site loaded"}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 block uppercase">Scope / Description / Vetting Focus</label>
              <textarea
                rows={3}
                disabled={!file}
                placeholder="Optional. Provide operational constraints or highlight elements of critical audit focus..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-[#0F1219] border border-slate-800 rounded-xl p-3 text-white text-sm placeholder-slate-500 disabled:opacity-40"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={!file || !currentProject}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl py-3 text-sm transition-all shadow-lg shadow-blue-900/30 flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-blue-200" />
            <span>Execute AI Ingestion & Analysis Vetting</span>
          </button>
        </form>
      )}

      {/* Info helper block */}
      <div className="p-4 bg-blue-950/20 border border-blue-900/45 text-blue-300 text-xs rounded-xl flex items-start gap-3">
        <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
        <p>
          <strong>Enterprise Auto-Auditing</strong>: Uploaded files are run through advanced optical character models (OCR). Google Gemini extracts and logs structural contract liabilities, risk mitigations, compliance alignments (ASME B31.12), and safety certifications. All data is saved securely to the project vault.
        </p>
      </div>
    </div>
  );
}

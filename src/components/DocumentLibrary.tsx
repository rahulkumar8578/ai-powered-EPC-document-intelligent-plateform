import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  FileText, 
  Trash2, 
  Download, 
  Eye, 
  Filter, 
  Sparkles, 
  ArrowUpDown, 
  AlertTriangle, 
  CheckCircle2, 
  X,
  Brain,
  MessageSquare,
  Percent,
  Calendar,
  Layers,
  ArrowRight,
  RefreshCw
} from 'lucide-react';
import { api } from '../lib/api.js';
import { Document, Project } from '../types.js';

interface DocumentLibraryProps {
  currentProject: Project | null;
  onNavigateToChat: (docId: string) => void;
}

export default function DocumentLibrary({ currentProject, onNavigateToChat }: DocumentLibraryProps) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [semanticMode, setSemanticMode] = useState(false);
  const [semanticSearching, setSemanticSearching] = useState(false);

  // Filters
  const [filterType, setFilterType] = useState('ALL');
  const [sortBy, setSortBy] = useState<'date' | 'risk' | 'compliance'>('date');

  // Preview overlay state
  const [previewDoc, setPreviewDoc] = useState<any>(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const data = await api.getDocuments(currentProject?.id);
      setDocuments(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, [currentProject]);

  const handleSemanticSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery) {
      fetchDocuments();
      return;
    }

    setSemanticSearching(true);
    try {
      const results = await api.searchSemantic({
        query: searchQuery,
        projectId: currentProject?.id
      });
      setDocuments(results);
    } catch (err) {
      console.error(err);
    } finally {
      setSemanticSearching(false);
    }
  };

  const handleResetSearch = () => {
    setSearchQuery('');
    setSemanticMode(false);
    fetchDocuments();
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to permanently delete this document and its AI analysis records?")) return;

    try {
      await api.deleteDocument(id);
      setDocuments(documents.filter(d => d.id !== id));
      if (previewDoc?.id === id) setPreviewDoc(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handlePreview = async (id: string) => {
    setPreviewLoading(true);
    try {
      const data = await api.getDocumentById(id);
      setPreviewDoc(data);
    } catch (err) {
      console.error(err);
    } finally {
      setPreviewLoading(false);
    }
  };

  // Filter and sorting operations
  const filteredDocs = documents
    .filter(d => {
      if (semanticMode) return true; // Already filtered by server response
      const matchQuery = d.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          d.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchType = filterType === 'ALL' || d.fileType === filterType;
      return matchQuery && matchType;
    })
    .sort((a, b) => {
      if (semanticMode) return 0; // Maintain relevance order from server
      if (sortBy === 'risk') return b.riskScore - a.riskScore;
      if (sortBy === 'compliance') return b.complianceScore - a.complianceScore;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  const getHealthColor = (health: string) => {
    if (health === 'Good') return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
    if (health === 'Fair') return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
    return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
  };

  const handleDownloadOfflineText = (doc: any) => {
    const element = document.createElement("a");
    const file = new Blob([doc.textContent], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = doc.title.replace(/\.[^/.]+$/, "") + "-extracted-text.txt";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 flex-1 overflow-y-auto relative" id="library-view">
      {/* Upper header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Project Document Vault</h1>
          <p className="text-slate-400 text-sm mt-1">
            Search, sort, and preview ingested documents with embedded risk vectors and compliance percentages.
          </p>
        </div>
      </div>

      {/* Control console with search/sort filters */}
      <div className="bg-[#161B22] border border-slate-800 rounded-2xl p-6 space-y-4 shadow-lg">
        <form onSubmit={semanticMode ? handleSemanticSearch : (e) => e.preventDefault()} className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder={semanticMode ? "Ask natural-language semantic query, e.g. 'Force majeure notice'..." : "Search title or keywords..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#0F1219] border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex gap-3">
            {/* Search toggler */}
            <button
              type="button"
              onClick={() => {
                setSemanticMode(!semanticMode);
                setSearchQuery('');
                fetchDocuments();
              }}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer border ${
                semanticMode 
                  ? 'bg-blue-600 border-blue-500 text-white shadow-lg' 
                  : 'bg-[#0F1219] border-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>{semanticMode ? "AI Semantic Active" : "Keyword Search"}</span>
            </button>

            {semanticMode && (
              <button
                type="submit"
                disabled={semanticSearching}
                className="bg-blue-500 hover:bg-blue-400 text-white px-5 rounded-xl text-sm font-medium transition-all"
              >
                {semanticSearching ? "Vetting..." : "Vector Query"}
              </button>
            )}

            {(searchQuery || semanticMode) && (
              <button
                type="button"
                onClick={handleResetSearch}
                className="px-4 py-2.5 bg-slate-800 text-slate-400 hover:text-white rounded-xl text-sm"
              >
                Clear
              </button>
            )}
          </div>
        </form>

        {/* Filters and Sorting bar */}
        {!semanticMode && (
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-800">
            <div className="flex items-center gap-4 text-xs font-semibold text-slate-400">
              <span className="flex items-center gap-1.5"><Filter className="w-3.5 h-3.5" /> Filter by:</span>
              <div className="flex gap-2">
                {['ALL', 'PDF', 'DOCX', 'TXT'].map(type => (
                  <button
                    key={type}
                    onClick={() => setFilterType(type)}
                    className={`px-2.5 py-1 rounded-md transition-all ${
                      filterType === type 
                        ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20' 
                        : 'hover:text-slate-200'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs font-semibold text-slate-400">
              <span className="flex items-center gap-1.5"><ArrowUpDown className="w-3.5 h-3.5" /> Sort by:</span>
              <div className="flex gap-2">
                <button
                  onClick={() => setSortBy('date')}
                  className={`px-2.5 py-1 rounded-md ${sortBy === 'date' ? 'bg-[#0F1219] text-white' : 'hover:text-slate-200'}`}
                >
                  Newest Ingested
                </button>
                <button
                  onClick={() => setSortBy('risk')}
                  className={`px-2.5 py-1 rounded-md ${sortBy === 'risk' ? 'bg-[#0F1219] text-white' : 'hover:text-slate-200'}`}
                >
                  Highest Risk
                </button>
                <button
                  onClick={() => setSortBy('compliance')}
                  className={`px-2.5 py-1 rounded-md ${sortBy === 'compliance' ? 'bg-[#0F1219] text-white' : 'hover:text-slate-200'}`}
                >
                  Highest Compliance
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Grid of processed Document Cards */}
      {loading ? (
        <div className="flex justify-center items-center h-48">
          <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
        </div>
      ) : filteredDocs.length === 0 ? (
        <div className="text-center bg-[#161B22] border border-slate-800 rounded-2xl p-12">
          <FileText className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <h3 className="text-white font-bold">No documents indexed in this vault</h3>
          <p className="text-slate-400 text-sm mt-1">Try changing filters or ingest new files inside the Ingestion Center.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDocs.map((doc) => (
            <motion.div
              key={doc.id}
              layoutId={`card-${doc.id}`}
              onClick={() => handlePreview(doc.id)}
              className="bg-[#161B22] border border-slate-800 hover:border-blue-500/40 rounded-2xl p-5 shadow-lg transition-all cursor-pointer flex flex-col justify-between group relative overflow-hidden"
            >
              {/* Relevance indicator for Semantic vector results */}
              {semanticMode && (doc as any).relevanceScore !== undefined && (
                <div className="absolute top-0 right-0 bg-blue-600 text-white text-[10px] font-black px-3 py-1 rounded-bl-xl font-mono shadow">
                  Relevance: {(doc as any).relevanceScore}%
                </div>
              )}

              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <div className="p-3 bg-blue-900/10 text-blue-400 border border-blue-500/15 rounded-xl">
                    <FileText className="w-5 h-5" />
                  </div>
                  
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDownloadOfflineText(doc); }}
                      className="p-1.5 text-slate-500 hover:text-white rounded hover:bg-slate-800 transition-all"
                      title="Download text file"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => handleDelete(doc.id, e)}
                      className="p-1.5 text-slate-500 hover:text-red-400 rounded hover:bg-red-950/20 transition-all"
                      title="Delete document"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <h3 className="font-bold text-white group-hover:text-blue-400 transition-all line-clamp-1">{doc.title}</h3>
                  <p className="text-slate-400 text-xs mt-1.5 line-clamp-2 h-8">{doc.description}</p>
                </div>

                <div className="flex justify-between text-[11px] text-slate-500 font-mono">
                  <span>{doc.fileType} • {doc.fileSize} KB</span>
                  <span>{new Date(doc.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Multi-layered metrics display */}
              <div className="pt-4 border-t border-slate-800 mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="bg-[#0F1219] rounded-xl p-2.5">
                  <span className="text-[9px] text-slate-500 uppercase font-black block">Risk %</span>
                  <span className="font-bold text-slate-200 mt-1 block">{doc.riskScore}</span>
                </div>
                <div className="bg-[#0F1219] rounded-xl p-2.5">
                  <span className="text-[9px] text-slate-500 uppercase font-black block">Comp %</span>
                  <span className="font-bold text-emerald-400 mt-1 block">{doc.complianceScore}%</span>
                </div>
                <div className={`rounded-xl p-2.5 border ${getHealthColor(doc.projectHealth)}`}>
                  <span className="text-[9px] text-slate-500 uppercase font-black block">Health</span>
                  <span className="font-extrabold mt-1 block">{doc.projectHealth}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Slide-out Preview Drawer */}
      <AnimatePresence>
        {previewDoc && (
          <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex justify-end">
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="w-full max-w-3xl bg-[#0B0E14] border-l border-slate-800 h-full flex flex-col justify-between shadow-2xl overflow-y-auto"
            >
              {/* Header and action */}
              <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-[#0F1219]">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-blue-900/20 text-blue-400 border border-blue-500/10 rounded-xl">
                    <Brain className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white line-clamp-1">{previewDoc.title}</h2>
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">EPC COGNITIVE DOSSIER</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => { onNavigateToChat(previewDoc.id); setPreviewDoc(null); }}
                    className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Ask AI</span>
                  </button>
                  <button
                    onClick={() => setPreviewDoc(null)}
                    className="p-1.5 bg-slate-800 hover:bg-slate-750 text-slate-400 rounded-lg hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Tabs Content */}
              <div className="p-6 flex-1 space-y-6">
                {/* Visual score headers */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-[#161B22] border border-slate-800 rounded-xl p-4 flex items-center gap-3">
                    <span className="p-2.5 bg-red-950/40 text-red-400 rounded-xl"><AlertTriangle className="w-5 h-5" /></span>
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Risk Threat Level</span>
                      <span className="text-lg font-black text-white">{previewDoc.riskScore} / 100</span>
                    </div>
                  </div>
                  <div className="bg-[#161B22] border border-slate-800 rounded-xl p-4 flex items-center gap-3">
                    <span className="p-2.5 bg-emerald-950/40 text-emerald-400 rounded-xl"><Percent className="w-5 h-5" /></span>
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Compliance Standard</span>
                      <span className="text-lg font-black text-emerald-400">{previewDoc.complianceScore}%</span>
                    </div>
                  </div>
                  <div className="bg-[#161B22] border border-slate-800 rounded-xl p-4 flex items-center gap-3">
                    <span className="p-2.5 bg-blue-950/40 text-blue-400 rounded-xl"><Layers className="w-5 h-5" /></span>
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Document Scope</span>
                      <span className="text-xs text-slate-300 font-bold block">{previewDoc.fileType} • {previewDoc.fileSize} KB</span>
                    </div>
                  </div>
                </div>

                {/* Extracted Risks Checklist */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400" /> Key Flagged Liabilities ({previewDoc.risks?.length || 0})
                  </h3>
                  {previewDoc.risks && previewDoc.risks.length > 0 ? (
                    <div className="space-y-3">
                      {previewDoc.risks.map((risk: any) => (
                        <div key={risk.id} className="p-4 bg-[#0F1219]/40 border border-slate-800 rounded-xl space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-950/40 text-amber-400 border border-amber-950/30 uppercase">
                              {risk.category}
                            </span>
                            <span className="text-xs font-bold text-red-400 font-mono uppercase">{risk.level} Severity</span>
                          </div>
                          <p className="text-slate-300 text-xs">{risk.description}</p>
                          <div className="p-2.5 bg-blue-950/10 border border-blue-900/10 rounded-lg text-xs text-blue-300">
                            <strong>Recommendation:</strong> {risk.recommendation}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 italic">No critical risk vectors identified by Gemini.</p>
                  )}
                </div>

                {/* Extracted Compliance Checklist */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Standards Alignment Checklist
                  </h3>
                  {previewDoc.compliance && previewDoc.compliance.length > 0 ? (
                    <div className="space-y-2.5">
                      {previewDoc.compliance.map((item: any) => (
                        <div key={item.id} className="flex items-start gap-3.5 p-3.5 bg-[#0F1219]/40 border border-slate-800 rounded-xl">
                          <span className={`p-1.5 rounded-lg flex-shrink-0 mt-0.5 ${
                            item.status === 'Compliant' ? 'bg-emerald-950/30 text-emerald-400' : 'bg-red-950/30 text-red-400'
                          }`}>
                            <CheckCircle2 className="w-4 h-4" />
                          </span>
                          <div>
                            <h4 className="text-xs font-bold text-slate-200">{item.clauseName}</h4>
                            <p className="text-slate-400 text-xs mt-1">{item.details}</p>
                            <span className="text-[10px] text-slate-500 font-mono mt-1 block uppercase">Alignment percentage: {item.percentage}%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 italic">No structural compliance alignments logged.</p>
                  )}
                </div>

                {/* Raw text preview section */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">Raw Extracted Plain-Text Block</h3>
                  <div className="max-h-60 bg-black/35 rounded-xl border border-slate-800 p-4 font-mono text-[11px] text-slate-400 overflow-y-auto whitespace-pre-wrap leading-relaxed select-text">
                    {previewDoc.textContent || "Empty content blocks."}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bot, 
  Send, 
  Sparkles, 
  FileText, 
  Clock, 
  RefreshCw, 
  ChevronRight, 
  User, 
  BrainCircuit,
  MessageSquare,
  HelpCircle,
  Lightbulb
} from 'lucide-react';
import { api } from '../lib/api.js';
import { Document, ChatHistoryMessage, Project } from '../types.js';

interface AIIntelligenceHubProps {
  currentProject: Project | null;
  initialSelectedDocId: string | null;
}

export default function AIIntelligenceHub({ currentProject, initialSelectedDocId }: AIIntelligenceHubProps) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string>('');
  
  const [messages, setMessages] = useState<ChatHistoryMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const samplePrompts = [
    "What are the critical Force Majeure notice windows?",
    "Check safety requirements under Zone 1 compressor conditions.",
    "Summarize liquidated damages, penalties, and liability limits."
  ];

  const fetchDocs = async () => {
    try {
      const data = await api.getDocuments(currentProject?.id);
      setDocuments(data);
      if (data.length > 0) {
        // Set selected doc
        if (initialSelectedDocId && data.some((d: any) => d.id === initialSelectedDocId)) {
          setSelectedDocId(initialSelectedDocId);
        } else {
          setSelectedDocId(data[0].id);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, [currentProject]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text || !selectedDocId || loading) return;

    setError('');
    const userMsg: ChatHistoryMessage = { role: 'user', message: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      // Map frontend types for server history schema
      const historyPayload = messages.map(m => ({
        role: m.role,
        message: m.message
      }));

      const res = await api.chatWithAI({
        documentId: selectedDocId,
        question: text,
        history: historyPayload
      });

      const modelMsg: ChatHistoryMessage = { role: 'model', message: res.answer };
      setMessages(prev => [...prev, modelMsg]);
    } catch (err: any) {
      setError(err.message || "Failed to contact Gemini neural network.");
    } finally {
      setLoading(false);
    }
  };

  // Custom visual markdown renderer for neat bold lists and tables
  const renderMarkdown = (text: string) => {
    const lines = text.split('\n');
    return lines.map((line, i) => {
      let content = line;

      // Unordered List matching
      if (content.trim().startsWith('- ') || content.trim().startsWith('* ')) {
        const listText = content.replace(/^[-*]\s+/, "");
        return (
          <li key={i} className="ml-4 list-disc text-slate-300 text-xs mb-1.5 leading-relaxed">
            {renderInlineMarkdown(listText)}
          </li>
        );
      }

      // Ordered List matching
      if (/^\d+\.\s+/.test(content.trim())) {
        const listText = content.replace(/^\d+\.\s+/, "");
        return (
          <li key={i} className="ml-4 list-decimal text-slate-300 text-xs mb-1.5 leading-relaxed">
            {renderInlineMarkdown(listText)}
          </li>
        );
      }

      // Title matching (### Header)
      if (content.trim().startsWith('### ')) {
        return (
          <h4 key={i} className="text-sm font-bold text-white mt-4 mb-2 flex items-center gap-1.5 border-b border-slate-800 pb-1.5 uppercase tracking-wide">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            {content.replace(/^###\s+/, "")}
          </h4>
        );
      }

      if (content.trim().startsWith('## ')) {
        return (
          <h3 key={i} className="text-base font-black text-white mt-5 mb-2.5 uppercase tracking-wide border-l-2 border-blue-500 pl-2">
            {content.replace(/^##\s+/, "")}
          </h3>
        );
      }

      if (content.trim().startsWith('# ')) {
        return (
          <h2 key={i} className="text-lg font-black text-white mt-6 mb-3">
            {content.replace(/^#\s+/, "")}
          </h2>
        );
      }

      // Regular paragraph line
      if (content.trim() === '') {
        return <div key={i} className="h-2.5" />;
      }

      return (
        <p key={i} className="text-slate-300 text-xs leading-relaxed mb-2">
          {renderInlineMarkdown(content)}
        </p>
      );
    });
  };

  const renderInlineMarkdown = (text: string) => {
    // Basic bold **text** matching
    const parts = text.split(/\*\*([^*]+)\*\*/g);
    if (parts.length > 1) {
      return parts.map((part, index) => {
        if (index % 2 === 1) {
          return <strong key={index} className="text-blue-400 font-bold">{part}</strong>;
        }
        // Check for basic inline italic `_text_` inside plain
        return renderCodeSpan(part);
      });
    }
    return renderCodeSpan(text);
  };

  const renderCodeSpan = (text: string) => {
    const parts = text.split(/`([^`]+)`/g);
    if (parts.length > 1) {
      return parts.map((part, index) => {
        if (index % 2 === 1) {
          return <code key={index} className="bg-[#0B0E14] px-1.5 py-0.5 border border-slate-800 text-amber-300 rounded font-mono text-[10px]">{part}</code>;
        }
        return part;
      });
    }
    return text;
  };

  return (
    <div className="flex-1 flex flex-col h-screen" id="ai-hub-panel">
      {/* Upper header controls */}
      <div className="p-6 border-b border-slate-800 bg-[#0F1219] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <Bot className="w-5 h-5 text-blue-400" /> Cognitive Intel Console
          </h1>
          <p className="text-xs text-slate-400 mt-1">Ask questions, verify clauses, or inspect liability parameters using Google Gemini.</p>
        </div>

        {/* Selected Document binding dropdown */}
        <div className="flex items-center gap-2 bg-[#161B22] border border-slate-800 px-3.5 py-2 rounded-xl">
          <FileText className="w-4 h-4 text-blue-400" />
          <span className="text-[10px] text-slate-500 font-black uppercase font-mono">CONTEXT:</span>
          <select
            value={selectedDocId}
            onChange={(e) => {
              setSelectedDocId(e.target.value);
              setMessages([]); // Flush chats on document swap
            }}
            className="bg-transparent text-white text-xs font-semibold focus:outline-none cursor-pointer max-w-[200px]"
          >
            {documents.map((d) => (
              <option key={d.id} value={d.id} className="bg-[#161B22]">{d.title}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main chat log viewport */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6" id="chat-messages-container">
        {messages.length === 0 ? (
          /* Staging prompt tips */
          <div className="max-w-xl mx-auto text-center py-16 space-y-6">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-blue-600/10 border border-blue-500/20 text-blue-400">
              <BrainCircuit className="w-6 h-6" />
            </div>
            
            <div>
              <h3 className="font-bold text-white text-sm">Ask anything about this document</h3>
              <p className="text-xs text-slate-500 mt-1">Gemini will audit the textual content and cross-reference EPC industry guidelines.</p>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {samplePrompts.map((p, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(p)}
                  className="p-3 bg-[#161B22]/80 hover:bg-slate-800/30 border border-slate-800/80 hover:border-slate-700/80 text-slate-300 hover:text-white rounded-xl text-xs text-left font-semibold transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                  <span>{p}</span>
                  <ChevronRight className="w-3 h-3 text-slate-500 ml-auto" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto space-y-4">
            {messages.map((m, i) => {
              const isUser = m.role === 'user';
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-4 p-4 rounded-2xl border ${
                    isUser 
                      ? 'bg-blue-600/5 border-blue-500/10' 
                      : 'bg-[#161B22]/90 border-slate-800/80'
                  }`}
                >
                  {/* Speaker Avatar */}
                  <div className={`w-8 h-8 rounded-xl flex-shrink-0 flex items-center justify-center border ${
                    isUser 
                      ? 'bg-blue-900/20 text-blue-400 border-blue-500/20' 
                      : 'bg-emerald-950/20 text-emerald-400 border-emerald-500/20'
                  }`}>
                    {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>

                  {/* Speaker bubble */}
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-1">
                      {isUser ? "Lead Engineer" : "EPC CoPilot AI"}
                    </span>
                    <div className="space-y-2">
                      {isUser ? (
                        <p className="text-white text-xs leading-relaxed">{m.message}</p>
                      ) : (
                        renderMarkdown(m.message)
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}

            {loading && (
              /* Pulse typing state indicator */
              <div className="flex gap-4 p-4 bg-[#161B22]/90 border border-slate-800 rounded-2xl animate-pulse">
                <div className="w-8 h-8 rounded-xl bg-slate-800 flex items-center justify-center text-slate-500 border border-slate-700">
                  <Bot className="w-4 h-4 animate-bounce" />
                </div>
                <div className="flex-1 space-y-2.5 py-1">
                  <div className="h-2.5 bg-slate-800 rounded-full w-24" />
                  <div className="space-y-1.5">
                    <div className="h-2.5 bg-slate-800 rounded-full w-full" />
                    <div className="h-2.5 bg-slate-800 rounded-full w-5/6" />
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="p-3 bg-red-950/30 border border-red-500/20 text-red-400 text-xs rounded-xl">
                {error}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Persistent Chat Input panel */}
      <div className="p-6 border-t border-slate-800 bg-[#0F1219]">
        <div className="max-w-4xl mx-auto flex gap-3">
          <input
            type="text"
            placeholder={selectedDocId ? "Ask a specific clause question, or double check project safety standards..." : "Ingest documents first to enable chat"}
            disabled={!selectedDocId || loading}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSend(); }}
            className="flex-1 bg-[#0B0E14] border border-slate-800 rounded-xl px-4 py-3 text-white text-xs focus:outline-none focus:border-blue-500 disabled:opacity-50"
          />
          <button
            onClick={() => handleSend()}
            disabled={!selectedDocId || !input || loading}
            className="bg-blue-600 hover:bg-blue-500 text-white p-3 rounded-xl transition-all shadow-lg shadow-blue-900/30 disabled:opacity-45 cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

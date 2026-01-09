import React, { useState, useRef, useEffect } from 'react';
import { 
  Search, Sparkles, BookOpen, CheckCircle, AlertCircle, 
  Settings, Loader2, Copy, Trash2, Globe, Lock, Highlighter
} from 'lucide-react';

export default function ResearchStudio() {
  // Auth & Connection
  const [backendUrl, setBackendUrl] = useState('');
  const [sessionCookie, setSessionCookie] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(true);

  // Content States
  const [inputText, setInputText] = useState('');
  const [results, setResults] = useState({
    summary: '',
    stylized: '',
    links: [],
    corrections: []
  });

  // UI States
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('summarize'); // summarize, research, style
  const [error, setError] = useState(null);
  
  // Parametric Settings
  const [summaryConfig, setSummaryConfig] = useState({
    method: 'extractive',
    limit_sentences: 3,
    min_length: 30,
    max_length: 150
  });

  // --- API CALLS ---

  const handleAction = async (endpoint, payload) => {
    setLoading(true);
    setError(null);
    try {
      const cleanUrl = backendUrl.replace(/\/+$/, '');
      const response = await fetch(`${cleanUrl}/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: inputText, ...payload }),
      });
      const data = await response.json();
      if (data.error) throw new Error(data.error);
      
      // Update specific result based on action
      if (endpoint === 'summarize_parametric') setResults(prev => ({ ...prev, summary: data.summary }));
      if (endpoint === 'style') setResults(prev => ({ ...prev, stylized: data.stylized_text }));
      if (endpoint === 'research') setResults(prev => ({ ...prev, links: data.related_links }));
      if (endpoint === 'proofread') setResults(prev => ({ ...prev, corrections: data.corrections }));
      
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-2">
              <BookOpen className="text-indigo-600" /> Research Studio AI
            </h1>
            <p className="text-slate-500">Advanced NLP-powered research & drafting tool</p>
          </div>
          {!showUrlInput && (
            <button 
              onClick={() => setShowUrlInput(true)}
              className="px-4 py-2 text-sm bg-white border border-slate-200 rounded-lg hover:bg-slate-50 flex items-center gap-2"
            >
              <Settings size={16}/> Backend Settings
            </button>
          )}
        </header>

        {/* Auth Slots */}
        {showUrlInput && (
          <div className="bg-white rounded-2xl shadow-xl p-6 mb-8 border border-indigo-100 animate-in fade-in slide-in-from-top-4">
            <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2"><Lock size={18}/> Connect Colab Backend</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <input 
                type="text" value={backendUrl} onChange={(e) => setBackendUrl(e.target.value)}
                placeholder="Ngrok URL (e.g. https://xxx.ngrok.app)"
                className="w-full px-4 py-3 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <input 
                type="text" value={sessionCookie} onChange={(e) => setSessionCookie(e.target.value)}
                placeholder="Colab Session Cookie"
                className="w-full px-4 py-3 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <button 
              onClick={() => setShowUrlInput(false)}
              disabled={!backendUrl}
              className="mt-4 w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all"
            >
              Authorize & Launch
            </button>
          </div>
        )}

        <div className="grid lg:grid-cols-2 gap-8">
          
          {/* LEFT: INPUT AREA */}
          <div className="flex flex-col gap-4">
            <div className="bg-white rounded-2xl shadow-lg border border-slate-200 flex flex-col h-[600px]">
              <div className="p-4 border-b flex justify-between items-center bg-slate-50 rounded-t-2xl">
                <span className="font-bold text-slate-700 flex items-center gap-2"><Highlighter size={18}/> Draft Editor</span>
                <div className="flex gap-2">
                  <button onClick={() => handleAction('proofread', {})} className="text-xs bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-lg hover:bg-indigo-200 flex items-center gap-1">
                    <Sparkles size={14}/> Proofread (LanguageTool)
                  </button>
                  <button onClick={() => setInputText('')} className="p-1.5 text-slate-400 hover:text-red-500"><Trash2 size={18}/></button>
                </div>
              </div>
              <textarea
                className="flex-1 p-6 outline-none resize-none text-slate-700 leading-relaxed font-serif text-lg"
                placeholder="Paste your research text or draft here..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
              />
              
              {/* Proofreading Tooltips Display */}
              {results.corrections.length > 0 && (
                <div className="p-4 bg-amber-50 border-t border-amber-100 max-h-40 overflow-y-auto">
                   <p className="text-xs font-bold text-amber-800 mb-2 uppercase">Suggestions:</p>
                   {results.corrections.map((m, i) => (
                     <div key={i} className="text-xs text-amber-900 mb-1">
                       ⚠️ <span className="font-semibold">{m.message}</span>: 
                       <span className="ml-1 italic text-indigo-600">{m.suggestions.join(', ')}</span>
                     </div>
                   ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: NLP CONTROLS & RESULTS */}
          <div className="flex flex-col gap-6">
            
            {/* TABS */}
            <div className="flex bg-white p-1 rounded-xl shadow-md border border-slate-200">
              {['summarize', 'research', 'style'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 py-2 rounded-lg text-sm font-bold capitalize transition-all ${activeTab === tab ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-200 min-h-[500px]">
              {/* TAB 1: PARAMETRIC SUMMARIZATION */}
              {activeTab === 'summarize' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <button 
                      onClick={() => setSummaryConfig({...summaryConfig, method: 'extractive'})}
                      className={`p-4 rounded-xl border-2 text-left ${summaryConfig.method === 'extractive' ? 'border-indigo-600 bg-indigo-50' : 'border-slate-100'}`}
                    >
                      <h4 className="font-bold">Extractive</h4>
                      <p className="text-xs text-slate-500">Maintains exact wording (TextRank)</p>
                    </button>
                    <button 
                      onClick={() => setSummaryConfig({...summaryConfig, method: 'abstractive'})}
                      className={`p-4 rounded-xl border-2 text-left ${summaryConfig.method === 'abstractive' ? 'border-indigo-600 bg-indigo-50' : 'border-slate-100'}`}
                    >
                      <h4 className="font-bold">Abstractive</h4>
                      <p className="text-xs text-slate-500">Creative rephrasing (PEGASUS)</p>
                    </button>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-xl space-y-3">
                    <label className="text-xs font-bold text-slate-500 uppercase">Parameters</label>
                    {summaryConfig.method === 'extractive' ? (
                      <div>
                        <input type="range" min="1" max="10" value={summaryConfig.limit_sentences} onChange={(e) => setSummaryConfig({...summaryConfig, limit_sentences: e.target.value})} className="w-full" />
                        <span className="text-sm">Sentence Limit: {summaryConfig.limit_sentences}</span>
                      </div>
                    ) : (
                      <div className="flex gap-4">
                        <div className="flex-1">
                           <span className="text-xs">Min Length</span>
                           <input type="number" value={summaryConfig.min_length} onChange={(e) => setSummaryConfig({...summaryConfig, min_length: e.target.value})} className="w-full border rounded p-1" />
                        </div>
                        <div className="flex-1">
                           <span className="text-xs">Max Length</span>
                           <input type="number" value={summaryConfig.max_length} onChange={(e) => setSummaryConfig({...summaryConfig, max_length: e.target.value})} className="w-full border rounded p-1" />
                        </div>
                      </div>
                    )}
                  </div>

                  <button 
                    onClick={() => handleAction('summarize_parametric', summaryConfig)}
                    disabled={loading || !inputText}
                    className="w-full py-4 bg-slate-800 text-white rounded-xl font-bold flex items-center justify-center gap-2"
                  >
                    {loading ? <Loader2 className="animate-spin" /> : 'Generate Summary'}
                  </button>

                  {results.summary && (
                    <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-100 animate-in fade-in">
                      <p className="text-sm text-slate-700 leading-relaxed">{results.summary}</p>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: RESEARCH ENGINE */}
              {activeTab === 'research' && (
                <div className="space-y-4">
                  <div className="text-center p-8 border-2 border-dashed border-slate-200 rounded-2xl">
                    <Globe className="mx-auto text-slate-300 mb-2" size={32} />
                    <h3 className="font-bold">Compress-to-Search</h3>
                    <p className="text-xs text-slate-500 mb-4">Uses TextRank to summarize then Gemini to extract search keywords</p>
                    <button 
                      onClick={() => handleAction('research', {})}
                      className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-indigo-700"
                    >
                      Find Verified Sources
                    </button>
                  </div>

                  <div className="space-y-3">
                    {results.links.map((link, i) => (
                      <a key={i} href={link.link} target="_blank" rel="noreferrer" className="block p-3 border rounded-xl hover:bg-slate-50 transition-colors">
                        <h5 className="text-sm font-bold text-indigo-600">{link.title}</h5>
                        <p className="text-xs text-slate-500 truncate">{link.snippet}</p>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 3: STYLE TRANSFORMATION */}
              {activeTab === 'style' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-3 gap-2">
                    {['Professional', 'Simplistic', 'Academic'].map(s => (
                      <button 
                        key={s} 
                        onClick={() => handleAction('style', { style: s })}
                        className="py-2 px-1 text-xs font-bold border rounded-lg hover:border-indigo-600 transition-all bg-white shadow-sm"
                      >
                        {s}
                      </button>
                    ))}
                  </div>

                  {results.stylized && (
                    <div className="group relative p-6 bg-slate-900 text-slate-100 rounded-xl animate-in zoom-in-95">
                      <p className="text-sm leading-relaxed">{results.stylized}</p>
                      <button 
                        onClick={() => navigator.clipboard.writeText(results.stylized)}
                        className="absolute top-2 right-2 p-2 bg-white/10 rounded-lg hover:bg-white/20 text-white"
                      >
                        <Copy size={14}/>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 flex items-center gap-2">
                <AlertCircle size={18}/> {error}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
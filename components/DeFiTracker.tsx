import React, { useState, useEffect } from 'react';
import { Activity, Box, Globe, Terminal, Search, ArrowRight, ShieldCheck, FileCode, Loader2, Coins, Landmark, ShieldAlert, Network, History, XCircle, Trash2, Copy, RefreshCw, Zap } from 'lucide-react';
import { askGemini } from '../Plantilla/Parameters';

type EngineType = 'WEB SIGNAL' | 'ON-CHAIN' | 'GOVERNANCE' | 'DEV TRACES';

interface VisualConfig {
  bg: string;
  text: string;
  border?: string;
  label?: string;
}

interface DeepDiveOption {
  id: string;
  label: string;
  icon: React.ReactNode;
  promptContext: string;
}

interface ScanResult {
    engine: string;
    deepDive: string | null;
    timestamp: number;
    htmlResult: string;
}

interface HistoryEntry {
  address: string;
  network: string | null;
  scans: ScanResult[];
}

export const DeFiTracker: React.FC = () => {
  const [address, setAddress] = useState('');
  const [selectedEngine, setSelectedEngine] = useState<EngineType>('WEB SIGNAL');
  const [activeDeepDive, setActiveDeepDive] = useState<string | null>(null);
  
  // Network Detection State
  const [detectedNet, setDetectedNet] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  
  // History State
  const [history, setHistory] = useState<HistoryEntry[]>(() => {
    try {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('app_defi_history_v4');
        return saved ? JSON.parse(saved) : [];
      }
      return [];
    } catch (e) {
      console.error("Error loading history", e);
      return [];
    }
  });

  // Persist history
  useEffect(() => {
    try {
      localStorage.setItem('app_defi_history_v4', JSON.stringify(history));
    } catch (e) {
      console.error("Error saving history", e);
    }
  }, [history]);

  // Detect Network Regex
  const detectNetwork = (addr: string): string | null => {
      const t = addr.trim();
      if (/^0x[a-fA-F0-9]{40}$/.test(t)) return 'EVM';
      if (/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(t)) return 'SOL';
      if (/^T[a-zA-Z0-9]{33}$/.test(t)) return 'TRON';
      if (/^(1|3|bc1)[a-zA-HJ-NP-Z0-9]{25,39}$/.test(t)) return 'BTC';
      if (/^r[0-9a-zA-Z]{24,34}$/.test(t)) return 'XRP';
      if (/^G[0-9A-Z]{55}$/.test(t)) return 'XLM';
      return null;
  };

  useEffect(() => {
    setDetectedNet(detectNetwork(address));
  }, [address]);

  const getNetworkVisuals = (net: string | null) => {
      switch(net) {
          case 'EVM': return { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-100', label: 'Ethereum/L2' };
          case 'SOL': return { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-100', label: 'Solana' };
          case 'BTC': return { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-100', label: 'Bitcoin' };
          case 'TRON': return { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-100', label: 'Tron' };
          case 'XRP': return { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-100', label: 'Ripple' };
          case 'XLM': return { bg: 'bg-slate-50', text: 'text-slate-700', border: 'border-slate-100', label: 'Stellar' };
          default: return { bg: 'bg-gray-50', text: 'text-gray-400', border: 'border-gray-200', label: '...' };
      }
  };

  const getVisualConfig = (key: string): VisualConfig => {
    switch (key) {
      // Engines
      case 'WEB SIGNAL': return { bg: 'bg-indigo-50', text: 'text-indigo-700' };
      case 'ON-CHAIN': return { bg: 'bg-blue-50', text: 'text-blue-700' };
      case 'GOVERNANCE': return { bg: 'bg-purple-50', text: 'text-purple-700' };
      case 'DEV TRACES': return { bg: 'bg-gray-100', text: 'text-gray-700' };
      // Deep Dives
      case 'ASSETS': return { bg: 'bg-emerald-50', text: 'text-emerald-700' };
      case 'POSITIONS': return { bg: 'bg-cyan-50', text: 'text-cyan-700' };
      case 'RISK': return { bg: 'bg-orange-50', text: 'text-orange-700' };
      case 'GRAPH': return { bg: 'bg-pink-50', text: 'text-pink-700' };
      case 'CODE': return { bg: 'bg-slate-50', text: 'text-slate-700' };
      default: return { bg: 'bg-gray-50', text: 'text-gray-500' };
    }
  };
  
  const getIcon = (key: string, size: number = 14) => {
      switch (key) {
          case 'WEB SIGNAL': return <Activity size={size} />;
          case 'ON-CHAIN': return <Box size={size} />;
          case 'GOVERNANCE': return <Globe size={size} />;
          case 'DEV TRACES': return <Terminal size={size} />;
          case 'ASSETS': return <Coins size={size} />;
          case 'POSITIONS': return <Landmark size={size} />;
          case 'RISK': return <ShieldAlert size={size} />;
          case 'GRAPH': return <Network size={size} />;
          case 'CODE': return <FileCode size={size} />;
          default: return <Activity size={size} />;
      }
  };

  const deepDiveOptions: DeepDiveOption[] = [
    { 
      id: 'ASSETS', 
      label: 'Tokens', 
      icon: <Coins size={16} />, 
      promptContext: "DEEP DIVE: SPOT BALANCES. Identify all ERC-20/SPL tokens and Native coins held DIRECTLY in the wallet. Exclude complex DeFi positions. Output a simple table: Token | Balance | Approx Value." 
    },
    { 
      id: 'POSITIONS', 
      label: 'DeFi & Yield', 
      icon: <Landmark size={16} />, 
      promptContext: "DEEP DIVE: DEFI PROTOCOL AUDIT. You must categorize findings into: 1. LIQUIDITY POOLS (Analyze UniV3, Curve, etc.). 2. LENDING MARKETS (Check 'Supplied' vs 'Borrowed' on Aave/Compound). 3. STAKING/YIELD (Lido, Convex, Staked ETH). 4. WALLET ASSETS. Use <H3> headers for each category and HTML TABLES for data." 
    },
    { 
      id: 'RISK', 
      label: 'Riesgo', 
      icon: <ShieldAlert size={16} />, 
      promptContext: "DEEP DIVE: AML & SECURITY. Check for interaction with mixers (Tornado Cash), darknet markets, sanctioned entities, or known exploiters. Analyze the transaction graph for suspicious dusting or phishing patterns. Report status: LOW, MEDIUM, or HIGH RISK." 
    },
    { 
      id: 'GRAPH', 
      label: 'Conexiones', 
      icon: <Network size={16} />, 
      promptContext: "DEEP DIVE: COUNTERPARTIES. Analyze the transaction graph. Who are the top entities interacting with this address? List Exchanges (CEX), Bridges, or other Whales. USE A TABLE FOR INTERACTIONS." 
    },
    { 
      id: 'CODE', 
      label: 'Código', 
      icon: <FileCode size={16} />, 
      promptContext: "DEEP DIVE: TECHNICAL ANALYSIS. If this is a contract, analyze function signatures, proxy patterns, and verified code status. List specific methods if visible. If it is an EOA (User), analyze if it deploys contracts." 
    }
  ];

  const handleEngineSelect = (engine: EngineType) => {
    setSelectedEngine(engine);
  };

  const handleDeepDiveSelect = (optionId: string) => {
    setActiveDeepDive(prev => prev === optionId ? null : optionId);
  };

  // Main Analysis Execution
  const executeAnalysis = async (forceRefresh: boolean = false) => {
    const targetAddress = address.trim();
    if (!targetAddress) return;

    // 1. Check Cache (History) unless forced
    if (!forceRefresh) {
        const entry = history.find(h => h.address === targetAddress);
        if (entry) {
            const cachedScan = entry.scans.find(s => s.engine === selectedEngine && s.deepDive === activeDeepDive);
            if (cachedScan) {
                console.log("Loading from Cache:", cachedScan);
                setResult(cachedScan.htmlResult);
                return;
            }
        }
    }

    setIsLoading(true);
    setResult(null);

    // 2. Build Prompts
    const networkContext = detectedNet ? `DETECTED NETWORK: ${detectedNet}.` : "NETWORK UNKNOWN (Attempt auto-detection).";
    
    const baseInstruction = `You are a DeFi Analyst system. Analyze the following address/entity: ${targetAddress}. 
    ${networkContext}
    Output MUST be in clean, semantic HTML format (div, h3, p, ul, li, table). 
    IMPORTANT: Respond in SPANISH (Español).
    Do NOT use Markdown code blocks (\`\`\`html). 
    Use inline TailwindCSS classes for styling where appropriate (text-sm, font-bold, text-gray-600, etc.).
    If data is not found, state it clearly.`;
    
    let engineInstruction = "";
    switch(selectedEngine) {
        case 'WEB SIGNAL': engineInstruction = "SOURCE METHODOLOGY: Focus search queries on OSINT, social media mentions (Twitter/X, Reddit), news outlets, and public reputation signals."; break;
        case 'ON-CHAIN': engineInstruction = "SOURCE METHODOLOGY: Focus search queries on Block Explorer data (Etherscan, Solscan, Tronscan), Official Tags, Registry Labels, and verified contract code comments."; break;
        case 'GOVERNANCE': engineInstruction = "SOURCE METHODOLOGY: Focus search queries on Subgraph endpoints, Governance Forum discussions, Snapshot voting records, and DAO participation."; break;
        case 'DEV TRACES': engineInstruction = "SOURCE METHODOLOGY: Focus search queries on Node activity logs, Technical Trace Analysis, Developer Docs references, and RPC interactions."; break;
    }

    let deepDiveInstruction = "";
    if (activeDeepDive) {
        const option = deepDiveOptions.find(o => o.id === activeDeepDive);
        if (option) {
            deepDiveInstruction = option.promptContext;
        }
    } else {
        deepDiveInstruction = "GENERAL OVERVIEW: Provide a holistic summary including Identity, recent activity, and major holdings.";
    }

    const fullPrompt = `${baseInstruction} \n\n ${engineInstruction} \n\n ${deepDiveInstruction}`;

    try {
        // 3. Call AI
        const response = await askGemini(fullPrompt);
        const cleanResponse = response.replace(/```html/g, '').replace(/```/g, '');
        
        setResult(cleanResponse);

        // 4. Update History
        const newScan: ScanResult = {
            engine: selectedEngine,
            deepDive: activeDeepDive,
            timestamp: Date.now(),
            htmlResult: cleanResponse
        };

        setHistory(prev => {
            const existingIndex = prev.findIndex(h => h.address === targetAddress);
            let newHistory = [...prev];
            
            if (existingIndex >= 0) {
                // Update existing
                const entry = newHistory[existingIndex];
                const otherScans = entry.scans.filter(s => !(s.engine === selectedEngine && s.deepDive === activeDeepDive));
                const updatedEntry = { ...entry, scans: [newScan, ...otherScans] };
                newHistory.splice(existingIndex, 1);
                newHistory.unshift(updatedEntry);
            } else {
                // Create new
                newHistory.unshift({
                    address: targetAddress,
                    network: detectedNet || detectNetwork(targetAddress),
                    scans: [newScan]
                });
            }
            return newHistory.slice(0, 10); // Keep last 10 addresses
        });

    } catch (error: any) {
        setResult(`<div class="p-4 bg-red-50 text-red-700 rounded-xl font-mono text-xs">Error del Sistema: ${error.message}</div>`);
    } finally {
        setIsLoading(false);
    }
  };

  const loadHistoryItem = (entry: HistoryEntry, scan: ScanResult) => {
      setAddress(entry.address);
      setSelectedEngine(scan.engine as any);
      setActiveDeepDive(scan.deepDive);
      setResult(scan.htmlResult);
      // Trigger detection for UI consistency
      setDetectedNet(detectNetwork(entry.address));
  };

  const removeHistoryEntry = (e: React.MouseEvent, addr: string) => {
      e.stopPropagation();
      setHistory(prev => prev.filter(h => h.address !== addr));
      if (address === addr) {
          setAddress('');
          setResult(null);
          setDetectedNet(null);
      }
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-6xl mx-auto px-4 md:px-0 font-sans">
      
      {/* HISTORY BAR */}
      {history.length > 0 && (
          <div className="w-full overflow-x-auto pb-2 scrollbar-hide">
              <div className="flex gap-3">
                  <div className="flex items-center text-gray-300 px-2">
                    <History size={16} />
                  </div>
                  {history.map((entry) => {
                      const isActive = address === entry.address;
                      const netVis = getNetworkVisuals(entry.network);
                      
                      return (
                          <div 
                            key={entry.address}
                            className={`
                                group flex items-center gap-3 px-3 py-2 rounded-xl border transition-all cursor-pointer min-w-[200px]
                                ${isActive 
                                    ? 'bg-gray-900 border-gray-900 shadow-md ring-2 ring-gray-100' 
                                    : 'bg-white border-gray-200 hover:border-gray-300'
                                }
                            `}
                            onClick={() => loadHistoryItem(entry, entry.scans[0])}
                          >
                             <div className="flex flex-col overflow-hidden">
                                <span className={`text-[10px] font-bold font-mono truncate ${isActive ? 'text-white' : 'text-gray-900'}`}>
                                    {entry.address}
                                </span>
                                <div className="flex items-center gap-2 mt-1">
                                    {entry.network && (
                                        <span className={`text-[8px] px-1.5 rounded uppercase font-black border ${netVis.bg} ${netVis.text} ${netVis.border} ${isActive ? 'brightness-125' : ''}`}>
                                            {entry.network}
                                        </span>
                                    )}
                                    <span className={`text-[8px] ${isActive ? 'text-gray-400' : 'text-gray-400'}`}>
                                        {new Date(entry.scans[0].timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                    </span>
                                </div>
                             </div>
                             
                             {/* Mini Icons for Cached Scans */}
                             <div className="flex items-center gap-1 pl-2 border-l border-gray-500/30 ml-auto">
                                {entry.scans.slice(0, 3).map((scan, idx) => {
                                    const targetKey = scan.deepDive || scan.engine;
                                    const vis = getVisualConfig(targetKey);
                                    return (
                                        <div 
                                            key={idx} 
                                            className={`flex items-center justify-center w-5 h-5 rounded-full ${isActive ? 'bg-white/20 text-white' : vis.bg + ' ' + vis.text}`}
                                            title={`${scan.engine} ${scan.deepDive ? '+ ' + scan.deepDive : ''}`}
                                        >
                                           {getIcon(targetKey, 10)}
                                        </div>
                                    );
                                })}
                             </div>

                             <button 
                                onClick={(e) => removeHistoryEntry(e, entry.address)}
                                className={`opacity-0 group-hover:opacity-100 p-1 rounded-full hover:bg-white/20 transition-all ${isActive ? 'text-gray-400 hover:text-white' : 'text-gray-300 hover:text-red-500'}`}
                             >
                                 <XCircle size={12} />
                             </button>
                          </div>
                      );
                  })}
                  <button onClick={() => setHistory([])} className="px-3 text-gray-300 hover:text-red-500 transition-colors" title="Borrar Historial">
                      <Trash2 size={16} />
                  </button>
              </div>
          </div>
      )}

      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar / Engine Selector */}
        <div className="w-full md:w-64 flex flex-col gap-2 shrink-0">
            <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm sticky top-24 max-h-[80vh] overflow-y-auto custom-scrollbar">
                
                {/* SOURCE SECTION */}
                <div className="px-3 py-2 text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
                    Motores de Fuente
                </div>
                <div className="flex flex-col gap-0.5 mb-6">
                    {['WEB SIGNAL', 'ON-CHAIN', 'GOVERNANCE', 'DEV TRACES'].map((engine) => {
                        const e = engine as EngineType;
                        const vis = getVisualConfig(e);
                        const isSelected = selectedEngine === e;
                        
                        let IconComponent = Activity;
                        if (e === 'ON-CHAIN') IconComponent = Box;
                        if (e === 'GOVERNANCE') IconComponent = Globe;
                        if (e === 'DEV TRACES') IconComponent = Terminal;

                        return (
                            <button
                            key={engine}
                            onClick={() => handleEngineSelect(e)}
                            className={`flex items-center gap-3 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap text-left group
                                ${isSelected
                                ? `bg-white shadow-[0_4px_20px_rgba(0,0,0,0.05)] border border-gray-100 ring-1 ring-black/5 ${vis.text}` 
                                : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
                                }`}
                            >
                            <div className={`p-2 rounded-lg transition-colors ${isSelected ? vis.bg + ' ' + vis.text : 'bg-gray-50 text-gray-400 group-hover:text-gray-600'}`}>
                                <IconComponent size={16} />
                            </div>
                            {engine}
                            </button>
                        );
                    })}
                </div>

                {/* DEEP INTEL SECTION */}
                <div className="px-3 py-2 border-t border-gray-100 pt-6 text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                    Análisis Profundo <span className="text-[8px] bg-red-50 text-red-700 px-1.5 py-0.5 rounded ml-auto">FOCUS</span>
                </div>
                <div className="flex flex-col gap-0.5">
                    {deepDiveOptions.map((option) => {
                        const isActive = activeDeepDive === option.id;
                        const vis = getVisualConfig(option.id);
                        
                        return (
                            <button
                                key={option.id}
                                onClick={() => handleDeepDiveSelect(option.id)}
                                className={`flex items-center gap-3 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap text-left group
                                ${isActive
                                    ? `bg-white shadow-[0_4px_20px_rgba(0,0,0,0.05)] border border-gray-100 ring-1 ring-black/5 ${vis.text}` 
                                    : 'text-gray-400 hover:text-gray-900 hover:bg-gray-50'
                                }`}
                            >
                                <div className={`p-2 rounded-lg transition-colors ${isActive ? vis.bg + ' ' + vis.text : 'bg-gray-50 text-gray-300 group-hover:text-gray-500'}`}>
                                    {option.icon}
                                </div>
                                {option.label}
                            </button>
                        );
                    })}
                </div>

            </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col gap-6">
            {/* Input Area */}
            <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-gray-100 relative overflow-hidden">
                
                <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-10 transition-colors duration-700 pointer-events-none
                    ${activeDeepDive ? getVisualConfig(activeDeepDive).text.replace('text-', 'bg-') : 'bg-gray-200'}
                `}></div>

                <div className="flex items-center gap-4 mb-6 relative z-10">
                    <div className={`p-3 rounded-2xl transition-colors duration-500 ${getVisualConfig(selectedEngine).bg} ${getVisualConfig(selectedEngine).text}`}>
                        <Search size={24} />
                    </div>
                    <div>
                        <h2 className="text-xl font-black text-gray-900 tracking-tight">Escáner DeFi</h2>
                        <div className="flex items-center gap-2 mt-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest flex items-center gap-1">
                                {selectedEngine} 
                                {activeDeepDive && (
                                    <>
                                        <ArrowRight size={8} /> 
                                        <span className={getVisualConfig(activeDeepDive).text}>{activeDeepDive}</span>
                                    </>
                                )}
                            </p>
                        </div>
                    </div>
                </div>
                
                <div className="relative group z-10">
                    <input 
                        type="text" 
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Dirección de Billetera, Dominio ENS o Hash..." 
                        className="w-full bg-gray-50 border-2 border-transparent focus:border-gray-900 focus:bg-white rounded-2xl p-4 pr-14 text-sm font-mono outline-none transition-all shadow-inner placeholder:text-gray-400"
                        onKeyDown={(e) => e.key === 'Enter' && executeAnalysis(false)}
                    />
                    
                    {/* Network Badge */}
                    {detectedNet && (
                        <div className={`absolute right-14 top-1/2 -translate-y-1/2 px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border pointer-events-none animate-in fade-in zoom-in
                            ${getNetworkVisuals(detectedNet).bg} ${getNetworkVisuals(detectedNet).text} ${getNetworkVisuals(detectedNet).border}
                        `}>
                            {detectedNet}
                        </div>
                    )}

                    <button 
                        onClick={() => executeAnalysis(true)} // Force refresh
                        disabled={isLoading || !address}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 bg-gray-900 text-white rounded-xl hover:bg-black hover:scale-105 active:scale-95 transition-all disabled:opacity-30 disabled:hover:scale-100 shadow-lg"
                        title="Forzar Nuevo Análisis"
                    >
                        {isLoading ? <Loader2 size={18} className="animate-spin" /> : <RefreshCw size={18} />}
                    </button>
                </div>
            </div>

            {/* Result Area */}
            {(result || isLoading) && (
                <div className="bg-white rounded-[2.5rem] p-8 shadow-xl shadow-gray-100/50 border border-gray-100 min-h-[400px] animate-in slide-in-from-bottom-6 duration-700">
                    {isLoading ? (
                        <div className="h-full flex flex-col items-center justify-center space-y-6 py-20">
                            <div className="relative">
                                <div className={`absolute inset-0 rounded-full blur-xl opacity-20 animate-pulse ${getVisualConfig(selectedEngine).bg}`}></div>
                                <Activity size={48} className={`relative z-10 animate-spin duration-[3s] ${getVisualConfig(selectedEngine).text}`} />
                            </div>
                            <div className="text-center space-y-2">
                                <p className="text-xs font-black uppercase tracking-[0.2em] text-gray-900">Ejecutando Análisis</p>
                                <div className="flex items-center justify-center gap-2 text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                                    <span>{selectedEngine}</span>
                                    {detectedNet && (
                                         <span className={`${getNetworkVisuals(detectedNet).text}`}>• {detectedNet}</span>
                                    )}
                                    {activeDeepDive && (
                                        <>
                                            <span>+</span>
                                            <span className={getVisualConfig(activeDeepDive).text}>{deepDiveOptions.find(o => o.id === activeDeepDive)?.label}</span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="animate-in fade-in duration-500">
                            <div className="flex items-center justify-between mb-8 pb-6 border-b border-gray-50">
                                <div className="flex items-center gap-3">
                                    <div className="p-1.5 bg-green-100 rounded-full text-green-700">
                                        <ShieldCheck size={14} />
                                    </div>
                                    <div>
                                        <span className="block text-xs font-black text-gray-900 uppercase tracking-widest">Informe de Análisis</span>
                                        <div className="flex items-center gap-2">
                                            {detectedNet && (
                                                <span className={`text-[9px] font-bold uppercase tracking-wider ${getNetworkVisuals(detectedNet).text}`}>
                                                    Red: {getNetworkVisuals(detectedNet).label}
                                                </span>
                                            )}
                                            {activeDeepDive && (
                                                <span className={`text-[9px] font-bold uppercase tracking-wider ${getVisualConfig(activeDeepDive).text}`}>
                                                    • Foco: {deepDiveOptions.find(o => o.id === activeDeepDive)?.label}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button 
                                        onClick={() => {
                                            if(result) {
                                                const temp = document.createElement("div");
                                                temp.innerHTML = result;
                                                navigator.clipboard.writeText(temp.textContent || "");
                                            }
                                        }}
                                        className="text-gray-300 hover:text-gray-900 transition-colors p-1"
                                        title="Copiar Texto"
                                    >
                                        <Copy size={14} />
                                    </button>
                                    <span className="text-[10px] font-mono font-bold text-gray-300 bg-gray-50 px-2 py-1 rounded-lg border border-gray-100">
                                        {new Date().toLocaleTimeString()}
                                    </span>
                                </div>
                            </div>
                            
                            {/* HTML Render Container */}
                            <div 
                                className="prose prose-sm max-w-none 
                                    prose-headings:font-black prose-headings:uppercase prose-headings:tracking-tight prose-headings:text-gray-900 prose-headings:mt-6 prose-headings:mb-3
                                    prose-p:text-gray-600 prose-p:leading-relaxed prose-p:text-xs
                                    prose-strong:text-gray-900 prose-strong:font-bold
                                    prose-ul:list-disc prose-ul:pl-4 prose-li:text-gray-600 prose-li:text-xs prose-li:marker:text-gray-300
                                    prose-pre:bg-gray-900 prose-pre:text-gray-50 prose-pre:rounded-xl prose-pre:p-4
                                    prose-table:w-full prose-table:border-collapse prose-table:text-xs prose-table:my-4
                                    prose-th:bg-gray-50 prose-th:text-left prose-th:p-2 prose-th:font-black prose-th:text-gray-500 prose-th:uppercase prose-th:tracking-wider
                                    prose-td:border-b prose-td:border-gray-50 prose-td:p-2 prose-td:text-gray-600
                                    font-sans" 
                                dangerouslySetInnerHTML={{ __html: result || '' }} 
                            />
                        </div>
                    )}
                </div>
            )}
            
            {!result && !isLoading && (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-12 opacity-40 hover:opacity-100 transition-opacity duration-500">
                    <FileCode size={48} className="mb-6 text-gray-300" />
                    <p className="text-xs font-black uppercase tracking-[0.2em] text-gray-400">Listo para Rastrear</p>
                    <p className="text-[10px] max-w-xs mt-3 text-gray-400 leading-relaxed">
                        Selecciona un motor analítico y una dirección válida para iniciar un escaneo profundo.
                    </p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};
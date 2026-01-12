
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X, HelpCircle, ShieldCheck, Cpu, Zap, Database, ChevronRight, Menu, Layout, Key, Lock, ArrowRight, Activity, Search, Layers, FileCode, Network, ShieldAlert, CheckCircle2 } from 'lucide-react';

interface ManualProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Section {
  id: string;
  title: string;
  icon: React.ReactNode;
}

const SECTIONS: Section[] = [
  { id: 'man-intro', title: 'Concepto Core', icon: <Activity size={16} /> },
  { id: 'man-scanner', title: 'Scanner & Redes', icon: <Search size={16} /> },
  { id: 'man-matrix', title: 'Matriz de Inteligencia', icon: <Layers size={16} /> },
  { id: 'man-results', title: 'Lectura de Datos', icon: <FileCode size={16} /> },
  { id: 'man-privacy', title: 'Privacidad y Claves', icon: <ShieldCheck size={16} /> },
];

export const Manual: React.FC<ManualProps> = ({ isOpen, onClose }) => {
  const [activeSection, setActiveSection] = useState(SECTIONS[0].id);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // --- SCROLL SPY LOGIC ---
  const handleScroll = useCallback(() => {
    if (!scrollContainerRef.current) return;
    
    const container = scrollContainerRef.current;
    const scrollTop = container.scrollTop;
    const threshold = 150;

    for (const section of SECTIONS) {
      const element = document.getElementById(section.id);
      if (element) {
        const offsetTop = element.offsetTop - threshold;
        if (scrollTop >= offsetTop) {
          setActiveSection(section.id);
        }
      }
    }
  }, []);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (isOpen && container) {
      container.addEventListener('scroll', handleScroll);
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, [isOpen, handleScroll]);

  // --- NAVIGATION ---
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        top: element.offsetTop - 20,
        behavior: 'smooth'
      });
      setActiveSection(id);
      if (window.innerWidth < 768) setIsSidebarOpen(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-0 md:p-4 bg-gray-900/60 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white w-full h-full md:h-[90vh] md:max-w-5xl md:rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-gray-100 animate-in zoom-in-95 duration-300">
        
        {/* TOP BAR */}
        <div className="p-4 md:p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 md:hidden hover:bg-gray-200 rounded-lg text-gray-900 transition-colors"
            >
              <Menu size={20} />
            </button>
            <div className="p-2 bg-gray-900 rounded-lg text-white hidden sm:block">
              <HelpCircle size={20} />
            </div>
            <div>
              <h3 className="font-black text-gray-900 uppercase tracking-tighter text-lg leading-tight">Documentación Operativa</h3>
              <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest hidden sm:block">DeFi Trace System v2.0</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 hover:bg-gray-100 rounded-full text-gray-400 hover:text-red-700 transition-all"
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 flex overflow-hidden relative">
          
          {/* SIDEBAR (NAVIGATOR) */}
          <aside className={`
            absolute md:relative z-20 w-64 h-full bg-white border-r border-gray-100 flex flex-col transition-transform duration-300
            ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
          `}>
            <div className="p-6 space-y-1">
              <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4">Índice</p>
              {SECTIONS.map((section) => (
                <button
                  key={section.id}
                  onClick={() => scrollToSection(section.id)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl transition-all group ${
                    activeSection === section.id 
                      ? 'bg-red-50 text-red-700 border-l-4 border-red-700' 
                      : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={activeSection === section.id ? 'text-red-700' : 'text-gray-400'}>
                      {section.icon}
                    </span>
                    <span className={`text-xs font-black uppercase tracking-tight transition-all ${
                      activeSection === section.id ? 'translate-x-1' : ''
                    }`}>
                      {section.title}
                    </span>
                  </div>
                  {activeSection === section.id && <ChevronRight size={14} />}
                </button>
              ))}
            </div>
            <div className="mt-auto p-6 bg-gray-50/50">
               <div className="flex items-center gap-2 text-[9px] font-black text-gray-400 uppercase tracking-widest">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-700 animate-pulse"></span>
                  Sistema Online
               </div>
            </div>
          </aside>

          {/* OVERLAY FOR MOBILE SIDEBAR */}
          {isSidebarOpen && (
            <div 
              className="md:hidden absolute inset-0 bg-black/20 z-10 backdrop-blur-sm"
              onClick={() => setIsSidebarOpen(false)}
            />
          )}

          {/* CONTENT AREA */}
          <div 
            ref={scrollContainerRef}
            className="flex-1 overflow-y-auto p-8 md:p-12 space-y-20 custom-scrollbar scroll-smooth"
          >
            {/* 1. INTRODUCCIÓN */}
            <section id="man-intro" className="space-y-6">
              <div className="space-y-2">
                <span className="text-red-700 font-black text-[10px] uppercase tracking-[0.3em]">01. Concepto</span>
                <h2 className="text-4xl font-black text-gray-900 tracking-tighter leading-none">Trazabilidad<br/><span className="text-red-700 italic underline decoration-gray-900 decoration-2">Avanzada</span></h2>
              </div>
              <p className="text-gray-600 leading-relaxed text-sm">
                DeFi Trace no es un simple chat con IA. Es una <strong>terminal de análisis avanzado</strong> conectada en tiempo real a la indexación de Google (Grounding).
              </p>
              
              <div className="bg-gray-50 border-l-4 border-red-700 p-6 rounded-r-xl">
                 <h4 className="font-black text-xs uppercase tracking-widest mb-2 flex items-center gap-2">
                    <ShieldAlert size={14} className="text-red-700"/> Política Zero-Hallucination
                 </h4>
                 <p className="text-xs text-gray-600">
                    El sistema está instruido estrictamente para <strong className="text-gray-900">NO INVENTAR DATOS</strong>. Si una dirección no tiene huella digital pública indexada, el sistema reportará "Sin resultados" en lugar de generar transacciones simuladas. La integridad del dato prevalece sobre la respuesta.
                 </p>
              </div>
            </section>

            {/* 2. SCANNER & REDES */}
            <section id="man-scanner" className="space-y-6">
              <div className="space-y-2">
                <span className="text-red-700 font-black text-[10px] uppercase tracking-[0.3em]">02. Input</span>
                <h2 className="text-4xl font-black text-gray-900 tracking-tighter leading-none">Detección<br/>Multi-Cadena</h2>
              </div>
              <p className="text-gray-600 leading-relaxed text-sm">
                El módulo de entrada (Scanner) detecta automáticamente el formato de la dirección introducida y ajusta los motores de búsqueda subyacentes. Soporte ampliado para redes de pagos globales.
              </p>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                 {[
                    { net: 'EVM', desc: 'Ethereum, BSC, Polygon...', color: 'bg-indigo-50 text-indigo-700 border-indigo-100' },
                    { net: 'SOL', desc: 'Solana Network', color: 'bg-purple-50 text-purple-700 border-purple-100' },
                    { net: 'BTC', desc: 'Bitcoin Legacy/Segwit', color: 'bg-orange-50 text-orange-700 border-orange-100' },
                    { net: 'TRON', desc: 'Tron (TRC20)', color: 'bg-red-50 text-red-700 border-red-100' },
                    { net: 'XRP', desc: 'Ripple Network', color: 'bg-blue-50 text-blue-700 border-blue-100' },
                    { net: 'XLM', desc: 'Stellar Lumens', color: 'bg-gray-50 text-gray-700 border-gray-100' },
                 ].map((n, i) => (
                    <div key={i} className={`p-4 rounded-xl border ${n.color}`}>
                       <h5 className="font-black text-lg tracking-tighter">{n.net}</h5>
                       <p className="text-[10px] font-bold opacity-70">{n.desc}</p>
                    </div>
                 ))}
              </div>
            </section>

            {/* 3. MATRIZ DE INTELIGENCIA */}
            <section id="man-matrix" className="space-y-6">
              <div className="space-y-2">
                <span className="text-red-700 font-black text-[10px] uppercase tracking-[0.3em]">03. Motores</span>
                <h2 className="text-4xl font-black text-gray-900 tracking-tighter leading-none">Matriz de<br/>Inteligencia</h2>
              </div>
              <p className="text-gray-600 leading-relaxed text-sm">
                La potencia de DeFi Trace reside en su capacidad para combinar independientemente una <strong>Fuente de Datos (Source)</strong> con un <strong>Foco de Análisis (Deep Intel)</strong>.
              </p>

              <div className="space-y-4">
                 {/* SOURCES */}
                 <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
                    <h4 className="font-black text-xs text-gray-400 uppercase tracking-widest mb-3">Fuentes (Metodología de Búsqueda)</h4>
                    <ul className="space-y-3">
                       <li className="flex gap-3 text-xs">
                          <span className="font-bold w-24 text-gray-900">GEMINI</span>
                          <span className="text-gray-500">Búsqueda general (OSINT), noticias y redes sociales.</span>
                       </li>
                       <li className="flex gap-3 text-xs">
                          <span className="font-bold w-24 text-gray-900">BLOCK SCAN</span>
                          <span className="text-gray-500">Prioriza Etherscan, Solscan, XRPScan y Stellar.Expert para validación de saldos y etiquetas.</span>
                       </li>
                       <li className="flex gap-3 text-xs">
                          <span className="font-bold w-24 text-gray-900">GRAPH</span>
                          <span className="text-gray-500">Busca en subgraphs, foros de gobernanza (Snapshot) y participaciones DAO.</span>
                       </li>
                       <li className="flex gap-3 text-xs">
                          <span className="font-bold w-24 text-gray-900">ALCHEMY</span>
                          <span className="text-gray-500">Análisis técnico de trazas, llamadas a nodos RPC y documentación dev.</span>
                       </li>
                    </ul>
                 </div>

                 {/* DEEP INTEL */}
                 <div className="bg-gray-900 text-white rounded-2xl p-5 shadow-lg">
                    <h4 className="font-black text-xs text-red-500 uppercase tracking-widest mb-3">Deep Intel (Foco de Pregunta)</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                       <div>
                          <strong className="text-white block mb-1">Trace Assets</strong>
                          <span className="text-gray-400">Identificación de portfolio, NFTs y saldos.</span>
                       </div>
                       <div>
                          <strong className="text-white block mb-1">DeFi Positions</strong>
                          <span className="text-gray-400">Yield Farming, Pools (LP), Préstamos y Apalancamiento.</span>
                       </div>
                       <div>
                          <strong className="text-white block mb-1">Risk Profile</strong>
                          <span className="text-gray-400">AML, Mixers (Tornado), Sanciones y Hacks.</span>
                       </div>
                       <div>
                          <strong className="text-white block mb-1">Connections</strong>
                          <span className="text-gray-400">Grafo de transacciones y contrapartes principales.</span>
                       </div>
                       <div>
                          <strong className="text-white block mb-1">Contract Ops</strong>
                          <span className="text-gray-400">Análisis de código, proxys y funciones de seguridad.</span>
                       </div>
                    </div>
                 </div>
              </div>
            </section>

            {/* 4. RESULTADOS */}
            <section id="man-results" className="space-y-6">
              <div className="space-y-2">
                <span className="text-red-700 font-black text-[10px] uppercase tracking-[0.3em]">04. Salida</span>
                <h2 className="text-4xl font-black text-gray-900 tracking-tighter leading-none">Interpretación<br/>de Datos</h2>
              </div>
              <p className="text-gray-600 leading-relaxed text-sm">
                El sistema genera un informe en formato HTML limpio. Busca los siguientes indicadores visuales en el reporte:
              </p>
              
              <div className="space-y-3">
                 <div className="flex items-start gap-4 p-3 bg-green-50 rounded-xl border border-green-100">
                    <CheckCircle2 size={16} className="text-green-600 mt-1" />
                    <div>
                       <span className="text-xs font-black text-green-800 uppercase">Verificado</span>
                       <p className="text-[10px] text-green-700">Entidades (Exchanges, Protocolos) confirmadas por múltiples fuentes.</p>
                    </div>
                 </div>
                 <div className="flex items-start gap-4 p-3 bg-red-50 rounded-xl border border-red-100">
                    <ShieldAlert size={16} className="text-red-700 mt-1" />
                    <div>
                       <span className="text-xs font-black text-red-800 uppercase">High Risk</span>
                       <p className="text-[10px] text-red-700">Interacciones con Mixers, Scams o entidades sancionadas.</p>
                    </div>
                 </div>
                 <div className="flex items-start gap-4 p-3 bg-gray-50 rounded-xl border border-gray-200">
                    <Network size={16} className="text-gray-600 mt-1" />
                    <div>
                       <span className="text-xs font-black text-gray-800 uppercase">Cross-Platform Log</span>
                       <p className="text-[10px] text-gray-600">Si se detectan operaciones en múltiples DApps, se genera una tabla de interacción consolidada.</p>
                    </div>
                 </div>
              </div>
            </section>

            {/* 5. PRIVACIDAD */}
            <section id="man-privacy" className="space-y-6 pb-20">
              <div className="space-y-2">
                <span className="text-red-700 font-black text-[10px] uppercase tracking-[0.3em]">05. Seguridad</span>
                <h2 className="text-4xl font-black text-gray-900 tracking-tighter leading-none">Arquitectura<br/>Local-First</h2>
              </div>
              <p className="text-gray-600 leading-relaxed text-sm">
                Tligent opera bajo un principio de privacidad estricta.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                 <div className="p-4 border border-gray-100 rounded-2xl">
                    <Database size={20} className="text-gray-400 mb-2"/>
                    <h5 className="font-black text-xs uppercase tracking-widest mb-1">Sin Base de Datos</h5>
                    <p className="text-[11px] text-gray-500">Tus consultas viajan directamente de tu navegador a la API de Google Gemini. No guardamos logs.</p>
                 </div>
                 <div className="p-4 border border-gray-100 rounded-2xl">
                    <Key size={20} className="text-gray-400 mb-2"/>
                    <h5 className="font-black text-xs uppercase tracking-widest mb-1">API Key Personal</h5>
                    <p className="text-[11px] text-gray-500">Tu clave de API se almacena en el LocalStorage de tu dispositivo, nunca en servidores externos.</p>
                 </div>
              </div>
              <div className="bg-gray-900 text-white p-4 rounded-xl text-center">
                 <p className="text-[10px] uppercase tracking-widest font-bold">
                    Para borrar todos los datos: Pie de página &gt; Reset System
                 </p>
              </div>
            </section>

          </div>
        </div>

        {/* BOTTOM ACTION */}
        <div className="p-6 border-t border-gray-100 bg-white md:hidden">
          <button 
            onClick={onClose} 
            className="w-full bg-gray-900 hover:bg-black text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all"
          >
            Cerrar Manual
          </button>
        </div>
      </div>
    </div>
  );
};

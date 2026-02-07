import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Step, Plan } from './types';
import { QUESTIONS, BONUSES_DATA, PLANS, BENEFITS, UGC_DATA } from './constants';

// --- Technical Utilities to Prevent "Cyclic Object Value" ---
const safeStringify = (obj: any): string => {
  const cache = new WeakSet();
  return JSON.stringify(obj, (key, value) => {
    if (typeof value === 'object' && value !== null) {
      if (cache.has(value)) return '[Circular]';
      if (value instanceof HTMLElement || value instanceof Window || value instanceof Document) return '[DOMNode]';
      if (value instanceof Event || (value.nativeEvent)) return '[Event]';
      cache.add(value);
    }
    return value;
  });
};

// --- Professional Audio Feedback ---
const playBasicConfirmSound = () => {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const audioCtx = new AudioContextClass();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(300, audioCtx.currentTime + 0.04);
    gain.gain.setValueAtTime(0, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0.04, audioCtx.currentTime + 0.005);
    gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.04);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.06);
  } catch (e) {}
};

const playMediumConfirmSound = () => {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const audioCtx = new AudioContextClass();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(500, audioCtx.currentTime + 0.06);
    gain.gain.setValueAtTime(0, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0.06, audioCtx.currentTime + 0.005);
    gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.06);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.08);
  } catch (e) {}
};

const playPremiumConfirmSound = () => {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const audioCtx = new AudioContextClass();
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(1000, audioCtx.currentTime);
    osc1.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.08);
    
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(1300, audioCtx.currentTime);
    osc2.frequency.exponentialRampToValueAtTime(1500, audioCtx.currentTime + 0.1);

    gain.gain.setValueAtTime(0, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0.07, audioCtx.currentTime + 0.005); 
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.25); 

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(audioCtx.destination);

    osc1.start();
    osc2.start();
    osc1.stop(audioCtx.currentTime + 0.3);
    osc2.stop(audioCtx.currentTime + 0.3);
  } catch (e) {}
};

// --- Modal Component ---
const SimpleModal: React.FC<{ isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm animate-fade-in-quick" onClick={() => onClose()}></div>
      <div className="relative glass rounded-[2rem] p-7 max-w-[340px] w-full border-white/10 shadow-2xl animate-pop-in-subtle">
        <div className="flex justify-between items-center mb-5">
          <h3 className="text-white font-black text-lg tracking-tight uppercase">{title}</h3>
          <button onClick={() => onClose()} className="text-white/40 hover:text-white transition-colors">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
        <div className="text-white/70 text-sm leading-relaxed font-medium space-y-4">
          {children}
        </div>
        <button onClick={() => onClose()} className="w-full mt-8 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 font-bold h-12 rounded-xl border border-blue-500/20 transition-all">Fechar</button>
      </div>
    </div>
  );
};

// --- Vturb Player (Reels Format 9:16) ---
const VturbPlayer: React.FC<{ videoId: string; vertical?: boolean }> = ({ videoId, vertical = true }) => {
  const [isVisible, setIsVisible] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div 
      ref={containerRef}
      style={{ background: '#000' }}
      className={`w-full relative rounded-[20px] overflow-hidden border border-white/5 shadow-2xl flex items-center justify-center
        ${vertical ? 'aspect-[9/16]' : 'aspect-video'}`}
    >
      {!isVisible && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-900/40 backdrop-blur-sm z-10">
          <div className="w-6 h-6 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
          <span className="text-white/40 text-[10px] font-black uppercase tracking-widest px-4 text-center">
            Carregando Vídeo...
          </span>
        </div>
      )}
      
      {isVisible && (
        <iframe
          src={`https://scripts.converteai.net/7ffb89d4-d98a-4a80-8340-041002142c9e/players/${videoId}/embed.html`}
          className="w-full h-full border-0 absolute inset-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          title={`Vídeo ${videoId}`}
          loading="lazy"
        />
      )}
    </div>
  );
};

// --- Support Button Component ---
const SupportButton: React.FC = () => {
  return (
    <a 
      href="https://wa.me/5500000000000?text=Olá,%20tenho%20uma%20dúvida%20rápida." 
      target="_blank" 
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-[100] flex items-center gap-2 px-4 py-3 glass bg-black/40 hover:bg-white/10 border-white/10 rounded-full shadow-2xl transition-all active:scale-95 group animate-fade-in-quick"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="text-green-500">
        <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.763.463 3.42 1.269 4.863l-1.331 4.868 5.01-1.316c1.401.761 2.992 1.198 4.678 1.198.016 0 .031 0 .047-.001.016 0 .031.001.047.001 5.516 0 9.969-4.453 9.969-9.969s-4.453-9.969-9.969-9.969zm5.352 13.911c-.22.619-1.282 1.144-1.782 1.222-.441.069-.872.103-2.612-.619-2.227-.923-3.665-3.184-3.776-3.333-.111-.149-.904-1.201-.904-2.292s.575-1.626.779-1.847c.204-.221.442-.276.589-.276.147 0 .294.001.42.007.135.006.315-.051.493.385.183.447.625 1.522.68 1.633.055.111.092.24.018.387-.074.147-.111.241-.221.369-.111.127-.233.284-.332.38-.11.107-.225.224-.097.444.128.221.57 1.053 1.226 1.713.655.66 1.21.865 1.432.977.221.112.35.093.479-.055.128-.147.551-.643.699-.863.147-.22.294-.184.493-.111s1.25.59 1.464.699c.214.111.356.166.408.258.051.092.051.534-.169 1.153z"/>
      </svg>
      <span className="text-white font-bold text-xs tracking-wider md:block hidden">Suporte</span>
    </a>
  );
};

// --- Header Component ---
const Header: React.FC<{ onInteraction: () => void; onOpenModal: (type: 'how' | 'privacy') => void; onReset: () => void }> = ({ onInteraction, onOpenModal, onReset }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMenuClick = (action: () => void) => {
    onInteraction();
    action();
    setIsMenuOpen(false);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass h-14 md:h-16 flex items-center px-4 md:px-6">
      <div className="relative flex items-center justify-between w-full max-w-[390px] md:max-w-6xl mx-auto h-full">
        <div 
          onClick={(e) => { e.stopPropagation(); onInteraction(); onReset(); }}
          className="flex-shrink-0 z-10 flex items-center cursor-pointer active:scale-95 transition-transform group"
        >
          <div className="relative w-8 h-8 rounded-lg bg-white/10 border border-white/15 group-hover:bg-white/20 group-hover:border-white/25 flex items-center justify-center overflow-hidden transition-all">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-blue-400">
              <path d="M7 11h10v8a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3v-8z" />
              <path d="M12 2v4" />
              <path d="M12 6H9" />
              <path d="M15 6h-3" />
              <circle cx="18" cy="5" r="1" />
              <circle cx="20" cy="8" r="1.5" />
            </svg>
          </div>
        </div>

        <div className="absolute inset-0 flex items-center justify-center pointer-events-none px-12">
          <span 
            onClick={(e) => { e.stopPropagation(); onInteraction(); onReset(); }}
            className="text-white/90 font-bold text-base truncate block text-center tracking-tight pointer-events-auto cursor-pointer active:scale-95 hover:text-white transition-all"
          >
            Fábrica de Renda
          </span>
        </div>
        
        <div className="flex-shrink-0 z-10 relative" ref={menuRef}>
          <div 
            onClick={(e) => { e.stopPropagation(); onInteraction(); setIsMenuOpen(!isMenuOpen); }} 
            className="text-white/40 flex items-center justify-center pr-1 cursor-pointer hover:text-white/60 transition-colors h-10 w-10 active:scale-90"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="12" cy="5" r="2" />
              <circle cx="12" cy="12" r="2" />
              <circle cx="12" cy="19" r="2" />
            </svg>
          </div>

          {isMenuOpen && (
            <div className="absolute right-0 top-12 bg-slate-900/95 backdrop-blur-xl rounded-2xl p-2 min-w-[200px] shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10 animate-pop-in-subtle overflow-hidden">
              <button onClick={() => handleMenuClick(() => onReset())} className="w-full text-left px-4 py-3 rounded-xl hover:bg-white/10 transition-all flex items-center gap-3 group">
                <span className="text-sm opacity-60 group-hover:opacity-100 filter grayscale-0">🏠</span>
                <span className="text-white font-bold text-[11px] uppercase tracking-widest">Início</span>
              </button>
              <button onClick={() => handleMenuClick(() => onOpenModal('how'))} className="w-full text-left px-4 py-3 rounded-xl hover:bg-white/10 transition-all flex items-center gap-3 group">
                <span className="text-sm opacity-60 group-hover:opacity-100">⚙️</span>
                <span className="text-white font-bold text-[11px] uppercase tracking-widest">Como funciona</span>
              </button>
              <button onClick={() => handleMenuClick(() => onOpenModal('privacy'))} className="w-full text-left px-4 py-3 rounded-xl hover:bg-white/10 transition-all flex items-center gap-3 group">
                <span className="text-sm opacity-60 group-hover:opacity-100">🔒</span>
                <span className="text-white font-bold text-[11px] uppercase tracking-widest">Privacidade</span>
              </button>
              <div className="h-px bg-white/5 my-1 mx-2" />
              <button onClick={() => handleMenuClick(() => {})} className="w-full text-left px-4 py-3 rounded-xl hover:bg-white/10 transition-all flex items-center gap-3 group">
                <span className="text-sm opacity-40 group-hover:opacity-80">💬</span>
                <span className="text-white/60 font-bold text-[11px] uppercase tracking-widest">Ajuda / Suporte</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

// --- Micro-Notification ---
const CentralizedNotification: React.FC<{ title: string; subtitle: string; icon?: string; show: boolean; onComplete: () => void }> = ({ title, subtitle, icon = "🎁", show, onComplete }) => {
  useEffect(() => {
    if (show) {
      const timer = setTimeout(onComplete, 2600); 
      return () => clearTimeout(timer);
    }
  }, [show, onComplete]);

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-6 pointer-events-none overflow-hidden">
      <div className="absolute inset-0 bg-blue-600/10 backdrop-blur-[2px] animate-fade-in-quick"></div>
      <div className="relative glass rounded-[2.5rem] p-6 flex flex-col items-center gap-3 text-center shadow-[0_0_50px_rgba(59,130,246,0.4)] border-blue-400/40 animate-reward-sequence max-w-[280px] w-full bg-slate-900/90 backdrop-blur-xl">
        <div className="absolute -inset-1 bg-blue-500/20 blur-2xl rounded-full"></div>
        <div className="text-5xl mb-1 animate-reward-icon-bounce drop-shadow-[0_0_15px_rgba(255,255,255,0.4)] relative z-10">
          {icon}
        </div>
        <div className="space-y-1 relative z-10">
          <span className="text-blue-400 text-[10px] font-black uppercase tracking-[0.25em] drop-shadow-md">
            {title}
          </span>
          <h3 className="text-white font-black text-base leading-tight">
            {subtitle}
          </h3>
        </div>
        <div className="w-full h-1 bg-white/10 rounded-full mt-3 overflow-hidden relative z-10">
          <div className="h-full bg-gradient-to-r from-blue-600 to-blue-400 rounded-full animate-progress-reward-long"></div>
        </div>
        <p className="text-white/40 text-[9px] font-bold uppercase tracking-widest mt-2 italic">
          Garantido no seu acesso final
        </p>
      </div>
    </div>
  );
};

// --- Step Components ---
const QuizStep: React.FC<{ 
  onFinished: () => void, 
  onBonus: (msg: string) => void,
  onInteraction: () => void 
}> = ({ onFinished, onBonus, onInteraction }) => {
  const [quizStage, setQuizStage] = useState<'intro' | 'loading_initial' | 'loading' | 'questions'>('intro');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  
  const progress = ((currentIdx + 1) / QUESTIONS.length) * 100;
  const currentQuestion = QUESTIONS[currentIdx];

  const handleStartQuiz = () => { 
    onInteraction(); 
    setQuizStage('loading_initial'); 
    setTimeout(() => setQuizStage('questions'), 600);
  };

  const handleAnswer = () => {
    if (isTransitioning) return;
    onInteraction();
    setIsTransitioning(true);
    onBonus(currentQuestion.bonus);
    setTimeout(() => {
      if (currentIdx < QUESTIONS.length - 1) {
        setCurrentIdx(prev => prev + 1);
        setIsTransitioning(false);
      } else {
        setQuizStage('loading');
        setTimeout(() => onFinished(), 1800);
      }
    }, 2600);
  };

  if (quizStage === 'intro') {
    return (
      <div className="w-full max-w-[420px] flex flex-col gap-6 pb-12 animate-fade-in relative z-10 px-4 md:px-6 pt-6 md:pt-10 overflow-hidden">
        <div className="space-y-2 animate-slide-down">
          <div className="flex items-center justify-between px-1">
            <span className="text-blue-400 text-[9px] font-black uppercase tracking-[0.2em]">5 Perguntas Rápidas</span>
            <span className="text-white/20 text-[9px] font-bold uppercase tracking-widest">0% Iniciado</span>
          </div>
          <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500/30 w-0 transition-all duration-1000"></div>
          </div>
        </div>
        <div className="text-center space-y-4 md:space-y-5 py-2">
          <h1 className="text-3xl md:text-4xl font-black text-white leading-[1.1] tracking-tight">
            Aprenda a fazer produtos de limpeza e economizar em casa
          </h1>
          <p className="text-white/60 text-sm md:text-base leading-relaxed max-w-[340px] mx-auto font-medium">
            Responda algumas perguntas rápidas e veja se isso faz sentido para você.
          </p>
        </div>
        <div className="relative group animate-slide-up">
           <div className="absolute -inset-1 bg-blue-600/5 rounded-2xl blur-xl opacity-30"></div>
           <div className="relative glass p-6 md:p-8 rounded-2xl flex flex-col gap-6 md:gap-8 border-white/10 shadow-2xl backdrop-blur-xl overflow-hidden hover:border-white/20 transition-colors duration-300">
             <div className="bg-black/20 border border-white/5 rounded-xl p-4 flex flex-col gap-3">
               <p className="text-[10px] font-black uppercase tracking-widest text-blue-400/90 mb-0.5">O que vamos calcular</p>
               <div className="flex items-start gap-3">
                 <div className="mt-0.5 shrink-0">
                   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500/60"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
                 </div>
                 <span className="text-white/80 text-[11px] leading-tight font-medium">Seu gasto mensal aproximado com limpeza</span>
               </div>
               <div className="flex items-start gap-3">
                 <div className="mt-0.5 shrink-0">
                   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500/60"><path d="M12 2v20"/><path d="m17 5-5-3-5 3"/><path d="m17 19-5 3-5-3"/><path d="M2 12h20"/><path d="m5 7 3 5-3 5"/><path d="m19 7-3 5 3 5"/></svg>
                 </div>
                 <span className="text-white/80 text-[11px] leading-tight font-medium">O que você pode reduzir no consumo</span>
               </div>
               <div className="flex items-start gap-3">
                 <div className="mt-0.5 shrink-0">
                   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500/60"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
                 </div>
                 <span className="text-white/80 text-[11px] leading-tight font-medium">Como você pode produzir em casa</span>
               </div>
             </div>
             <div className="flex flex-col gap-4 text-center">
               <div className="space-y-2 mb-2">
                 <p className="text-white/80 text-sm font-medium leading-relaxed px-2">
                   Ao final, você descobre como produzir, economizar e aplicar na sua rotina de forma prática.
                 </p>
               </div>
               <button 
                  onClick={() => handleStartQuiz()} 
                  className="relative w-full overflow-hidden bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-600 hover:to-blue-500 text-white font-black h-[56px] md:h-[64px] rounded-2xl shadow-xl shadow-blue-900/10 active:scale-95 transition-all text-xs md:text-sm uppercase tracking-widest flex items-center justify-center gap-3 group/btn"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover/btn:animate-shine-slow"></div>
                  <span className="relative z-10">Começar agora</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="relative z-10 group-hover/btn:translate-x-1 transition-transform">
                    <polyline points="9 18 15 12 9 6"></polyline>
                  </svg>
                </button>
                <div className="flex flex-col gap-1 opacity-50">
                  <p className="text-white text-[9px] md:text-[10px] font-bold uppercase tracking-widest">
                    Leva menos de 1 minuto
                  </p>
                </div>
             </div>
           </div>
        </div>
      </div>
    );
  }

  if (quizStage === 'loading_initial') {
    return (
      <div className="w-full h-[60vh] flex flex-col items-center justify-center gap-4 animate-fade-in">
         <div className="w-8 h-8 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
         <p className="text-white/40 text-[10px] font-black uppercase tracking-widest">Iniciando diagnóstico...</p>
      </div>
    );
  }

  if (quizStage === 'loading') {
    return (
      <div className="w-full h-[60vh] flex flex-col items-center justify-center gap-6 animate-fade-in relative z-10 px-6">
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 border-4 border-blue-500/20 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
        <div className="text-center space-y-5 w-full max-w-[280px]">
          <h2 className="text-white font-bold text-lg">Finalizando Análise...</h2>
          <div className="glass rounded-2xl p-5 text-left space-y-3.5 border-white/5">
            <div className="flex items-center gap-3 animate-fade-in" style={{ animationDelay: '0.2s' }}><span className="text-blue-500 font-bold shrink-0">✔</span><span className="text-white/80 text-xs font-medium">Calculando economia mensal</span></div>
            <div className="flex items-center gap-3 animate-fade-in" style={{ animationDelay: '0.6s' }}><span className="text-blue-500 font-bold shrink-0">✔</span><span className="text-white/80 text-xs font-medium">Verificando receitas ideais</span></div>
            <div className="flex items-center gap-3 animate-fade-in" style={{ animationDelay: '1.0s' }}><span className="text-blue-500 font-bold shrink-0">✔</span><span className="text-white/80 text-xs font-medium">Estimando potencial de lucro</span></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full max-w-[420px] flex flex-col gap-8 pt-4 pb-20 animate-fade-in relative z-10 px-6 ${isTransitioning ? 'pointer-events-none' : ''}`}>
      <div className="flex flex-col gap-3">
        <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
          <div className="h-full bg-blue-500 transition-all duration-300 ease-out" style={{ width: `${progress}%` }} />
        </div>
        <div className="text-center">
          <span className="text-[9px] font-black text-white/30 tracking-[0.2em] uppercase">Etapa {currentIdx + 1} de {QUESTIONS.length} • {Math.round(progress)}% Concluído</span>
        </div>
      </div>
      <div className="flex flex-col gap-10 mt-2">
        <div className="flex flex-col gap-4 text-center">
          {currentQuestion.context && (
            <span className="text-blue-400/50 text-[10px] font-bold uppercase tracking-wider">
              {currentQuestion.context}
            </span>
          )}
          <div className="flex items-center justify-center gap-3.5 px-4">
             {currentQuestion.icon && (
               <span className="text-xl opacity-30 select-none shrink-0">{currentQuestion.icon}</span>
             )}
             <h2 className="text-2xl font-black text-white leading-tight tracking-tight">
               {currentQuestion.text}
             </h2>
          </div>
        </div>
        <div className="grid gap-3">
          {currentQuestion.options.map((option, i) => (
            <button 
              key={i} 
              onClick={(e) => { e.stopPropagation(); handleAnswer(); }} 
              className="w-full glass h-[64px] px-8 rounded-2xl text-left text-white/90 font-bold active:scale-[0.98] transition-all border-white/5 text-sm shadow-sm outline-none hover:bg-white/10"
            >
              {option}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

const RewardStep: React.FC<{ onNext: () => void, onInteraction: () => void }> = ({ onNext, onInteraction }) => {
  return (
    <div className="w-full max-w-[420px] flex flex-col gap-8 pt-4 pb-12 animate-fade-in relative z-10 px-4">
      <div className="flex flex-col gap-3 text-center">
        <h2 className="text-2xl font-black text-white leading-tight tracking-tight">Recursos liberados com base no seu perfil</h2>
        <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest leading-relaxed px-2">
          Ferramentas práticas para auxiliar na sua aplicação.
        </p>
      </div>
      <div className="flex flex-col gap-2.5">
        {BONUSES_DATA.map((item, i) => (
          <div 
            key={i} 
            className="glass p-3.5 rounded-2xl flex items-center gap-3.5 text-left border-white/5 hover:bg-white/10 transition-all animate-fade-in"
            style={{ animationDelay: `${i * 0.08}s` }}
          >
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-lg shrink-0">
              {item.icon}
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-white font-bold text-[13px] leading-tight">{item.title}</span>
              <p className="text-white/40 text-[10px] leading-snug font-medium line-clamp-2">{item.description}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-3.5 mt-2">
        <button 
          onClick={(e) => { e.stopPropagation(); onNext(); }} 
          className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black h-[60px] rounded-2xl shadow-xl active:scale-[0.98] transition-all text-sm uppercase tracking-widest flex items-center justify-center gap-2"
        >
          Continuar para o resultado
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </button>
      </div>
    </div>
  );
};

// --- Social Proof Step ---
const SocialProofStep: React.FC<{ onNext: () => void, onInteraction: () => void }> = ({ onNext, onInteraction }) => {
  const UGC_LABELS = [
    { label: 'USO PRÓPRIO' },
    { label: 'RENDA EXTRA' },
    { label: 'APRENDIZADO' }
  ];
  const UGC_VIDEO_IDS = [
    '69869af4ba3ea727caf2f8b5',
    '69869af7ba3ea727caf2f8c7',
    '69869afb729d9cdbc5207b21'
  ];

  return (
    <div className="w-full max-w-[420px] flex flex-col gap-7 pt-4 pb-16 animate-fade-in relative z-10 px-6">
      <div className="flex flex-col gap-2 text-center">
        <h2 className="text-2xl font-black text-white leading-tight tracking-tight">Relatos reais de quem decidiu aprender e aplicar</h2>
        <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest leading-relaxed">
          HISTÓRIAS SIMPLES DE QUEM COLOCOU EM PRÁTICA
        </p>
      </div>
      
      <div className="grid grid-cols-1 gap-12">
        {UGC_DATA.map((item, i) => (
          <div 
            key={i} 
            className="flex flex-col gap-5 animate-fade-in glass p-6 rounded-[2.5rem] border-white/5 shadow-xl backdrop-blur-md" 
            style={{ animationDelay: `${i * 0.15}s` }}
          >
            <div className="flex justify-end items-center px-1">
              <span className="bg-blue-600/80 backdrop-blur-md text-white text-[9px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest shadow-lg">
                {UGC_LABELS[i]?.label || 'RESULTADO REAL'}
              </span>
            </div>
            
            <VturbPlayer videoId={UGC_VIDEO_IDS[i]} vertical={true} />
            
            <div className="px-2 text-center">
              <p className="text-blue-200/60 text-sm font-medium italic leading-relaxed">
                "{item.text}"
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-6 mt-8">
        <button 
          onClick={(e) => { e.stopPropagation(); onNext(); }} 
          className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black h-[64px] rounded-2xl shadow-2xl shadow-blue-900/20 active:scale-95 transition-all text-sm uppercase tracking-widest flex items-center justify-center gap-3 group"
        >
          <span>Quero ver mais</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="group-hover:translate-x-1 transition-transform">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </button>
      </div>
    </div>
  );
};

// --- VSL Step with New Player ID (69869c8f0a5bc46a16828c8d) ---
const VSLStep: React.FC<{ onNext: () => void, onInteraction: () => void }> = ({ onNext, onInteraction }) => {
  const [canProceed, setCanProceed] = useState(false);
  const VSL_VIDEO_ID = '69869c8f0a5bc46a16828c8d';

  useEffect(() => { 
    const timer = setTimeout(() => setCanProceed(true), 6000); 
    return () => clearTimeout(timer); 
  }, []);

  return (
    <div className="w-full max-w-[420px] flex flex-col gap-7 pt-2 pb-12 animate-fade-in text-center relative z-10 px-4">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-black text-white leading-tight tracking-tight">Vídeo Importante de Acesso</h2>
        <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest leading-relaxed">
          ASSISTA ATÉ O FINAL PARA LIBERAR O SEU DIAGNÓSTICO
        </p>
      </div>

      <div className="w-full glass p-4 rounded-[2.5rem] border-white/5 shadow-2xl">
        <VturbPlayer videoId={VSL_VIDEO_ID} vertical={true} />
      </div>

      <div className="min-h-[70px] flex items-center justify-center mt-2">
        {canProceed ? (
          <button 
            onClick={(e) => { e.stopPropagation(); onNext(); }} 
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black h-[64px] rounded-2xl shadow-2xl shadow-blue-900/20 active:scale-95 transition-all text-sm uppercase tracking-widest flex items-center justify-center gap-3 animate-slide-up"
          >
            <span>Liberar meu acesso</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
          </button>
        ) : (
          <div className="flex flex-col items-center gap-3">
             <div className="w-5 h-5 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
             <p className="text-white/40 text-[10px] font-black uppercase tracking-[0.2em] animate-pulse">
               Aguarde alguns segundos...
             </p>
          </div>
        )}
      </div>
    </div>
  );
};

const CheckoutStep: React.FC = () => {
  const [animatingPlan, setAnimatingPlan] = useState<string | null>(null);
  const [pulsingBtn, setPulsingBtn] = useState<string | null>(null);

  const handlePlanClick = (plan: Plan) => {
    if (plan.id === 'premium') {
      playPremiumConfirmSound();
    } else if (plan.id === 'complete') {
      playMediumConfirmSound();
    } else {
      playBasicConfirmSound();
    }
    
    setPulsingBtn(plan.id);
    setAnimatingPlan(plan.id);
    
    // Feedback animation delay before redirecting to the checkout page
    setTimeout(() => {
      window.location.href = plan.checkoutUrl;
    }, 600);
  };

  return (
    <div className="w-full flex flex-col gap-4 md:gap-8 pt-4 pb-16 animate-fade-in text-center relative z-10 px-4 md:px-0">
      <div className="flex flex-col gap-1 md:gap-2">
        <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight leading-tight">Conclua seu Acesso</h2>
        <p className="text-white/40 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] max-w-[280px] md:max-w-[300px] mx-auto">Selecione o plano ideal para transformar sua economia</p>
      </div>
      <div className="flex flex-col gap-6 md:gap-10 mt-6 md:mt-12 w-full max-w-[420px] mx-auto items-center">
        {PLANS.map((plan) => {
          const isIntermediate = plan.id === 'complete';
          const isPremium = plan.id === 'premium';
          const isAnimating = animatingPlan === plan.id;
          const isPulsing = pulsingBtn === plan.id;
          return (
            <div 
              key={plan.id}
              onClick={(e) => { e.stopPropagation(); handlePlanClick(plan); }}
              className={`relative glass p-4 md:p-7 pt-8 md:pt-12 rounded-[2rem] md:rounded-[2.5rem] transition-all duration-300 flex flex-col text-left border-2 w-[96%] md:w-full min-h-[440px] md:min-h-[520px] cursor-pointer overflow-hidden active:scale-[1.01]
                ${isIntermediate ? 'border-blue-500/20 md:border-blue-500/30 z-10 shadow-xl' : 'border-white/5 shadow-lg'}
                ${isPremium ? 'border-blue-500/30 scale-[1.01] md:scale-[1.03] z-20 shadow-2xl bg-blue-500/[0.02]' : ''}
                ${isAnimating ? 'border-white/40 bg-white/10 ring-2 ring-white/20' : ''}
              `}
            >
              {plan.seal && (
                <div className="absolute top-3 md:top-4 left-0 right-0 flex flex-col items-center gap-1 pointer-events-none z-30">
                  <div className={`text-white text-[8px] md:text-[9px] font-black px-3 md:px-4 py-1 rounded-full uppercase tracking-[0.12em] shadow-xl
                    ${isPremium ? 'bg-blue-600/90' : 'bg-blue-500/90'}`}>
                    {plan.seal}
                  </div>
                </div>
              )}
              <div className="mb-3 md:mb-4 text-center">
                <h3 className="text-white font-black text-xl md:text-2xl tracking-tight leading-tight uppercase">{plan.name}</h3>
                <p className="text-white/40 text-[8px] md:text-[9px] font-black uppercase tracking-widest mt-1 px-4 md:px-6 leading-relaxed">{plan.description}</p>
              </div>
              <div className="mb-4 md:mb-6 text-center flex flex-col items-center">
                <span className="text-white/20 text-[7px] md:text-[8px] uppercase font-black tracking-[0.2em] mb-0.5">Pagamento Único</span>
                <span className="text-white font-black text-5xl md:text-6xl tracking-tighter leading-none">{plan.price}</span>
                {isPremium && (
                  <span className="text-blue-400 text-[8px] md:text-[9px] font-black uppercase tracking-widest mt-2 block opacity-80">Melhor equilíbrio entre valor e benefícios</span>
                )}
              </div>
              <div className="w-full h-px bg-white/10 mb-6 md:mb-8" />
              <div className="space-y-2.5 md:y-4 mb-6 md:mb-8 px-1 md:px-2">
                {plan.benefits.slice(0, 4).map((benefit, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 md:gap-3.5">
                    <div className="w-3.5 h-3.5 md:w-4 h-4 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0 mt-0.5">
                        <span className="text-blue-500 text-[8px] md:text-[10px] font-black">✔</span>
                    </div>
                    <span className="text-white/70 text-[11px] md:text-xs font-bold leading-tight">{benefit}</span>
                  </div>
                ))}
              </div>
              <div className="flex-grow" />
              <div className="mb-4 md:mb-6 px-0.5">
                <div className="relative overflow-hidden py-2.5 md:py-3.5 px-3 md:px-4 rounded-xl md:rounded-2xl bg-blue-500/5 border border-blue-500/10 text-center">
                  <p className="text-blue-400 text-[8px] md:text-[9px] font-black uppercase tracking-[0.18em] leading-snug">
                    {plan.footerText}
                  </p>
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full animate-shine-slow"></div>
                </div>
              </div>
              <div className="flex flex-col items-center gap-2">
                <button 
                  onClick={(e) => { e.stopPropagation(); handlePlanClick(plan); }}
                  className={`w-full h-[56px] md:h-[66px] rounded-xl md:rounded-2xl font-black text-xs md:text-sm uppercase tracking-[0.15em] transition-all active:scale-95 shadow-xl flex items-center justify-center
                     ${isPremium ? 'bg-blue-600 text-white hover:bg-blue-500 shadow-blue-500/10' : 'bg-blue-700 text-white/90 hover:bg-blue-600'}
                     ${isPulsing ? 'animate-decision-feedback' : ''}
                  `}
                >
                  {plan.ctaText}
                </button>
                <span className="text-white/30 text-[8px] md:text-[9px] font-medium uppercase tracking-wider">Acesso imediato após a confirmação</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// --- Main App ---
const App: React.FC = () => {
  const [step, setStep] = useState<Step>('quiz');
  const [resetKey, setResetKey] = useState(0);
  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [activeModal, setActiveModal] = useState<'how' | 'privacy' | null>(null);

  const handleInteraction = useCallback(() => { 
    if (step !== 'checkout') {
      playBasicConfirmSound();
    }
  }, [step]);

  const handleReset = useCallback(() => {
    setStep('quiz');
    setResetKey(prev => prev + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleBonus = (message: string) => { 
    setToastMessage(message);
    setShowToast(true);
  };

  const renderContent = () => {
    switch (step) {
      case 'quiz': return <QuizStep onFinished={() => setStep('rewards')} onBonus={handleBonus} onInteraction={() => handleInteraction()} />;
      case 'rewards': return <RewardStep onNext={() => setStep('social')} onInteraction={() => handleInteraction()} />;
      case 'social': return <SocialProofStep onNext={() => setStep('vsl')} onInteraction={() => handleInteraction()} />;
      case 'vsl': return <VSLStep onNext={() => setStep('checkout')} onInteraction={() => handleInteraction()} />;
      case 'checkout': return <CheckoutStep />;
      default: return null;
    }
  };

  const showSupport = ['social', 'vsl', 'checkout'].includes(step);

  return (
    <div className="min-h-screen bg-[#020617] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black overflow-x-hidden relative selection:bg-blue-500/30">
      <Header onInteraction={() => handleInteraction()} onOpenModal={(type) => setActiveModal(type)} onReset={() => handleReset()} />
      <main 
        key={resetKey}
        className={`pt-16 md:pt-20 px-0 md:px-5 max-w-[1200px] mx-auto min-h-[calc(100vh-64px)] flex flex-col items-center relative z-10 ${step === 'checkout' ? 'w-full' : 'max-w-[420px]'}`}
      >
        {renderContent()}
      </main>
      
      {showSupport && <SupportButton />}

      <CentralizedNotification 
        title="Bônus Liberado" 
        subtitle={toastMessage} 
        icon="🎁" 
        show={showToast} 
        onComplete={() => setShowToast(false)} 
      />
      
      <SimpleModal isOpen={activeModal === 'how'} onClose={() => setActiveModal(null)} title="Como funciona">
        <p>Nosso sistema analisa seu perfil de consumo mensal através de um diagnóstico rápido.</p>
        <p>Com base nos dados coletados, identificamos quais fórmulas de produtos de limpeza trarão o maior impacto financeiro imediato para sua realidade doméstica ou comercial.</p>
      </SimpleModal>

      <SimpleModal isOpen={activeModal === 'privacy'} onClose={() => setActiveModal(null)} title="Segurança">
        <p>Seus dados de navegação são protegidos e processados de forma 100% privada.</p>
        <p>Não coletamos informações sensíveis como CPF ou endereço durante o quiz. Sua privacidade e segurança são nossa prioridade absoluta.</p>
      </SimpleModal>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fadeInQuick { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideDown { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes popInSubtle { 0% { opacity: 0; transform: scale(0.97) translateY(4px); } 100% { opacity: 1; transform: scale(1) translateY(0); } }
        @keyframes rewardSequence { 
          0% { opacity: 0; transform: scale(0.6) translateY(30px); filter: blur(10px); }
          12% { opacity: 1; transform: scale(1) translateY(0); filter: blur(0px); }
          88% { opacity: 1; transform: scale(1) translateY(0); }
          100% { opacity: 0; transform: translateY(-20px); }
        }
        @keyframes rewardIconBounce { 
          0% { transform: scale(0) rotate(-45deg); }
          12% { transform: scale(1.3) rotate(10deg); }
          18% { transform: scale(1) rotate(0); }
          50% { transform: translateY(-5px); }
          100% { transform: translateY(0); }
        }
        @keyframes progressRewardLong { 
          0% { width: 0%; } 100% { width: 100%; } 
        }
        @keyframes shine { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
        @keyframes decisionFeedback {
          0% { transform: scale(1); box-shadow: 0 0 0px rgba(59,130,246,0); filter: brightness(1); }
          50% { transform: scale(1.02); box-shadow: 0 0 25px rgba(59,130,246,0.4); filter: brightness(1.1); }
          100% { transform: scale(1); box-shadow: 0 0 0px rgba(59,130,246,0); filter: brightness(1); }
        }
        .animate-fade-in { animation: fadeIn 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-fade-in-quick { animation: fadeInQuick 0.15s ease-out forwards; }
        .animate-slide-down { animation: slideDown 0.4s ease-out forwards; }
        .animate-slide-up { animation: slideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-pop-in-subtle { animation: popInSubtle 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.2) forwards; }
        .animate-reward-sequence { animation: rewardSequence 2.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
        .animate-reward-icon-bounce { animation: rewardIconBounce 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
        .animate-progress-reward-long { animation: progressRewardLong 2s linear 0.3s forwards; }
        .animate-shine-slow { animation: shine 2.5s linear infinite; }
        .animate-decision-feedback { animation: decisionFeedback 0.3s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default App;
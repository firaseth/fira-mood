
import React, { useState, useEffect } from 'react';
import { ArtParameters } from './types';
import { DEFAULT_PARAMS } from './constants';
import { getArtParametersFromFeeling } from './services/geminiService';
import ArtCanvas from './components/ArtCanvas';

const POETIC_MESSAGES = [
  "Sensing resonance...",
  "Mapping emotions...",
  "Calibrating chromatic...",
  "Synthesizing kinetic...",
  "Weaving tapestry...",
  "Interpreting soul...",
  "Harmonizing flow..."
];

const MOOD_SUGGESTIONS = [
  "Happy", "Sad", "Optimistic", "Gloomy", "Energetic", 
  "Serene", "Chaotic", "Nostalgic", "Anxious", "Inspired"
];

function App() {
  const [feeling, setFeeling] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const [artParams, setArtParams] = useState<ArtParameters>(DEFAULT_PARAMS);
  const [error, setError] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState(POETIC_MESSAGES[0]);

  useEffect(() => {
    let interval: number;
    if (isUpdating) {
      let index = 0;
      interval = window.setInterval(() => {
        index = (index + 1) % POETIC_MESSAGES.length;
        setLoadingMessage(POETIC_MESSAGES[index]);
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [isUpdating]);

  const performTransformation = async (input: string) => {
    if (!input.trim() || isUpdating) return;

    setIsUpdating(true);
    setError(null);
    try {
      const newParams = await getArtParametersFromFeeling(input);
      setArtParams(newParams);
      setFeeling('');
    } catch (err) {
      console.error(err);
      setError("Connectivity lost in the ether. Try again.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleFeelingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await performTransformation(feeling);
  };

  const handleMoodClick = (mood: string) => {
    if (isUpdating) return;
    performTransformation(mood);
  };

  const handleReset = () => {
    setArtParams(DEFAULT_PARAMS);
    setFeeling('');
    setError(null);
  };

  const setShape = (shape: ArtParameters['shape']) => {
    setArtParams(prev => ({ ...prev, shape }));
  };

  const setMotionType = (motionType: ArtParameters['motionType']) => {
    setArtParams(prev => ({ ...prev, motionType }));
  };

  const setSpeed = (speed: number) => {
    setArtParams(prev => ({ ...prev, speed }));
  };

  const setColor = (key: 'primaryColor' | 'secondaryColor' | 'accentColor', value: string) => {
    setArtParams(prev => ({ ...prev, [key]: value }));
  };

  const shapes: ArtParameters['shape'][] = ['circle', 'line', 'star', 'glow'];
  const motions: ArtParameters['motionType'][] = ['flow', 'random', 'orbit', 'vortex'];

  return (
    <div className="relative min-h-[100dvh] w-full text-white selection:bg-amber-500/30 overflow-hidden font-light">
      {/* Immersive Background Art */}
      <ArtCanvas params={artParams} isUpdating={isUpdating} />

      {/* Atmospheric Overlay */}
      <div className={`fixed inset-0 transition-all duration-1000 pointer-events-none z-20 
        ${isUpdating ? 'bg-slate-950/60 backdrop-blur-[4px]' : 'bg-transparent'}
      `} />

      {/* Mobile-Friendly Control Toggle */}
      <button 
        onClick={() => setShowControls(!showControls)}
        className={`fixed top-safe mt-6 right-6 z-50 p-4 rounded-full backdrop-blur-3xl border border-white/10 flex items-center justify-center transition-all duration-500 hover:scale-105 active:scale-90 shadow-2xl
          ${showControls ? 'bg-amber-400 text-slate-950 scale-110 rotate-90' : 'bg-white/5 text-white/60'}
        `}
      >
        {showControls ? (
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" y1="21" x2="4" y2="14"></line><line x1="4" y1="10" x2="4" y2="3"></line><line x1="12" y1="21" x2="12" y2="12"></line><line x1="12" y1="8" x2="12" y2="3"></line><line x1="20" y1="21" x2="20" y2="16"></line><line x1="20" y1="12" x2="20" y2="3"></line><line x1="2" y1="14" x2="6" y2="14"></line><line x1="10" y1="8" x2="14" y2="8"></line><line x1="18" y1="16" x2="22" y2="16"></line></svg>
        )}
      </button>

      {/* Control Sidebar - Responsive Width */}
      <aside className={`fixed right-0 top-0 bottom-0 z-40 w-full sm:w-80 p-8 pt-24 flex flex-col gap-8 bg-slate-950/60 sm:bg-slate-950/40 backdrop-blur-2xl border-l border-white/5 transition-all duration-700 ease-in-out shadow-2xl overflow-y-auto custom-scrollbar
        ${showControls ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}
      `}>
        <div className="flex justify-between items-center mb-2">
          <span className="text-[10px] uppercase tracking-[0.4em] font-black text-amber-400">Parameter Matrix</span>
          <button 
            onClick={handleReset}
            className="p-3 bg-white/5 hover:bg-white/10 rounded-full transition-colors group active:scale-90"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white/40 group-hover:text-white/80"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
          </button>
        </div>

        {/* Geometry Segment */}
        <div className="space-y-4">
          <span className="text-[10px] uppercase tracking-widest text-white/50 font-bold">Geometry</span>
          <div className="grid grid-cols-2 gap-2">
            {shapes.map((s) => (
              <button
                key={s}
                onClick={() => setShape(s)}
                className={`py-3 rounded-2xl text-[12px] transition-all duration-300 capitalize border ${
                  artParams.shape === s 
                    ? 'bg-amber-400 text-slate-950 border-amber-400 font-bold shadow-lg' 
                    : 'bg-white/5 text-white/40 border-white/5 active:bg-white/10'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Kinetics Segment */}
        <div className="space-y-4">
          <span className="text-[10px] uppercase tracking-widest text-white/50 font-bold">Kinetic Pattern</span>
          <div className="grid grid-cols-2 gap-2">
            {motions.map((m) => (
              <button
                key={m}
                onClick={() => setMotionType(m)}
                className={`py-3 rounded-2xl text-[12px] transition-all duration-300 capitalize border ${
                  artParams.motionType === m 
                    ? 'bg-amber-400 text-slate-950 border-amber-400 font-bold shadow-lg' 
                    : 'bg-white/5 text-white/40 border-white/5 active:bg-white/10'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Chromatic Palette */}
        <div className="space-y-4">
          <span className="text-[10px] uppercase tracking-widest text-white/50 font-bold">Chromatic Spectrum</span>
          <div className="grid grid-cols-3 gap-3 p-4 bg-white/5 rounded-3xl border border-white/5">
            {(['primaryColor', 'secondaryColor', 'accentColor'] as const).map((key) => (
              <div key={key} className="flex flex-col items-center gap-3">
                <input
                  type="color"
                  value={artParams[key]}
                  onChange={(e) => setColor(key, e.target.value)}
                  className="w-full h-14 rounded-xl cursor-pointer bg-transparent border-none appearance-none [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-xl [&::-webkit-color-swatch]:border-none shadow-xl"
                />
                <span className="text-[9px] uppercase tracking-[0.2em] text-white/30 font-bold">{key.slice(0, 3)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Velocity Control */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-[10px] uppercase tracking-widest text-white/50 font-bold">Velocity</span>
            <span className="text-[10px] font-mono text-amber-400 font-bold">{artParams.speed.toFixed(1)}x</span>
          </div>
          <div className="p-6 bg-white/5 rounded-3xl border border-white/5">
            <input
              type="range"
              min="0.2"
              max="6.0"
              step="0.1"
              value={artParams.speed}
              onChange={(e) => setSpeed(parseFloat(e.target.value))}
              className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-amber-400"
            />
          </div>
        </div>

        <div className="mt-auto py-8 text-[10px] text-white/20 uppercase tracking-[0.5em] font-black text-center border-t border-white/5">
          {artParams.particleCount} Active Nodes
        </div>
      </aside>

      {/* Main UI Layer */}
      <div className="relative z-30 h-full flex flex-col justify-between p-6 sm:p-12 lg:p-20 overflow-hidden">
        
        {/* Responsive Header */}
        <header className={`max-w-2xl transition-all duration-1000 mt-12 sm:mt-0 
          ${isUpdating ? 'opacity-20 blur-md scale-95' : 'opacity-100 animate-in fade-in slide-in-from-top duration-1000'}
        `}>
          <div className="mb-4 sm:mb-6">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tighter uppercase drop-shadow-[0_0_20px_rgba(251,191,36,0.3)] select-none">
              <span className="bg-clip-text text-transparent bg-gradient-to-b from-amber-200 via-yellow-400 to-amber-600">
                Fira Mood
              </span>
            </h1>
          </div>
          
          <div className="flex items-center gap-4 mb-6 sm:mb-8">
            <div className="h-[2px] w-8 sm:w-12 bg-gradient-to-r from-amber-500 to-transparent"></div>
            <h2 className="text-lg sm:text-xl md:text-2xl font-light tracking-wide text-white/80 italic line-clamp-1">
              {artParams.feelingTitle}
            </h2>
          </div>
          
          <p className="text-sm sm:text-base text-white/40 font-light max-w-md leading-relaxed border-l-2 border-white/10 pl-6 line-clamp-3 sm:line-clamp-none">
            {artParams.description}
          </p>
        </header>

        {/* Loading / Syncing HUD */}
        {isUpdating && (
          <div className="absolute inset-0 flex flex-col items-center justify-center animate-in fade-in zoom-in duration-700 p-6 text-center">
            <div className="relative">
              <div className="absolute inset-0 -m-8 sm:-m-12 rounded-full border border-yellow-500/10 animate-[ping_4s_infinite] opacity-20" />
              <div className="text-center">
                <svg className="animate-spin h-12 w-12 sm:h-16 sm:w-16 text-amber-400/80 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-10" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"></circle>
                  <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <h2 className="mt-8 sm:mt-12 text-2xl sm:text-3xl font-light tracking-[0.4em] uppercase text-amber-50/90 animate-pulse">
                  {loadingMessage}
                </h2>
                <p className="mt-4 text-[10px] tracking-[0.6em] font-black text-amber-400/30 uppercase">Neural Processing</p>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Interaction Controls */}
        <div className={`mt-auto flex flex-col transition-all duration-1000 pb-safe
          ${isUpdating ? 'opacity-100 scale-105 transform -translate-y-8 sm:-translate-y-12' : 'animate-in fade-in slide-in-from-bottom duration-1000'}
        `}>
          
          {/* Tag Cloud - Horizontal scroll on mobile */}
          <div className={`w-full max-w-3xl transition-all duration-700 mb-6 sm:mb-8 
            ${isUpdating ? 'opacity-0 scale-95 pointer-events-none' : 'opacity-100'}
          `}>
            <div className="flex items-center justify-between mb-4 px-2">
               <span className="text-[9px] uppercase tracking-[0.4em] font-black text-white/20">Preset Resonances</span>
            </div>
            <div className="flex flex-nowrap sm:flex-wrap gap-2 overflow-x-auto pb-4 sm:pb-0 no-scrollbar px-2 sm:px-0">
              {MOOD_SUGGESTIONS.map(mood => (
                <button
                  key={mood}
                  onClick={() => handleMoodClick(mood)}
                  className="whitespace-nowrap px-6 py-2 rounded-full bg-white/5 active:bg-amber-400/30 border border-white/5 text-[11px] font-bold tracking-wider transition-all active:scale-90 text-white/40 hover:text-amber-100 hover:border-amber-400/20"
                >
                  {mood}
                </button>
              ))}
            </div>
          </div>

          {/* Persistent Describe Input */}
          <form 
            onSubmit={handleFeelingSubmit}
            className={`w-full max-w-4xl group relative transition-all duration-700 px-2 sm:px-0 
              ${isUpdating ? 'scale-105' : ''}
            `}
          >
            <div className={`relative overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] transition-all duration-700 flex flex-col sm:flex-row
              ${isUpdating ? 'shadow-[0_0_80px_rgba(251,191,36,0.2)] ring-2 ring-amber-400/40 bg-white/10' : 'bg-white/5 backdrop-blur-3xl border-2 border-white/10 group-focus-within:border-amber-400/30'}
            `}>
              {isUpdating && (
                <div className="absolute inset-0 z-0 bg-gradient-to-r from-transparent via-amber-400/10 to-transparent -translate-x-full animate-[shimmer_1.5s_infinite] pointer-events-none" />
              )}
              
              <input
                type="text"
                value={feeling}
                onChange={(e) => setFeeling(e.target.value)}
                placeholder="Describe your current state..."
                className={`flex-1 relative z-10 bg-transparent transition-all duration-700 outline-none px-8 sm:px-10 py-6 sm:py-9 text-xl sm:text-2xl font-light placeholder:text-white/10
                  ${isUpdating ? 'text-white/10 blur-[4px]' : 'text-white'}
                `}
                disabled={isUpdating}
              />
              
              <button
                type="submit"
                disabled={isUpdating || !feeling.trim()}
                className={`relative sm:absolute right-3 top-3 bottom-3 z-20 px-10 sm:px-12 py-4 sm:py-0 rounded-[1.5rem] sm:rounded-[2rem] font-black uppercase tracking-[0.3em] text-[12px] transition-all duration-500 m-2 sm:m-0
                  ${isUpdating 
                    ? 'bg-transparent text-white/0 cursor-not-allowed opacity-0' 
                    : 'bg-white text-slate-950 active:bg-amber-400 active:scale-95 disabled:opacity-0 hover:bg-amber-50'}
                `}
              >
                Sync
              </button>
            </div>
            
            {error && (
              <p className="mt-5 text-red-400/70 text-[11px] font-bold px-10 animate-pulse tracking-widest uppercase">
                {error}
              </p>
            )}
          </form>
        </div>
      </div>

      {/* Frame Aesthetic */}
      <div className="fixed top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-500/10 to-transparent z-50 pointer-events-none" />
      <div className="fixed bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-500/10 to-transparent z-50 pointer-events-none" />

      <style>{`
        @keyframes shimmer {
          100% { transform: translateX(100%); }
        }
        
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        
        input[type="range"]::-webkit-slider-thumb {
          height: 24px;
          width: 24px;
          border-radius: 50%;
          background: #fbbf24;
          cursor: pointer;
          appearance: none;
          margin-top: -8px;
          box-shadow: 0 0 20px rgba(251, 191, 36, 0.4);
          border: 4px solid #0f172a;
        }

        .top-safe { top: env(safe-area-inset-top, 0); }
        .pb-safe { padding-bottom: calc(env(safe-area-inset-bottom, 0) + 1.5rem); }
      `}</style>
    </div>
  );
}

export default App;

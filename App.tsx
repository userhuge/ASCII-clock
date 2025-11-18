import React, { useState, useEffect, useCallback } from 'react';
import { generateAsciiClock } from './services/geminiService';
import { ClockData, GenerationStatus } from './types';
import { AsciiDisplay } from './components/AsciiDisplay';
import { Clock, RefreshCw, Copy, Check, Terminal, Watch } from 'lucide-react';

const App: React.FC = () => {
  const [status, setStatus] = useState<GenerationStatus>(GenerationStatus.IDLE);
  const [data, setData] = useState<ClockData | null>(null);
  const [copied, setCopied] = useState(false);
  const [customTime, setCustomTime] = useState<string>('');

  const fetchData = useCallback(async (overrideTime?: string) => {
    setStatus(GenerationStatus.LOADING);
    try {
      // Use the override if provided (for manual triggers), otherwise use state
      const timeToUse = overrideTime !== undefined ? overrideTime : customTime;
      const result = await generateAsciiClock(timeToUse);
      setData(result);
      setStatus(GenerationStatus.SUCCESS);
    } catch (e) {
      console.error(e);
      setStatus(GenerationStatus.ERROR);
    }
  }, [customTime]);

  // Initial load - random time
  useEffect(() => {
    fetchData('');
  }, []);

  const handleCopy = () => {
    if (data?.art) {
      navigator.clipboard.writeText(data.art);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-terminal-bg text-terminal-text font-sans selection:bg-terminal-accent selection:text-white flex flex-col">
      
      {/* Header */}
      <header className="border-b border-terminal-dim/20 bg-terminal-bg/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-terminal-card rounded-md border border-terminal-dim/30">
              <Terminal size={20} className="text-terminal-green" />
            </div>
            <h1 className="font-mono font-bold text-lg tracking-tight">
              CHRONOS_<span className="text-terminal-green">ASCII</span>
            </h1>
          </div>
          <div className="text-xs font-mono text-terminal-dim hidden sm:block">
            v2.0.0 // LOCAL_MODE
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl mx-auto px-4 py-8 w-full flex flex-col gap-6">
        
        {/* Controls Section */}
        <section className="bg-terminal-card border border-terminal-dim/20 rounded-lg p-4 md:p-6 flex flex-col md:flex-row items-center justify-between gap-4 shadow-lg">
           <div className="flex items-center gap-4 w-full md:w-auto">
             <div className="bg-terminal-bg p-3 rounded-full border border-terminal-dim/20 text-terminal-accent">
                <Watch size={24} />
             </div>
             <div>
               <h2 className="text-white font-bold text-lg">Time Configuration</h2>
               <p className="text-xs text-terminal-dim">Enter a time or leave empty for random.</p>
             </div>
           </div>

           <div className="flex items-center gap-2 w-full md:w-auto bg-terminal-bg p-2 rounded border border-terminal-dim/30 focus-within:border-terminal-accent transition-colors">
              <label htmlFor="timeInput" className="pl-2 text-xs font-mono text-terminal-dim uppercase">Set_Time:</label>
              <input 
                id="timeInput"
                type="time" 
                value={customTime}
                onChange={(e) => setCustomTime(e.target.value)}
                className="bg-transparent text-terminal-green font-mono font-bold text-lg outline-none w-full md:w-auto"
              />
           </div>
        </section>

        {/* Display Area */}
        <section className="flex flex-col gap-4">
          <AsciiDisplay 
            art={data?.art || ''} 
            isLoading={status === GenerationStatus.LOADING} 
          />

          {/* Meta Data Card */}
          {status === GenerationStatus.SUCCESS && data && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              <div className="md:col-span-2 bg-terminal-card border border-terminal-dim/20 rounded-lg p-4 flex flex-col gap-2">
                <div className="text-xs font-mono text-terminal-dim uppercase tracking-wider">Engine Output</div>
                <p className="text-sm text-terminal-text italic">"{data.reason}"</p>
              </div>

              <div className="bg-terminal-card border border-terminal-dim/20 rounded-lg p-4 flex flex-col justify-between gap-2">
                <div className="text-xs font-mono text-terminal-dim uppercase tracking-wider">Rendered Time</div>
                <div className="flex items-center gap-2 text-terminal-accent font-mono text-xl font-bold">
                  <Clock size={20} />
                  {data.time}
                </div>
              </div>

            </div>
          )}
        </section>

        {/* Action Bar */}
        <section className="fixed bottom-6 left-0 right-0 px-4 pointer-events-none z-40">
          <div className="max-w-xl mx-auto bg-terminal-card/90 backdrop-blur border border-terminal-dim/30 p-2 rounded-full shadow-2xl flex items-center justify-between pointer-events-auto">
            
            <button
              onClick={() => fetchData()}
              disabled={status === GenerationStatus.LOADING}
              className="flex items-center gap-2 px-6 py-3 rounded-full bg-terminal-green hover:bg-green-500 text-terminal-bg font-bold text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw 
                size={18} 
                className={status === GenerationStatus.LOADING ? "animate-spin" : ""} 
              />
              <span className="hidden sm:inline">GENERATE</span>
              <span className="sm:hidden">GO</span>
            </button>

            <div className="h-6 w-px bg-terminal-dim/20 mx-2"></div>

            <button
              onClick={handleCopy}
              disabled={!data || status === GenerationStatus.LOADING}
              className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm transition-all ${
                copied 
                  ? "bg-terminal-accent text-white" 
                  : "bg-terminal-bg hover:bg-terminal-dim/10 text-terminal-text"
              }`}
            >
              {copied ? <Check size={18} /> : <Copy size={18} />}
              <span className="hidden sm:inline">{copied ? "COPIED!" : "COPY_ASCII"}</span>
              <span className="sm:hidden">{copied ? "OK" : "COPY"}</span>
            </button>

          </div>
        </section>

      </main>
    </div>
  );
};

export default App;

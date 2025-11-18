import React, { useRef, useEffect } from 'react';

interface AsciiDisplayProps {
  art: string;
  isLoading: boolean;
}

export const AsciiDisplay: React.FC<AsciiDisplayProps> = ({ art, isLoading }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = 0;
    }
  }, [art]);

  if (isLoading) {
    return (
      <div className="w-full h-64 md:h-96 flex items-center justify-center bg-terminal-card rounded-lg border border-terminal-dim/20 font-mono text-terminal-green/50 animate-pulse">
        <div className="text-center space-y-2">
          <p>GENERATING_FLUX_CAPACITOR...</p>
          <p className="text-xs">[====================]</p>
        </div>
      </div>
    );
  }

  if (!art) {
     return (
      <div className="w-full h-64 md:h-96 flex items-center justify-center bg-terminal-card rounded-lg border border-terminal-dim/20 font-mono text-terminal-dim">
        <p>NO_SIGNAL</p>
      </div>
    );
  }

  return (
    <div 
      className="relative group w-full bg-terminal-card rounded-lg border border-terminal-dim/20 shadow-2xl overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-full h-6 bg-gradient-to-b from-terminal-bg/50 to-transparent pointer-events-none z-10" />
      
      <div 
        ref={containerRef}
        className="ascii-scroll w-full overflow-x-auto overflow-y-hidden p-6 md:p-10 flex justify-center items-center bg-terminal-card min-h-[300px]"
      >
        <pre className="font-mono text-xs md:text-sm leading-[1.1] md:leading-tight text-terminal-green whitespace-pre select-text selection:bg-terminal-green selection:text-terminal-bg">
          {art}
        </pre>
      </div>

      <div className="absolute bottom-2 right-2 text-[10px] text-terminal-dim opacity-50">
        RENDER_MODE: ASCII_8BIT
      </div>
    </div>
  );
};
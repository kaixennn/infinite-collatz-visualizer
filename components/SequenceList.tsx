
import React, { useState, useEffect, useRef } from 'react';
import { CollatzStep } from '../types';

interface SequenceListProps {
  steps: CollatzStep[];
  currentStepIndex: number;
}

const SequenceList: React.FC<SequenceListProps> = ({ steps, currentStepIndex }) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  // Auto-scroll to current step
  useEffect(() => {
    if (listRef.current) {
      const activeItem = listRef.current.querySelector(`[data-step="${currentStepIndex}"]`);
      if (activeItem) {
        activeItem.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [currentStepIndex]);

  return (
    <div className="flex flex-col h-full w-80 bg-slate-900/40 backdrop-blur-2xl border-l border-slate-800/50 shadow-2xl overflow-hidden">
      <div className="p-4 border-b border-slate-800/50 bg-slate-900/60">
        <h2 className="text-[10px] text-slate-500 font-black uppercase tracking-[0.2em] mb-1">Sequence Log</h2>
        <div className="flex justify-between items-center">
          <span className="text-xs font-bold text-white">Full Iteration Path</span>
          <span className="text-[10px] bg-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded-full border border-indigo-500/30">
            {steps.length} Steps
          </span>
        </div>
      </div>
      
      <div ref={listRef} className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
        {steps.map((step, idx) => {
          const isActive = idx === currentStepIndex;
          const isSpawning = idx > currentStepIndex;
          const isUp = step.value > (step.prevValue || 0n);

          return (
            <div
              key={idx}
              data-step={idx}
              className={`group relative p-3 border-b border-slate-800/30 transition-all duration-300 hover:bg-slate-800/30 ${
                isActive ? 'bg-indigo-500/10 border-l-2 border-l-indigo-500' : ''
              } ${isSpawning ? 'opacity-30' : 'opacity-100'}`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className={`text-[9px] font-black tracking-tighter ${isActive ? 'text-indigo-400' : 'text-slate-600'}`}>
                  STEP {step.step}
                </span>
                <button
                  onClick={() => copyToClipboard(step.value.toString(), idx)}
                  className={`opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-slate-700 transition-all text-[10px] font-bold ${
                    copiedIndex === idx ? 'text-emerald-400 opacity-100' : 'text-slate-400'
                  }`}
                >
                  {copiedIndex === idx ? 'COPIED!' : 'COPY'}
                </button>
              </div>
              
              <div className="flex items-start gap-2">
                <div className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${
                  idx === 0 ? 'bg-white' : (isUp ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 'bg-sky-500 shadow-[0_0_8px_rgba(14,165,233,0.5)]')
                }`} />
                <div className="font-mono text-[11px] leading-relaxed break-all text-slate-200 selection:bg-indigo-500/30">
                  {step.value.toString()}
                </div>
              </div>

              {isActive && (
                <div className="absolute right-2 bottom-2 animate-pulse text-[8px] font-bold text-indigo-500 uppercase">
                  Current
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SequenceList;

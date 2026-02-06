
import React, { useState, useEffect } from 'react';
import { SequenceData } from './types';
import { calculateSequence } from './services/collatz';
import GraphCanvas from './components/GraphCanvas';
import SequenceList from './components/SequenceList';

const DEFAULT_INPUT = "27";

const App: React.FC = () => {
  const [inputValue, setInputValue] = useState(DEFAULT_INPUT);
  const [data, setData] = useState<SequenceData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  const runVisualizer = (input: string) => {
    // Allow optional leading minus sign followed by digits
    if (!/^-?\d+$/.test(input)) {
      setError("Please enter a valid integer.");
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setCurrentStepIndex(0);
    
    setTimeout(() => {
      try {
        const result = calculateSequence(input, 1500);
        setData(result);
        setIsLoading(false);
      } catch (err) {
        setError("Error calculating sequence. Check your input.");
        setIsLoading(false);
      }
    }, 10);
  };

  useEffect(() => {
    runVisualizer(DEFAULT_INPUT);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runVisualizer(inputValue);
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-950 text-slate-100 font-sans">
      <header className="flex flex-col md:flex-row items-center justify-between px-6 py-4 bg-slate-900 border-b border-slate-800 shadow-2xl z-10">
        <div className="flex items-center gap-4 mb-4 md:mb-0">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
            <div className="relative w-12 h-12 bg-slate-900 rounded-lg flex items-center justify-center font-black text-2xl text-indigo-400 border border-indigo-500/30">
              3n
            </div>
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              COLLATZ TREE
            </h1>
            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-[0.2em]">The Hailstone Sequence</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-96">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-mono placeholder-slate-700 shadow-inner"
              placeholder="Enter a huge integer (positive or negative)..."
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white px-8 py-3 rounded-lg font-bold transition-all flex items-center gap-2 whitespace-nowrap shadow-lg shadow-indigo-600/20 active:scale-95"
          >
            {isLoading ? (
              <span className="animate-spin h-5 w-5 border-3 border-white/20 border-t-white rounded-full"></span>
            ) : "GROW"}
          </button>
        </form>
      </header>

      <main className="flex-1 relative overflow-hidden flex flex-col">
        {error && (
          <div className="absolute top-6 left-1/2 -translate-x-1/2 z-20 animate-bounce">
            <div className="bg-red-500/20 border border-red-500/50 backdrop-blur-xl text-red-200 px-6 py-3 rounded-xl text-sm font-medium shadow-2xl">
              {error}
            </div>
          </div>
        )}

        {data ? (
          <div className="flex flex-col h-full">
            <div className="flex-1 flex overflow-hidden">
              <div className="flex-1 relative">
                <GraphCanvas 
                  data={data} 
                  onProgressUpdate={(count) => setCurrentStepIndex(count)} 
                />
              </div>
              <SequenceList steps={data.steps} currentStepIndex={currentStepIndex} />
            </div>
            
            <footer className="bg-slate-900/80 backdrop-blur-xl border-t border-slate-800/50 p-4 flex flex-wrap gap-8 justify-center items-center shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-1">Total Steps</span>
                <span className="font-mono text-xl text-indigo-400 font-bold">{data.steps.length - 1}</span>
              </div>
              <div className="h-10 w-[1px] bg-slate-800 hidden md:block"></div>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-1">Peak Magnitude</span>
                <span className="font-mono text-xl text-sky-400 font-bold">10<sup>{data.maxLog.toFixed(1)}</sup></span>
              </div>
              <div className="h-10 w-[1px] bg-slate-800 hidden md:block"></div>
              <div className="flex flex-col max-w-[300px] md:max-w-lg">
                <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-1">Highest Point (Abs)</span>
                <span className="font-mono text-sm text-pink-400 truncate font-bold" title={data.maxVal.toString()}>
                  {data.maxVal.toString().length > 20 
                    ? `${data.maxVal.toString().substring(0, 15)}... (${data.maxVal.toString().length} digits)` 
                    : data.maxVal.toString()}
                </span>
              </div>
            </footer>
          </div>
        ) : (
          <div className="h-full w-full flex items-center justify-center text-slate-700 flex-col gap-6">
            <div className="text-8xl font-black opacity-10 select-none animate-pulse">3n + 1</div>
            <p className="text-xl font-medium text-slate-600 tracking-wide">Enter a seed to generate the hailstone tree</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;

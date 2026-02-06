
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { SequenceData, ViewState, CollatzStep } from '../types';

interface GraphCanvasProps {
  data: SequenceData;
  onProgressUpdate?: (count: number) => void;
}

const GraphCanvas: React.FC<GraphCanvasProps> = ({ data, onProgressUpdate }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<number>(null);
  
  const [view, setView] = useState<ViewState>({ zoom: 0.4, offsetX: 0, offsetY: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [lastMouse, setLastMouse] = useState({ x: 0, y: 0 });
  
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  const nodesRef = useRef<CollatzStep[]>([]);
  const animationProgressRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const lastReportedCount = useRef<number>(-1);

  useEffect(() => {
    const canvas = canvasRef.current;
    const centerX = (canvas?.width || 800) / 2;
    const centerY = (canvas?.height || 600) / 2;
    
    nodesRef.current = data.steps.map((step) => ({
      ...step,
      x: centerX + (step.targetX || 0),
      y: centerY + (step.targetY || 0),
    }));
    
    animationProgressRef.current = 0;
    lastReportedCount.current = -1;
    setView({ zoom: 0.35, offsetX: -centerX * 0.4, offsetY: 0 });
    setIsFollowing(true);
  }, [data]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        setIsFollowing(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const draw = useCallback((time: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const deltaTime = lastTimeRef.current ? time - lastTimeRef.current : 0;
    lastTimeRef.current = time;

    const growthRate = 0.05; 
    animationProgressRef.current = Math.min(nodesRef.current.length, animationProgressRef.current + deltaTime * growthRate);
    
    const visibleCount = Math.floor(animationProgressRef.current);
    const partialProgress = animationProgressRef.current % 1;

    // Notify parent if step changed
    if (visibleCount !== lastReportedCount.current) {
      lastReportedCount.current = visibleCount;
      onProgressUpdate?.(visibleCount);
    }

    const { width, height } = canvas;
    const nodes = nodesRef.current;

    if (isFollowing && nodes.length > 0) {
      const activeIdx = Math.min(visibleCount, nodes.length - 1);
      const activeNode = nodes[activeIdx];
      
      const targetOffsetX = -(activeNode.x! - width / 2) * view.zoom;
      const targetOffsetY = -(activeNode.y! - height / 2) * view.zoom;

      setView(v => ({
        ...v,
        offsetX: v.offsetX + (targetOffsetX - v.offsetX) * 0.1,
        offsetY: v.offsetY + (targetOffsetY - v.offsetY) * 0.1,
      }));
    }

    const { zoom, offsetX, offsetY } = view;

    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, width, height);

    // Draw grid
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    const gridSize = 100 * zoom;
    ctx.beginPath();
    for (let x = (offsetX % gridSize); x < width; x += gridSize) {
      ctx.moveTo(x, 0); ctx.lineTo(x, height);
    }
    for (let y = (offsetY % gridSize); y < height; y += gridSize) {
      ctx.moveTo(0, y); ctx.lineTo(width, y);
    }
    ctx.stroke();

    ctx.save();
    ctx.translate(width / 2 + offsetX, height / 2 + offsetY);
    ctx.scale(zoom, zoom);
    ctx.translate(-width / 2, -height / 2);

    // Draw Zigzag Edges
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    for (let i = 1; i < visibleCount; i++) {
      const start = nodes[i - 1];
      const end = nodes[i];
      
      const isUp = end.value > start.value;
      const gradient = ctx.createLinearGradient(start.x!, start.y!, end.x!, end.y!);
      gradient.addColorStop(0, start.value > (nodes[i-2]?.value || 0n) ? 'rgba(239, 68, 68, 0.6)' : 'rgba(14, 165, 233, 0.6)');
      gradient.addColorStop(1, isUp ? 'rgba(239, 68, 68, 0.8)' : 'rgba(14, 165, 233, 0.8)');

      ctx.beginPath();
      ctx.moveTo(start.x!, start.y!);
      ctx.lineTo(end.x!, end.y!);
      ctx.strokeStyle = gradient;
      ctx.stroke();

      if (zoom > 0.8) {
        ctx.save();
        ctx.translate((start.x! + end.x!) / 2, (start.y! + end.y!) / 2);
        ctx.rotate(Math.atan2(end.y! - start.y!, end.x! - start.x!));
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(isUp ? '×3+1' : '÷2', 0, -10);
        ctx.restore();
      }
    }

    if (visibleCount > 0 && visibleCount < nodes.length) {
        const start = nodes[visibleCount - 1];
        const end = nodes[visibleCount];
        const midX = start.x! + (end.x! - start.x!) * partialProgress;
        const midY = start.y! + (end.y! - start.y!) * partialProgress;
        
        ctx.beginPath();
        ctx.moveTo(start.x!, start.y!);
        ctx.lineTo(midX, midY);
        ctx.strokeStyle = (end.value > start.value) ? 'rgba(239, 68, 68, 0.4)' : 'rgba(14, 165, 233, 0.4)';
        ctx.stroke();
    }

    // Draw Zigzag Nodes
    for (let i = 0; i <= visibleCount; i++) {
      if (i >= nodes.length) break;
      const node = nodes[i];
      const isHovered = hoveredStep === node.step;
      
      let growthFactor = 1.0;
      if (i === visibleCount) {
        growthFactor = partialProgress;
      }
      
      const radius = (isHovered ? 16 : 8) * (0.8 + 0.2 * growthFactor);
      const color = node.step === 0 ? '#ffffff' : (node.value > (nodes[i-1]?.value || 0n) ? '#ef4444' : '#0ea5e9');
      const pulse = 1 + Math.sin(time / 200 + i) * 0.1;
      
      ctx.globalAlpha = (isHovered ? 0.6 : 0.4) * growthFactor;
      ctx.fillStyle = color;
      ctx.beginPath();
      const glowScale = isHovered ? 3.5 : 2.5;
      ctx.arc(node.x!, node.y!, radius * glowScale * pulse, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.globalAlpha = 1.0 * growthFactor;
      ctx.fillStyle = '#020617';
      if (isHovered) {
        ctx.shadowBlur = 20;
        ctx.shadowColor = color;
      }
      ctx.beginPath();
      ctx.arc(node.x!, node.y!, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      
      ctx.lineWidth = isHovered ? 5 : 3;
      ctx.strokeStyle = color;
      ctx.stroke();

      if (zoom > 0.6 && growthFactor > 0.5) {
        ctx.fillStyle = color;
        ctx.font = `bold ${isHovered ? 12 : 8}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(node.step.toString(), node.x!, node.y!);
      }

      if (isHovered) {
        const screenX = width / 2 + offsetX + (node.x! - width / 2) * zoom;
        const screenY = height / 2 + offsetY + (node.y! - height / 2) * zoom;
        setTooltipPos({ x: screenX, y: screenY });
      }
    }

    ctx.restore();
    requestRef.current = requestAnimationFrame(draw);
  }, [view, hoveredStep, isFollowing, onProgressUpdate]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(draw);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [draw]);

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current && canvasRef.current) {
        canvasRef.current.width = containerRef.current.clientWidth;
        canvasRef.current.height = containerRef.current.clientHeight;
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const zoomSpeed = 0.15;
    const delta = e.deltaY > 0 ? -zoomSpeed : zoomSpeed;
    setView(v => ({ ...v, zoom: Math.max(0.01, v.zoom * (1 + delta)) }));
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setLastMouse({ x: e.clientX, y: e.clientY });
    setIsFollowing(false);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    if (isDragging) {
      const dx = e.clientX - lastMouse.x;
      const dy = e.clientY - lastMouse.y;
      setView(v => ({ ...v, offsetX: v.offsetX + dx, offsetY: v.offsetY + dy }));
      setLastMouse({ x: e.clientX, y: e.clientY });
    }

    const { zoom, offsetX, offsetY, width, height } = { 
      ...view, 
      width: canvasRef.current!.width, 
      height: canvasRef.current!.height 
    };
    const worldX = (mouseX - (width / 2 + offsetX)) / zoom + width / 2;
    const worldY = (mouseY - (height / 2 + offsetY)) / zoom + height / 2;

    let foundStep = null;
    const visibleCount = Math.floor(animationProgressRef.current);
    for (let i = 0; i <= visibleCount; i++) {
      if (i >= nodesRef.current.length) break;
      const node = nodesRef.current[i];
      const dist = Math.sqrt(Math.pow(node.x! - worldX, 2) + Math.pow(node.y! - worldY, 2));
      if (dist < 20 / zoom) {
        foundStep = node.step;
        break;
      }
    }
    setHoveredStep(foundStep);
  };

  const hoveredNodeData = hoveredStep !== null ? nodesRef.current.find(n => n.step === hoveredStep) : null;

  return (
    <div 
      ref={containerRef} 
      className="relative w-full h-full cursor-grab active:cursor-grabbing overflow-hidden bg-slate-950"
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={() => setIsDragging(false)}
      onMouseLeave={() => { setIsDragging(false); setHoveredStep(null); }}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
      
      {hoveredNodeData && (
        <div 
          className="absolute z-50 pointer-events-none bg-slate-900/95 backdrop-blur-xl border border-slate-700 p-5 rounded-2xl shadow-2xl transition-all duration-75"
          style={{ 
            left: Math.min(window.innerWidth - 650, tooltipPos.x + 30), 
            top: tooltipPos.y - 120
          }}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className={`w-3 h-3 rounded-full ${hoveredNodeData.value > (hoveredNodeData.prevValue || 0n) ? 'bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.8)]' : 'bg-sky-500 shadow-[0_0_12px_rgba(14,165,233,0.8)]'}`} />
            <span className="text-xs text-indigo-400 font-black uppercase tracking-[0.2em]">Iteration {hoveredNodeData.step}</span>
          </div>
          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 mb-4">
             <div className="text-[10px] text-slate-500 font-bold uppercase mb-2">Operation</div>
             <div className="font-mono text-base text-white font-bold tracking-tight">{hoveredNodeData.operation}</div>
          </div>
          <div className="space-y-3">
            <div>
              <div className="text-[10px] text-slate-500 font-bold uppercase mb-1">Resulting Value</div>
              <div className="font-mono text-xs text-slate-300 break-all leading-relaxed bg-slate-950/30 p-2 rounded-lg border border-slate-800/30">
                {hoveredNodeData.value.toString()}
              </div>
            </div>
            <div className="flex justify-between items-center text-[10px] text-slate-500 font-bold uppercase pt-2 border-t border-slate-800">
               <span>Log10 Magnitude</span>
               <span className="text-slate-300">{hoveredNodeData.logValue.toFixed(4)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Header Stat Overlays */}
      <div className="absolute top-6 left-6 flex gap-4 pointer-events-none">
        <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/50 px-4 py-2 rounded-xl flex items-center gap-4 shadow-xl">
           <div className="flex flex-col">
              <span className="text-[9px] text-slate-500 font-black uppercase tracking-widest">Layout</span>
              <span className="text-xs font-bold text-white">Sawtooth Zigzag</span>
           </div>
           <div className="w-[1px] h-6 bg-slate-800"></div>
           <div className="flex flex-col">
              <span className="text-[9px] text-slate-500 font-black uppercase tracking-widest">Camera</span>
              <span className={`text-xs font-bold transition-colors ${isFollowing ? 'text-emerald-400' : 'text-slate-400'}`}>
                {isFollowing ? 'Tracking Node' : 'Free Camera'}
              </span>
           </div>
           <div className="w-[1px] h-6 bg-slate-800"></div>
           <div className="flex flex-col">
              <span className="text-[9px] text-slate-500 font-black uppercase tracking-widest">Toggle Follow</span>
              <span className="text-xs font-bold text-slate-300">Ctrl + E</span>
           </div>
        </div>
      </div>

      <div className="absolute bottom-6 left-6 pointer-events-none">
        <div className="bg-slate-900/60 backdrop-blur px-5 py-3 rounded-2xl text-[10px] text-slate-400 border border-slate-800/50 shadow-2xl space-y-2">
           <div className="flex items-center gap-3">
             <div className="w-2 h-2 rounded-full bg-red-500"></div>
             <span>Sharp Ascent: (3n + 1)</span>
           </div>
           <div className="flex items-center gap-3">
             <div className="w-2 h-2 rounded-full bg-sky-500"></div>
             <span>Steady Descent: (n / 2)</span>
           </div>
        </div>
      </div>
    </div>
  );
};

export default GraphCanvas;

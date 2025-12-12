import React, { useEffect, useState, useRef } from 'react';
import { KEYBOARD_LAYOUT } from '../constants';

interface VirtualKeyboardProps {
  activeKey?: string | null;
  isError?: boolean;
  showHands?: boolean;
  heatmapData?: Record<string, number>; 
  isBurning?: boolean; // New prop for Fire Mode
}

type FingerName = 'l-pinky' | 'l-ring' | 'l-middle' | 'l-index' | 'l-thumb' | 'r-thumb' | 'r-index' | 'r-middle' | 'r-ring' | 'r-pinky';

interface FingerTarget {
  x: number;
  y: number;
}

const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({ 
    activeKey = null, 
    isError = false, 
    showHands = true,
    heatmapData = null,
    isBurning = false
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [fingerTargets, setFingerTargets] = useState<Record<FingerName, FingerTarget | null>>({
    'l-pinky': null, 'l-ring': null, 'l-middle': null, 'l-index': null, 'l-thumb': null,
    'r-thumb': null, 'r-index': null, 'r-middle': null, 'r-ring': null, 'r-pinky': null
  });

  const getFingerForKey = (key: string): FingerName | null => {
    const k = key.toLowerCase();
    if (k === ' ') return 'r-thumb'; 
    if (['`', '1', 'q', 'a', 'z', 'shift', 'tab', 'caps lock'].includes(k)) return 'l-pinky';
    if (['2', 'w', 's', 'x'].includes(k)) return 'l-ring';
    if (['3', 'e', 'd', 'c'].includes(k)) return 'l-middle';
    if (['4', '5', 'r', 't', 'f', 'g', 'v', 'b'].includes(k)) return 'l-index';
    if (['6', '7', 'y', 'u', 'h', 'j', 'n', 'm'].includes(k)) return 'r-index';
    if (['8', 'i', 'k', ','].includes(k)) return 'r-middle';
    if (['9', 'o', 'l', '.'].includes(k)) return 'r-ring';
    if (['0', '-', '=', 'p', '[', ']', ';', "'", '/', 'enter', 'backspace', '\\'].includes(k)) return 'r-pinky';
    return null;
  };

  const updateFingerPositions = () => {
    if (!containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();
    const newTargets: Record<FingerName, FingerTarget | null> = { ...fingerTargets };

    const getCoords = (keyLabel: string): FingerTarget | null => {
        let selector = `[data-key="${keyLabel.toLowerCase()}"]`;
        if (keyLabel === '\\') selector = `[data-key="\\\\"]`;
        if (keyLabel === '"' || keyLabel === "'") selector = `[data-key="'"]`;
        const el = containerRef.current?.querySelector(selector);
        if (!el) return null;
        const rect = el.getBoundingClientRect();
        return {
            x: rect.left - containerRect.left + rect.width / 2,
            y: rect.top - containerRect.top + rect.height / 2
        };
    };

    const homeKeys: Record<FingerName, string> = {
        'l-pinky': 'a', 'l-ring': 's', 'l-middle': 'd', 'l-index': 'f', 'l-thumb': 'space',
        'r-thumb': 'space', 'r-index': 'j', 'r-middle': 'k', 'r-ring': 'l', 'r-pinky': ';'
    };

    (Object.keys(homeKeys) as FingerName[]).forEach(finger => {
        newTargets[finger] = getCoords(homeKeys[finger]);
    });

    if (activeKey && !heatmapData) {
        const finger = getFingerForKey(activeKey);
        const isShift = activeKey !== activeKey.toLowerCase() && activeKey.length === 1 && /^[A-Z]$/.test(activeKey);
        if (finger) {
            const targetCoords = getCoords(activeKey);
            if (targetCoords) newTargets[finger] = targetCoords;
        }
        if (isShift) {
             const activeHand = finger?.startsWith('l') ? 'left' : 'right';
             newTargets[activeHand === 'left' ? 'r-pinky' : 'l-pinky'] = getCoords('shift');
        }
    }
    setFingerTargets(newTargets);
  };

  useEffect(() => {
    updateFingerPositions();
    window.addEventListener('resize', updateFingerPositions);
    return () => window.removeEventListener('resize', updateFingerPositions);
  }, [activeKey, heatmapData]);


  // --- Render Helpers ---

  const getKeyStyle = (keyLabel: string) => {
    const lowerLabel = keyLabel.toLowerCase();

    // HEATMAP MODE
    if (heatmapData) {
        const maxErrors = Math.max(...Object.values(heatmapData), 1);
        const errors = heatmapData[lowerLabel] || 0;
        
        if (errors === 0) return 'bg-gray-800 text-gray-500 border-gray-700';

        const intensity = Math.min(errors / (maxErrors * 0.6), 1);
        if (intensity > 0.7) return 'bg-red-600 text-white border-red-500 shadow-[0_0_10px_rgba(220,38,38,0.5)]';
        if (intensity > 0.3) return 'bg-orange-500 text-white border-orange-400 shadow-[0_0_8px_rgba(249,115,22,0.5)]';
        return 'bg-yellow-500 text-black border-yellow-400';
    }

    // TYPING MODE
    const lowerActive = activeKey?.toLowerCase();
    let match = lowerLabel === lowerActive;
    if (keyLabel === 'Space' && activeKey === ' ') match = true;
    if (activeKey === '\n' && keyLabel === 'Enter') match = true;
    if (keyLabel === 'Shift' && activeKey && /^[A-Z]$/.test(activeKey)) match = true;

    if (match) {
      if (isError) return 'bg-red-600 text-white border-red-500 shadow-[0_0_15px_rgba(220,38,38,0.8)] scale-95';
      return 'bg-primary text-white border-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.6)] scale-95 ring-2 ring-indigo-400/50';
    }
    
    // Default Dark Theme Key Style
    return 'bg-slate-800 text-gray-300 border-slate-700 shadow-sm hover:bg-slate-700';
  };

  const getKeyWidth = (keyLabel: string) => {
    switch (keyLabel) {
      case 'Backspace': return 'w-[5.5rem]';
      case 'Tab': return 'w-[5rem]';
      case 'Caps Lock': return 'w-[5.5rem]';
      case 'Enter': return 'w-[6rem]';
      case 'Shift': return 'w-[7rem]';
      case 'Space': return 'w-[24rem]';
      default: return 'w-14';
    }
  };

  return (
    <div className={`relative inline-block mt-4 select-none w-full max-w-[960px] ${isBurning ? 'keyboard-on-fire' : ''}`} ref={containerRef}>
      <div className={`p-4 rounded-3xl border border-white/10 relative z-10 shadow-2xl transition-all duration-300 ${isBurning ? 'bg-black/80' : 'bg-slate-900/80 backdrop-blur-md'}`}>
        <div className="flex flex-col gap-2.5">
            {KEYBOARD_LAYOUT.map((row, rowIndex) => (
            <div key={rowIndex} className="flex gap-2.5 justify-center">
                {row.map((keyLabel, keyIndex) => {
                  const lowerKey = keyLabel.toLowerCase();
                  const errorCount = heatmapData ? (heatmapData[lowerKey] || 0) : 0;
                  
                  return (
                    <div
                        key={`${rowIndex}-${keyIndex}`}
                        data-key={lowerKey}
                        className={`
                        relative
                        h-14 flex items-center justify-center rounded-xl border-b-[3px] text-sm font-bold transition-all duration-150 key-cap
                        ${getKeyWidth(keyLabel)}
                        ${getKeyStyle(keyLabel)}
                        `}
                    >
                        {keyLabel === 'Space' ? '' : keyLabel}
                        {heatmapData && errorCount > 0 && (
                            <div className="absolute -top-3 -right-3 z-20">
                                <span className="bg-red-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full shadow-lg border-2 border-slate-900 flex items-center justify-center min-w-[1.4rem] h-[1.4rem]">
                                    {errorCount > 99 ? '99+' : errorCount}
                                </span>
                            </div>
                        )}
                    </div>
                  );
                })}
            </div>
            ))}
        </div>
      </div>

      {showHands && !heatmapData && (
          <div className="absolute inset-0 pointer-events-none z-20 overflow-visible">
            <svg width="100%" height="100%" className="overflow-visible">
                <HandOverlay targets={fingerTargets} />
            </svg>
          </div>
      )}
    </div>
  );
};

const HandOverlay = ({ targets }: { targets: Record<FingerName, FingerTarget | null> }) => {
    const renderFinger = (name: FingerName, color: string) => {
        const tip = targets[name];
        if (!tip) return null;
        const isThumb = name.includes('thumb');
        
        const baseY = 350; 
        let wristOffsetX = 0;
        if (name === 'l-pinky') wristOffsetX = -140;
        if (name === 'l-ring') wristOffsetX = -110;
        if (name === 'l-middle') wristOffsetX = -80;
        if (name === 'l-index') wristOffsetX = -50;
        if (name === 'l-thumb') wristOffsetX = -10;
        if (name === 'r-thumb') wristOffsetX = 10;
        if (name === 'r-index') wristOffsetX = 50;
        if (name === 'r-middle') wristOffsetX = 80;
        if (name === 'r-ring') wristOffsetX = 110;
        if (name === 'r-pinky') wristOffsetX = 140;

        const spaceCenter = targets['r-thumb']?.x || 480; 
        const wristX = spaceCenter + (name.startsWith('l') ? -120 : 120); 
        const knuckleX = wristX + (wristOffsetX * 0.8); 

        return (
            <g key={name} className="transition-all duration-150 ease-out">
                <line x1={knuckleX} y1={baseY} x2={tip.x} y2={tip.y} stroke={color} strokeWidth={isThumb ? 20 : 14} strokeLinecap="round" className="opacity-20" />
                <circle cx={tip.x} cy={tip.y} r={isThumb ? 12 : 10} fill={color} className="opacity-60" />
                <circle cx={knuckleX} cy={baseY} r={8} fill={color} className="opacity-10" />
            </g>
        );
    };

    return (
        <g>
            {renderFinger('l-pinky', '#f472b6')} {renderFinger('l-ring', '#38bdf8')} {renderFinger('l-middle', '#4ade80')} {renderFinger('l-index', '#fbbf24')} {renderFinger('l-thumb', '#fbbf24')}
            {renderFinger('r-thumb', '#fbbf24')} {renderFinger('r-index', '#fbbf24')} {renderFinger('r-middle', '#4ade80')} {renderFinger('r-ring', '#38bdf8')} {renderFinger('r-pinky', '#f472b6')}
        </g>
    );
};

export default VirtualKeyboard;

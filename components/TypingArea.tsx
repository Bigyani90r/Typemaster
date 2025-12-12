import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Lesson, LessonResult, AppSettings } from '../types';
import VirtualKeyboard from './VirtualKeyboard';
import { audioManager } from '../utils/audioManager';

interface TypingAreaProps {
  lesson: Lesson;
  settings: AppSettings;
  onComplete: (result: LessonResult) => void;
  onExit: () => void;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
}

const TypingArea: React.FC<TypingAreaProps> = ({ lesson, settings, onComplete, onExit, setSettings }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [mistakeIndex, setMistakeIndex] = useState<number | null>(null);
  const [errors, setErrors] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [showHands, setShowHands] = useState(true);
  const [showKeyboard, setShowKeyboard] = useState(true);
  
  // Flow State
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [wordsTyped, setWordsTyped] = useState(0); 
  
  // Pacer
  const targetWPM = 40;
  const [targetIndex, setTargetIndex] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const activeWordRef = useRef<HTMLDivElement>(null);
  const missedKeysRef = useRef<Record<string, number>>({});
  const pacerIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    audioManager.setEnabled(settings.soundEnabled);
  }, [settings.soundEnabled]);

  useEffect(() => {
    setCurrentIndex(0);
    setMistakeIndex(null);
    setErrors(0);
    setStartTime(null);
    setCombo(0);
    setMaxCombo(0);
    setWordsTyped(0);
    setTargetIndex(0);
    missedKeysRef.current = {}; 
    inputRef.current?.focus();
    if (pacerIntervalRef.current) clearInterval(pacerIntervalRef.current);
  }, [lesson]);

  // Pacer Logic
  useEffect(() => {
    if (startTime) {
        const charsPerSecond = (targetWPM * 5) / 60;
        const intervalMs = 1000 / charsPerSecond;

        pacerIntervalRef.current = window.setInterval(() => {
            setTargetIndex(prev => {
                if (prev < lesson.content.length) return prev + 1;
                return prev;
            });
        }, intervalMs);
    }
    return () => {
        if (pacerIntervalRef.current) clearInterval(pacerIntervalRef.current);
    };
  }, [startTime, lesson.content.length]);

  useEffect(() => {
    if (activeWordRef.current) {
      activeWordRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [currentIndex]);

  useEffect(() => {
    const focusInterval = setInterval(() => {
        if (document.activeElement !== inputRef.current) {
            inputRef.current?.focus();
        }
    }, 1000);
    return () => clearInterval(focusInterval);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.target.value = '';
  };

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === ' ') e.preventDefault();
    if (['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab'].includes(e.key)) return;

    if (!startTime) setStartTime(Date.now());

    const targetChar = lesson.content[currentIndex];
    const inputKey = e.key === 'Enter' ? '\n' : e.key;

    if (inputKey === targetChar) {
      audioManager.playClick();
      setMistakeIndex(null);
      
      const newCombo = combo + 1;
      setCombo(newCombo);
      if (newCombo > maxCombo) setMaxCombo(newCombo);

      // Increment words typed accurately if space
      if (inputKey === ' ' || currentIndex === lesson.content.length - 1) {
          setWordsTyped(prev => prev + 1);
      }

      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);

      if (nextIndex === lesson.content.length) {
        audioManager.playSuccess();
        finishLesson(newCombo);
      }

    } else {
      if (mistakeIndex === null) {
        audioManager.playError();
        setErrors(prev => prev + 1);
        setMistakeIndex(currentIndex);
        setCombo(0); 
        setWordsTyped(0); 
        
        const char = lesson.content[currentIndex];
        // KEY FIX: Normalize to lowercase so heatmap aggregates 'Q' and 'q' correctly
        const keyLabel = char === ' ' ? 'Space' : char.toLowerCase();
        missedKeysRef.current[keyLabel] = (missedKeysRef.current[keyLabel] || 0) + 1;
      }
    }
  }, [currentIndex, lesson, startTime, errors, mistakeIndex, combo]);

  const finishLesson = (finalCombo: number) => {
      const endTime = Date.now();
      const totalMinutes = (endTime - (startTime || Date.now())) / 60000;
      const finalWpm = Math.round((lesson.content.length / 5) / totalMinutes);
      const accuracy = Math.round(((lesson.content.length - errors) / lesson.content.length) * 100);
      
      const badges = [];
      if (finalWpm > 40) badges.push('Speedster');
      if (accuracy === 100) badges.push('Perfectionist');
      if (maxCombo > 50 || finalCombo > 50) badges.push('Flow Master'); 

      const missedArr = Object.entries(missedKeysRef.current)
          .map(([key, count]) => ({ key, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 5); 

      setTimeout(() => {
          onComplete({
            lessonId: lesson.id,
            wpm: finalWpm,
            accuracy: accuracy > 0 ? accuracy : 0,
            errors,
            badgesEarned: badges,
            missedKeys: missedArr,
            starsEarned: 0 
          });
      }, 500);
  };

  const cycleFontSize = () => {
    const sizes: AppSettings['fontSize'][] = ['text-sm', 'text-base', 'text-lg', 'text-xl', 'text-2xl', 'text-3xl', 'text-4xl'];
    const currentIdx = sizes.indexOf(settings.fontSize);
    setSettings(prev => ({ 
        ...prev, 
        fontSize: sizes[(currentIdx + 1) % sizes.length] 
    }));
  };

  // --- Fire Logic ---
  const isBurning = wordsTyped > 15; // Trigger intense fire after 15 words
  
  const renderText = () => {
    const text = lesson.content;
    const words: React.ReactNode[] = [];
    let currentWord: React.ReactNode[] = [];
    
    // Determine fire class based on streak
    let fireClass = '';
    if (isBurning) fireClass = 'fire-text-wild';
    else if (wordsTyped > 5) fireClass = 'text-orange-400 drop-shadow-[0_0_5px_rgba(255,165,0,0.8)]';

    for (let i = 0; i < text.length; i++) {
        const char = text[i];
        const isSpace = char === ' ';
        
        let className = "inline-block border-b-2 border-transparent min-w-[0.6ch] rounded-sm "; 
        
        if (i < currentIndex) {
            className += `text-gray-500 dark:text-gray-400 ${fireClass} `; 
        } else if (i === currentIndex) {
             if (mistakeIndex === i) {
                className += "bg-red-600 text-white animate-shake shadow-[0_0_15px_red]";
             } else {
                // Intense glowing cursor
                className += "bg-white text-black shadow-[0_0_20px_white] scale-110 z-10 font-bold";
             }
        } else {
            className += "text-gray-600 dark:text-gray-500 opacity-40"; 
        }

        const charEl = (
            <span key={i} className={`${className} font-mono transition-all duration-100 leading-normal px-[1px]`}>
                {char === ' ' ? '\u00A0' : char}
            </span>
        );

        if (isSpace) {
             const isCurrentWord = currentIndex >= (i - currentWord.length) && currentIndex <= i;
             if (currentWord.length > 0) {
                 words.push(<div key={`w-${i}`} ref={isCurrentWord ? activeWordRef : null} className="inline-block whitespace-nowrap">{currentWord}</div>);
                 currentWord = [];
             }
             words.push(<div key={`s-${i}`} className="inline-block">{charEl}</div>);
        } else {
            currentWord.push(charEl);
        }
    }
    
    if (currentWord.length > 0) {
        const i = text.length;
        const isCurrentWord = currentIndex >= (i - currentWord.length);
        words.push(<div key={`w-end`} ref={isCurrentWord ? activeWordRef : null} className="inline-block whitespace-nowrap">{currentWord}</div>);
    }
    
    return <div className="flex flex-wrap gap-x-1 gap-y-4 justify-center px-4 relative z-20">{words}</div>;
  };

  return (
    <div className="flex flex-col h-screen w-full bg-slate-900" onClick={() => inputRef.current?.focus()}>
      
      {/* REAL FIRE OVERLAY */}
      {isBurning && (
        <>
            <div className="screen-fire-overlay"></div>
            <div className="screen-fire-particles"></div>
        </>
      )}

      <input ref={inputRef} type="text" className="opacity-0 absolute top-0" autoFocus onChange={handleInputChange} onKeyDown={handleKeyDown} autoComplete="off" />

      {/* --- Header --- */}
      <div className="glass-panel h-20 flex items-center justify-between px-8 z-30 sticky top-0 border-b-0">
        <div className="flex items-center gap-6">
            <button onClick={onExit} className="w-10 h-10 rounded-full flex items-center justify-center bg-gray-700 hover:bg-gray-600 transition-colors">
                <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            </button>
            <div className="flex flex-col">
                <h1 className="text-lg font-bold text-white leading-tight">
                    {lesson.title}
                </h1>
                <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest">
                    Lesson {lesson.number} • Target: <span className="text-primary">{targetWPM} WPM</span>
                </div>
            </div>
        </div>

        {/* Combo / Fire Meter */}
        <div className="flex flex-col items-center">
            <div className={`transition-all duration-300 transform ${combo > 5 ? 'scale-110' : 'scale-100'}`}>
                {combo > 2 && (
                    <div className="flex flex-col items-center">
                        <span className="text-[10px] uppercase font-extrabold text-gray-400 tracking-[0.2em]">Streak</span>
                        <div className="flex items-center gap-2">
                             <span className={`text-3xl font-black font-mono leading-none ${combo > 20 ? 'text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-600 animate-pulse' : 'text-primary'}`}>
                                {combo}
                             </span>
                             {isBurning && <span className="text-2xl animate-bounce">🔥</span>}
                        </div>
                    </div>
                )}
            </div>
        </div>

        <div className="flex items-center gap-3">
             <div className="bg-gray-800/50 p-1 rounded-full flex items-center gap-1 backdrop-blur-sm">
                <ToolbarBtn active={false} onClick={cycleFontSize} icon={<span className="font-serif italic font-bold text-lg">Aa</span>} title="Font Size" />
                <ToolbarBtn active={false} onClick={() => { setCurrentIndex(0); setErrors(0); setMistakeIndex(null); setStartTime(null); setCombo(0); setTargetIndex(0); setWordsTyped(0); missedKeysRef.current = {}; inputRef.current?.focus(); }} icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>} title="Restart" />
                <ToolbarBtn active={showKeyboard} onClick={() => setShowKeyboard(!showKeyboard)} icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>} title="Keyboard" />
                <ToolbarBtn active={showHands} onClick={() => setShowHands(!showHands)} icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11" /></svg>} title="Hands" />
             </div>
        </div>
      </div>

      {/* --- Main Area --- */}
      <div className="flex-grow flex relative overflow-hidden">
        
        {/* Progress Sidebar */}
        <div className="hidden xl:flex flex-col w-64 p-10 justify-center gap-8 border-r border-white/10 glass-panel border-y-0 border-l-0 z-10">
             <div className="space-y-2">
                 <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">Errors</div>
                 <div className="text-4xl font-black text-gray-200">{errors}</div>
                 <div className="w-full bg-gray-700 h-1.5 rounded-full overflow-hidden">
                     <div className="bg-red-500 h-full transition-all" style={{ width: `${Math.min(errors * 5, 100)}%` }}></div>
                 </div>
             </div>
             <div className="space-y-2">
                 <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">Progress</div>
                 <div className="text-4xl font-black text-primary">{Math.round((currentIndex / lesson.content.length) * 100)}%</div>
                 <div className="w-full bg-gray-700 h-1.5 rounded-full overflow-hidden">
                     <div className="bg-primary h-full transition-all" style={{ width: `${(currentIndex / lesson.content.length) * 100}%` }}></div>
                 </div>
             </div>
        </div>

        {/* Center Text Area */}
        <div className="flex-grow flex flex-col items-center pt-16 sm:pt-24 relative z-20">
            
            <div className="w-full max-w-5xl px-8 flex flex-col items-center relative">
                <div className="glass-panel w-full rounded-3xl p-10 shadow-2xl relative overflow-hidden min-h-[200px] flex items-center justify-center bg-black/40 backdrop-blur-xl">
                    
                    {/* Glowing border effect on active */}
                    <div className={`absolute inset-0 rounded-3xl border-2 transition-all duration-300 pointer-events-none ${mistakeIndex !== null ? 'border-red-500/50' : 'border-primary/20'}`}></div>

                    <div className={`
                            ${settings.fontSize} leading-loose tracking-wide overflow-hidden max-h-[8em] text-center transition-all
                        `}
                        style={{ scrollBehavior: 'smooth' }}
                    >
                        {renderText()}
                    </div>
                </div>

                {/* Progress Bar with Ghost Pacer */}
                <div className="w-full h-3 bg-gray-700/50 mt-10 rounded-full relative overflow-visible">
                         <div 
                            className="absolute top-0 left-0 h-full bg-gradient-to-r from-primary to-purple-500 transition-all duration-300 ease-out rounded-full z-10 shadow-[0_0_15px_rgba(99,102,241,0.5)]"
                            style={{ width: `${(currentIndex / lesson.content.length) * 100}%` }}
                         >
                            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-md transform translate-x-1/2 scale-0 group-hover:scale-100"></div>
                         </div>
                         
                         {/* Ghost Pacer */}
                         <div 
                            className="absolute top-[-4px] h-[calc(100%+8px)] w-1 bg-yellow-400 z-20 transition-all duration-1000 ease-linear shadow-[0_0_10px_rgba(250,204,21,0.8)] rounded-full"
                            style={{ left: `${Math.min((targetIndex / lesson.content.length) * 100, 100)}%` }}
                         ></div>
                </div>
            </div>

            <div className="mt-auto w-full flex justify-center pb-8 px-4">
                <div className={`transition-all duration-500 transform ${showKeyboard ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0 pointer-events-none'}`}>
                     <VirtualKeyboard 
                        activeKey={lesson.content[currentIndex] || null} 
                        isError={mistakeIndex === currentIndex} 
                        showHands={showHands} 
                        isBurning={isBurning}
                     />
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

const ToolbarBtn = ({ icon, active, onClick, title }: { icon: React.ReactNode, active: boolean, onClick: () => void, title: string }) => (
    <button 
        onClick={onClick}
        title={title}
        className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 ${active ? 'text-white bg-primary shadow-lg shadow-primary/30' : 'text-gray-500 hover:text-white hover:bg-gray-600'}`}
    >
        {icon}
    </button>
);

export default TypingArea;
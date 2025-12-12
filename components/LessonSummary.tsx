import React from 'react';
import { LessonResult } from '../types';

interface LessonSummaryProps {
  result: LessonResult;
  onMenu: () => void;
  onRetry: () => void;
  onNext?: () => void;
}

const LessonSummary: React.FC<LessonSummaryProps> = ({ result, onMenu, onRetry, onNext }) => {
  return (
    <div className="w-full max-w-3xl mx-auto mt-10 flex flex-col items-center">
      <div className="glass-panel w-full rounded-3xl p-10 text-center relative overflow-hidden animate-[fadeIn_0.5s_ease-out]">
        
        {/* Background Glow */}
        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-2/3 h-1/2 bg-primary/20 blur-[100px] pointer-events-none rounded-full"></div>

        <div className="relative z-10">
            {/* Star Rating */}
            <div className="flex justify-center gap-3 mb-6">
                {[1, 2, 3, 4, 5].map((star) => (
                    <span 
                        key={star} 
                        className={`text-6xl transition-all duration-500 transform ${star <= result.starsEarned ? 'text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.5)] scale-100' : 'text-gray-200 dark:text-gray-700 scale-90'}`}
                    >
                        ★
                    </span>
                ))}
            </div>

            <h2 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-2 tracking-tight">
                {result.starsEarned === 5 ? "Amazing Job!" : "Lesson Complete!"}
            </h2>
            <p className="text-gray-500 dark:text-gray-400 mb-10 text-lg">
                {result.starsEarned === 5 
                    ? "Perfect score! You're flowing like water! 🌊" 
                    : "Great effort. Keep practicing to unlock your full potential."}
            </p>

            {/* Metrics */}
            <div className="grid grid-cols-3 gap-6 mb-10">
                <div className="p-6 bg-white/50 dark:bg-gray-800/50 rounded-2xl border border-white/20 shadow-lg transform transition-transform hover:scale-105">
                    <div className="text-5xl font-black text-primary mb-1">{result.wpm}</div>
                    <div className="text-xs font-bold uppercase tracking-widest text-gray-400">WPM</div>
                </div>
                <div className="p-6 bg-white/50 dark:bg-gray-800/50 rounded-2xl border border-white/20 shadow-lg transform transition-transform hover:scale-105">
                    <div className="text-5xl font-black text-secondary mb-1">{result.accuracy}%</div>
                    <div className="text-xs font-bold uppercase tracking-widest text-gray-400">Accuracy</div>
                </div>
                <div className="p-6 bg-white/50 dark:bg-gray-800/50 rounded-2xl border border-white/20 shadow-lg transform transition-transform hover:scale-105">
                    <div className="text-5xl font-black text-accent mb-1">{result.errors}</div>
                    <div className="text-xs font-bold uppercase tracking-widest text-gray-400">Errors</div>
                </div>
            </div>

            {/* Analysis: Needs Improvement */}
            {result.missedKeys.length > 0 && (
                <div className="mb-10 p-6 bg-red-50/80 dark:bg-red-900/10 rounded-2xl border border-red-100 dark:border-red-900/30 inline-block w-full">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-red-500 mb-4">Focus Areas</h3>
                    <div className="flex justify-center gap-4 flex-wrap">
                        {result.missedKeys.map((item) => (
                            <div key={item.key} className="flex flex-col items-center">
                                <div className="w-12 h-12 flex items-center justify-center bg-white dark:bg-gray-800 text-red-500 font-mono font-bold text-xl rounded-xl shadow-sm border border-red-200">
                                    {item.key === ' ' ? '␣' : item.key}
                                </div>
                                <span className="text-[10px] font-bold text-red-400 mt-1 uppercase">{item.count} miss</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Actions */}
            <div className="flex flex-col-reverse sm:flex-row gap-4 justify-center items-center">
                <button 
                    onClick={onMenu}
                    className="px-8 py-3.5 rounded-xl font-bold text-gray-500 dark:text-gray-400 hover:bg-white/50 dark:hover:bg-gray-700/50 transition-colors"
                >
                    Back to Menu
                </button>
                
                <button 
                    onClick={onRetry}
                    className="px-8 py-3.5 rounded-xl font-bold text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 shadow-sm hover:shadow-md transition-all min-w-[140px]"
                >
                    Retry
                </button>

                {onNext && (
                    <button 
                        onClick={onNext}
                        className="px-10 py-3.5 rounded-xl font-black text-white bg-gradient-to-r from-primary to-purple-600 shadow-lg shadow-primary/30 hover:shadow-primary/50 transition-all transform hover:-translate-y-1 min-w-[180px] flex items-center justify-center gap-2"
                    >
                        Next Lesson
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
                    </button>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default LessonSummary;

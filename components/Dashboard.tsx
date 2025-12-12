import React, { useState } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { UserStats, Lesson } from '../types';
import { INITIAL_LESSONS } from '../constants';
import VirtualKeyboard from './VirtualKeyboard';

interface DashboardProps {
  stats: UserStats;
  onStartLesson: (lesson: Lesson) => void;
  onGenerateAI: () => void;
  isGenerating: boolean;
  onResetHeatmap: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ stats, onStartLesson, onGenerateAI, isGenerating, onResetHeatmap }) => {
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customText, setCustomText] = useState('');

  const handleStartCustom = () => {
    if (!customText.trim()) return;
    
    const newLesson: Lesson = {
        id: `custom-${Date.now()}`,
        number: stats.lessonsCompleted + 1,
        title: 'Custom Practice',
        content: customText.trim(),
        difficulty: 'Custom',
        focusKeys: [],
    };
    onStartLesson(newLesson);
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-10 pb-12 relative">
      
      {/* Custom Lesson Modal */}
      {showCustomInput && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md animate-[fadeIn_0.2s_ease-out]">
            <div className="glass-panel w-full max-w-2xl rounded-3xl shadow-2xl p-8 transform transition-all scale-100">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold dark:text-white">Create Custom Lesson</h2>
                    <button 
                        onClick={() => setShowCustomInput(false)}
                        className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                        ✕
                    </button>
                </div>
                <textarea 
                    value={customText}
                    onChange={(e) => setCustomText(e.target.value)}
                    placeholder="Paste your text here to generate a custom lesson..."
                    className="w-full h-48 p-5 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-black/30 dark:text-gray-100 resize-none focus:ring-4 focus:ring-primary/20 focus:border-primary outline-none transition-all font-mono"
                    autoFocus
                />
                <div className="flex justify-end gap-3 mt-6">
                    <button 
                        onClick={() => setShowCustomInput(false)}
                        className="px-6 py-3 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 font-semibold transition-colors"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleStartCustom}
                        disabled={!customText.trim()}
                        className="px-8 py-3 rounded-xl bg-primary hover:bg-indigo-600 text-white font-bold shadow-lg shadow-primary/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:-translate-y-0.5"
                    >
                        Start Typing
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* Welcome Banner */}
      <div className="relative rounded-3xl p-8 sm:p-12 text-white shadow-2xl overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-r from-violet-600 via-indigo-600 to-purple-600"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150"></div>
        <div className="absolute -right-20 -top-20 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute -left-20 -bottom-20 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-8">
            <div>
                <h1 className="text-4xl sm:text-5xl font-extrabold mb-3 tracking-tight">Ready to Flow?</h1>
                <p className="opacity-90 text-lg">You're on a roll! Current Streak: <span className="font-bold text-yellow-300 text-2xl ml-1">{stats.streak} Days</span> 🔥</p>
            </div>
            
            <div className="flex gap-8 bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20">
                <div className="text-center px-4">
                    <div className="text-4xl font-bold tracking-tighter">{stats.wpm}</div>
                    <div className="text-xs font-bold uppercase tracking-widest opacity-70">WPM</div>
                </div>
                <div className="w-px bg-white/20"></div>
                <div className="text-center px-4">
                    <div className="text-4xl font-bold tracking-tighter">{stats.accuracy}%</div>
                    <div className="text-xs font-bold uppercase tracking-widest opacity-70">Acc</div>
                </div>
                <div className="w-px bg-white/20"></div>
                <div className="text-center px-4">
                     <div className="text-4xl font-bold tracking-tighter text-yellow-300">★ {stats.stars}</div>
                     <div className="text-xs font-bold uppercase tracking-widest opacity-70">Stars</div>
                </div>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
        {/* Heatmap Card */}
        <div className="glass-panel p-8 rounded-3xl flex flex-col min-h-[400px]">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h3 className="text-xl font-bold dark:text-white flex items-center gap-2">
                        <span className="w-8 h-8 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-500 flex items-center justify-center">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" /></svg>
                        </span>
                        Heatmap Analysis
                    </h3>
                </div>
                <button 
                    type="button"
                    onClick={onResetHeatmap}
                    className="text-xs font-bold text-red-500 hover:text-white hover:bg-red-500 px-4 py-2 rounded-full border border-red-200 dark:border-red-900/30 transition-all shadow-sm active:scale-95"
                >
                    Reset Data
                </button>
            </div>
            
            <div className="flex-grow flex items-center justify-center bg-gray-50/50 dark:bg-black/20 rounded-2xl border border-gray-100 dark:border-white/5 p-4">
                <VirtualKeyboard heatmapData={stats.missedKeysHistory} />
            </div>
        </div>

        {/* Chart Card */}
        <div className="glass-panel p-8 rounded-3xl flex flex-col min-h-[400px]">
          <h3 className="text-xl font-bold mb-6 dark:text-white flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 text-indigo-500 flex items-center justify-center">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
            </span>
            Performance Velocity
          </h3>
          <div className="flex-grow">
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={stats.history}>
                <defs>
                  <linearGradient id="colorWpm" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(156, 163, 175, 0.2)" />
                <XAxis dataKey="date" hide />
                <YAxis stroke="#9ca3af" fontSize={12} domain={['dataMin - 5', 'dataMax + 5']} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', background: 'rgba(255,255,255,0.9)' }}
                />
                <Area type="monotone" dataKey="wpm" stroke="#6366f1" strokeWidth={4} fillOpacity={1} fill="url(#colorWpm)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Lesson Selector */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-end sm:items-center gap-4">
             <h2 className="text-3xl font-extrabold dark:text-white tracking-tight">Curriculum</h2>
             <div className="flex gap-3">
                 <button 
                    onClick={() => setShowCustomInput(true)}
                    className="glass-panel hover:bg-white dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 px-6 py-2.5 rounded-xl font-bold shadow-sm transition-all flex items-center gap-2 transform hover:-translate-y-0.5"
                 >
                    <span>+</span> Custom
                 </button>
                 <button 
                    onClick={onGenerateAI}
                    disabled={isGenerating}
                    className="bg-gradient-to-r from-primary to-purple-600 hover:to-purple-500 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-primary/25 transition-all flex items-center gap-2 transform hover:-translate-y-0.5"
                 >
                    {isGenerating ? <span className="animate-spin">🌀</span> : '✨'}
                    {isGenerating ? 'Generating...' : 'Smart Lesson'}
                 </button>
             </div>
        </div>
       
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {INITIAL_LESSONS.filter(l => l.id !== 'ai-gen').map((lesson) => (
            <button
              key={lesson.id}
              onClick={() => onStartLesson(lesson)}
              className="group glass-panel text-left p-6 rounded-3xl hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 relative overflow-hidden border border-white/40 dark:border-white/5 hover:border-primary/30"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary/0 to-primary/10 rounded-bl-[100px] transition-all group-hover:to-primary/20"></div>
              
              <div className="flex justify-between items-start mb-3 relative z-10">
                <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest bg-gray-100 dark:bg-gray-800 text-gray-500 group-hover:bg-primary group-hover:text-white transition-colors">
                    {lesson.difficulty}
                </span>
                <span className="text-gray-300 text-sm font-mono font-bold">#{lesson.number}</span>
              </div>
              
              <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-4 group-hover:text-primary transition-colors relative z-10">
                {lesson.title}
              </h3>
              
              <div className="flex gap-1.5 relative z-10 flex-wrap">
                {lesson.focusKeys.map(key => (
                  <span key={key} className="w-8 h-8 flex items-center justify-center bg-white/50 dark:bg-black/30 text-sm rounded-lg text-gray-600 dark:text-gray-300 font-mono border border-gray-100 dark:border-gray-700 shadow-sm">
                    {key}
                  </span>
                ))}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
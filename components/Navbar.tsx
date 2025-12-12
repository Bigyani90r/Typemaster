import React from 'react';
import { AppSettings, ThemeColor } from '../types';

interface NavbarProps {
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  goHome: () => void;
  onInstall?: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ settings, setSettings, goHome, onInstall }) => {
  const toggleDarkMode = () => {
    setSettings(prev => ({ ...prev, darkMode: !prev.darkMode }));
  };

  const cycleFontSize = () => {
    const sizes: AppSettings['fontSize'][] = ['text-sm', 'text-base', 'text-lg', 'text-xl', 'text-2xl', 'text-3xl', 'text-4xl'];
    const currentIdx = sizes.indexOf(settings.fontSize);
    setSettings(prev => ({ 
        ...prev, 
        fontSize: sizes[(currentIdx + 1) % sizes.length] 
    }));
  };

  const colors: { id: ThemeColor, class: string }[] = [
    { id: 'indigo', class: 'bg-indigo-500' },
    { id: 'emerald', class: 'bg-emerald-500' },
    { id: 'rose', class: 'bg-rose-500' },
    { id: 'amber', class: 'bg-amber-500' },
    { id: 'cyan', class: 'bg-cyan-500' },
  ];

  return (
    <nav className="w-full h-20 flex items-center justify-between px-6 sm:px-12 sticky top-0 z-50 transition-all duration-300 glass-panel border-b-0 border-b-white/10">
      <div 
        className="flex items-center gap-3 cursor-pointer group" 
        onClick={goHome}
      >
        <div className="w-10 h-10 bg-gradient-to-br from-primary to-purple-600 rounded-xl shadow-lg shadow-primary/30 flex items-center justify-center text-white font-bold font-mono text-xl group-hover:scale-110 transition-transform">
            T
        </div>
        <span className="font-bold text-xl tracking-tight dark:text-white group-hover:text-primary transition-colors">
            TypeMaster<span className="text-primary font-extrabold">AI</span>
        </span>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        {onInstall && (
            <button 
                onClick={onInstall}
                className="hidden sm:flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-primary text-white rounded-full font-bold text-xs uppercase tracking-wider transition-all border border-white/20 hover:border-primary"
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                Install App
            </button>
        )}

        {/* Theme Selector */}
        <div className="hidden sm:flex items-center gap-1.5 bg-gray-100/50 dark:bg-gray-800/50 p-1.5 rounded-full backdrop-blur-sm border border-gray-200 dark:border-gray-700">
            {colors.map((c) => (
                <button
                    key={c.id}
                    onClick={() => setSettings(prev => ({ ...prev, themeColor: c.id }))}
                    className={`w-5 h-5 rounded-full ${c.class} shadow-sm transform transition-all hover:scale-125 ${settings.themeColor === c.id ? 'ring-2 ring-offset-2 ring-gray-400 dark:ring-gray-500 scale-110' : 'opacity-70 hover:opacity-100'}`}
                    title={`Theme: ${c.id}`}
                />
            ))}
        </div>

        <button 
            onClick={cycleFontSize}
            className="w-10 h-10 rounded-full flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-700 hover:shadow-md transition-all font-serif italic font-bold"
            title="Change Font Size"
        >
            Aa
        </button>

        <button 
            onClick={() => setSettings(prev => ({ ...prev, soundEnabled: !prev.soundEnabled }))}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all hover:shadow-md ${settings.soundEnabled ? 'text-primary bg-indigo-50 dark:bg-indigo-900/30' : 'text-gray-400 hover:bg-white dark:hover:bg-gray-700'}`}
            title="Toggle Sound"
        >
             {settings.soundEnabled ? (
                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /></svg>
             ) : (
                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" /></svg>
             )}
        </button>

        <button 
            onClick={toggleDarkMode}
            className="w-10 h-10 rounded-full flex items-center justify-center bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-yellow-400 hover:bg-gray-200 dark:hover:bg-gray-700 shadow-sm hover:shadow-md transition-all"
        >
            {settings.darkMode ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
            ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
            )}
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
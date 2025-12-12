import React, { useState, useEffect } from 'react';
import { AppSettings, UserStats, Screen, Lesson, LessonResult, ThemeColor } from './types';
import { INITIAL_LESSONS, MOCK_HISTORY_DATA } from './constants';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import TypingArea from './components/TypingArea';
import LessonSummary from './components/LessonSummary';
import { generatePracticeLesson } from './services/geminiService';

const App: React.FC = () => {
  // --- State ---
  const [screen, setScreen] = useState<Screen>(Screen.DASHBOARD);
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [lastResult, setLastResult] = useState<LessonResult | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  
  // PWA Install Prompt State
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  
  const [settings, setSettings] = useState<AppSettings>({
    darkMode: true, // Defaulting to Dark Mode for better aesthetics
    fontSize: 'text-3xl', 
    soundEnabled: true,
    themeColor: 'indigo',
  });

  const [stats, setStats] = useState<UserStats>({
    wpm: 32,
    accuracy: 94,
    totalErrors: 120,
    timeElapsed: 3600,
    streak: 3,
    stars: 12,
    lessonsCompleted: 5,
    history: MOCK_HISTORY_DATA,
    missedKeysHistory: { 'z': 15, 'q': 10, 'p': 8, 'x': 5 } 
  });

  // --- Effects ---
  
  // PWA Installer Listener
  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);
  
  // Theme Manager
  useEffect(() => {
    const colorMap: Record<ThemeColor, string> = {
        indigo: '99 102 241',
        emerald: '16 185 129',
        rose: '244 63 94',
        amber: '245 158 11',
        cyan: '6 182 212',
    };
    
    document.documentElement.style.setProperty('--color-primary', colorMap[settings.themeColor]);
  }, [settings.themeColor]);

  // Dark Mode Manager
  useEffect(() => {
    // Always enforcing dark class on body in this version as requested
    document.documentElement.classList.add('dark');
  }, [settings.darkMode]);

  // Online Status Manager
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // --- Handlers ---

  const handleStartLesson = (lesson: Lesson) => {
    setCurrentLesson(lesson);
    setScreen(Screen.LESSON);
  };

  const handleResetHeatmap = () => {
    // Removed window.confirm to ensure immediate feedback and avoid browser blocking issues
    setStats(prev => ({ ...prev, missedKeysHistory: {} }));
  };
  
  const handleInstallApp = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  const handleLessonComplete = (result: LessonResult) => {
    let starsEarned = 1;
    if (result.wpm >= 30) starsEarned = 5;
    else if (result.wpm >= 25) starsEarned = 4;
    else if (result.wpm >= 20) starsEarned = 3;
    else if (result.wpm >= 10) starsEarned = 2;

    const finalResult = { ...result, starsEarned };
    setLastResult(finalResult);
    
    setStats(prev => {
      const updatedMissedKeys = { ...prev.missedKeysHistory };
      result.missedKeys.forEach(({ key, count }) => {
          updatedMissedKeys[key] = (updatedMissedKeys[key] || 0) + count;
      });

      return {
        ...prev,
        wpm: Math.round((prev.wpm + result.wpm) / 2),
        accuracy: Math.round((prev.accuracy + result.accuracy) / 2),
        totalErrors: prev.totalErrors + result.errors,
        lessonsCompleted: prev.lessonsCompleted + 1,
        stars: prev.stars + starsEarned,
        history: [...prev.history, { date: new Date().toISOString().split('T')[0], wpm: result.wpm }],
        missedKeysHistory: updatedMissedKeys
      };
    });

    setScreen(Screen.SUMMARY);
  };

  const handleGenerateAI = async () => {
    if (!isOnline) {
        alert("You are currently offline. Please check your internet connection to use AI features.");
        return;
    }

    setIsGenerating(true);
    
    const topWeakKeys = Object.entries(stats.missedKeysHistory)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 3)
        .map(([key]) => key);

    const weakKeys = topWeakKeys.length > 0 ? topWeakKeys : ['q', 'z', 'p'];
    const text = await generatePracticeLesson(weakKeys);
    
    const newLesson: Lesson = {
      id: `ai-${Date.now()}`,
      number: stats.lessonsCompleted + 1,
      title: 'AI Personalized Practice',
      content: text,
      difficulty: 'Advanced',
      focusKeys: weakKeys,
    };
    
    setIsGenerating(false);
    handleStartLesson(newLesson);
  };

  const currentLessonIndex = currentLesson 
    ? INITIAL_LESSONS.findIndex(l => l.id === currentLesson.id) 
    : -1;
  
  const nextLesson = (currentLessonIndex !== -1 && currentLessonIndex < INITIAL_LESSONS.length - 2) 
    ? INITIAL_LESSONS[currentLessonIndex + 1] 
    : null;

  return (
    <div className="min-h-screen flex flex-col font-sans overflow-hidden text-white">
      {screen !== Screen.LESSON && (
        <Navbar 
            settings={settings} 
            setSettings={setSettings} 
            goHome={() => setScreen(Screen.DASHBOARD)} 
            onInstall={installPrompt ? handleInstallApp : undefined}
        />
      )}
      
      {!isOnline && (
        <div className="w-full bg-amber-600/90 backdrop-blur text-white text-center text-sm py-2 font-bold shadow-md relative z-50">
            ⚠ You are offline. AI features are disabled.
        </div>
      )}

      <main className={`flex-grow ${screen === Screen.LESSON ? 'p-0' : 'p-6 sm:p-8'}`}>
        {screen === Screen.DASHBOARD && (
          <Dashboard 
            stats={stats} 
            onStartLesson={handleStartLesson} 
            onGenerateAI={handleGenerateAI}
            isGenerating={isGenerating}
            onResetHeatmap={handleResetHeatmap}
          />
        )}

        {screen === Screen.LESSON && currentLesson && (
          <TypingArea 
            lesson={currentLesson} 
            settings={settings}
            onComplete={handleLessonComplete}
            onExit={() => setScreen(Screen.DASHBOARD)}
            setSettings={setSettings}
          />
        )}

        {screen === Screen.SUMMARY && lastResult && (
          <LessonSummary 
            result={lastResult}
            onMenu={() => setScreen(Screen.DASHBOARD)}
            onRetry={() => currentLesson && handleStartLesson(currentLesson)}
            onNext={nextLesson ? () => handleStartLesson(nextLesson) : undefined}
          />
        )}
      </main>
      
      {screen !== Screen.LESSON && (
        <footer className="w-full py-6 text-center text-gray-500 text-sm border-t border-white/5 glass-panel mt-auto">
            &copy; {new Date().getFullYear()} TypeMaster AI.
        </footer>
      )}
    </div>
  );
};

export default App;
import React, { useState } from 'react';
import { Home, Search, CreditCard, PieChart, Settings } from 'lucide-react';
import { cn } from './lib/utils';
import HomePage from './pages/Home';
import AnalyzePage from './pages/Analyze';
import LoansPage from './pages/Loans';
import InsightsPage from './pages/Insights';
import SettingsPage from './pages/Settings';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [showSettings, setShowSettings] = useState(false);

  const renderContent = () => {
    if (showSettings) return <SettingsPage onBack={() => setShowSettings(false)} />;
    
    switch (activeTab) {
      case 'home':
        return <HomePage onAnalyze={() => setActiveTab('analyze')} onSettings={() => setShowSettings(true)} />;
      case 'analyze':
        return <AnalyzePage />;
      case 'loans':
        return <LoansPage />;
      case 'insights':
        return <InsightsPage />;
      default:
        return <HomePage onAnalyze={() => setActiveTab('analyze')} onSettings={() => setShowSettings(true)} />;
    }
  };

  const tabs = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'analyze', label: 'Analyze', icon: Search },
    { id: 'loans', label: 'Loans', icon: CreditCard },
    { id: 'insights', label: 'Insights', icon: PieChart },
  ];

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-slate-50 overflow-hidden relative">
      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto pb-32">
        <AnimatePresence mode="wait">
          <motion.div
            key={showSettings ? 'settings' : activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="w-full"
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      {!showSettings && (
        <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-slate-100 px-6 py-4 flex justify-between items-center z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.03)]">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex flex-col items-center gap-1.5 transition-all duration-300",
                  isActive ? "text-brand-primary scale-110" : "text-slate-400 hover:text-slate-500"
                )}
              >
                <div className={cn(
                  "p-1 rounded-xl transition-colors",
                  isActive ? "bg-brand-secondary/50" : "bg-transparent"
                )}>
                  <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                </div>
                <span className={cn(
                  "text-[9px] font-bold uppercase tracking-widest",
                  isActive ? "opacity-100" : "opacity-60"
                )}>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}

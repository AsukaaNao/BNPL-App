import React, { useState } from 'react';
import { ChevronLeft, Check, RefreshCw, Smartphone, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp, CURRENCY_SYMBOLS } from '../AppContext';
import { cn } from '../lib/utils';
import { ProviderLogo } from '../components/ProviderLogo';
import { Currency } from '../types';

interface SettingsProps {
  onBack: () => void;
}

export default function SettingsPage({ onBack }: SettingsProps) {
  const { providers, toggleProvider, currency, setCurrency } = useApp();
  const [syncingId, setSyncingId] = useState<string | null>(null);

  const currencies: Currency[] = ['IDR', 'USD', 'SGD', 'MYR', 'PHP'];

  const handleToggle = (id: string, currentlyConnected: boolean) => {
    if (!currentlyConnected) {
      setSyncingId(id);
      // Simulate sync delay
      setTimeout(() => {
        toggleProvider(id);
        setSyncingId(null);
      }, 1500);
    } else {
      toggleProvider(id);
    }
  };

  return (
    <div className="flex flex-col bg-slate-50">
      <div className="p-6 flex items-center gap-4 border-b border-slate-100 bg-white">
        <button onClick={onBack} className="p-2 hover:bg-slate-50 rounded-xl transition-colors">
          <ChevronLeft size={20} className="text-slate-600" />
        </button>
        <h1 className="text-xl font-bold text-slate-900">Settings</h1>
      </div>

      <div className="p-6 space-y-8 pb-32">
        <div className="space-y-4">
          <div className="flex items-center gap-2 px-1">
            <Smartphone size={18} className="text-brand-primary" />
            <h2 className="font-bold text-slate-800">BNPL Providers</h2>
          </div>
          
          <div className="space-y-3">
            {providers.map((provider) => (
              <div 
                key={provider.id} 
                className="bg-white p-5 rounded-[28px] border border-slate-100 shadow-sm flex items-center justify-between transition-all"
              >
                <div className="flex items-center gap-4">
                  <ProviderLogo name={provider.name} size="md" />
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">{provider.name}</h3>
                    <p className={cn(
                      "text-[10px] font-bold uppercase tracking-widest",
                      provider.connected ? "text-emerald-500" : "text-slate-400"
                    )}>
                      {provider.connected ? 'Connected' : 'Not Connected'}
                    </p>
                  </div>
                </div>
                
                <button
                  onClick={() => handleToggle(provider.id, provider.connected)}
                  disabled={syncingId === provider.id}
                  className={cn(
                    "px-5 py-2.5 rounded-xl text-[11px] font-bold transition-all flex items-center gap-2",
                    provider.connected 
                      ? "bg-slate-100 text-slate-600 hover:bg-slate-200" 
                      : "bg-brand-primary text-white shadow-md shadow-brand-primary/10 hover:bg-brand-primary/90"
                  )}
                >
                  {syncingId === provider.id ? (
                    <>
                      <RefreshCw size={14} className="animate-spin" />
                      Syncing...
                    </>
                  ) : provider.connected ? (
                    'Disconnect'
                  ) : (
                    'Connect'
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2 px-1">
            <ShieldCheck size={18} className="text-brand-primary" />
            <h2 className="font-bold text-slate-800">Preferences</h2>
          </div>
          <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm space-y-6">
            <div className="space-y-3">
              <p className="font-bold text-sm text-slate-900">App Currency</p>
              <div className="grid grid-cols-3 gap-2">
                {currencies.map((c) => (
                  <button
                    key={c}
                    onClick={() => setCurrency(c)}
                    className={cn(
                      "py-2 px-3 rounded-xl text-[11px] font-bold border transition-all",
                      currency === c 
                        ? "bg-brand-primary text-white border-brand-primary shadow-md shadow-brand-primary/10" 
                        : "bg-slate-50 text-slate-500 border-slate-100 hover:bg-slate-100"
                    )}
                  >
                    {c} ({CURRENCY_SYMBOLS[c]})
                  </button>
                ))}
              </div>
            </div>
            
            <div className="h-px bg-slate-50" />

            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold text-sm text-slate-900">Push Notifications</p>
                <p className="text-[11px] text-slate-500 font-medium">Reminders for upcoming payments</p>
              </div>
              <div className="w-12 h-6 bg-brand-primary rounded-full relative">
                <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full" />
              </div>
            </div>
            <div className="h-px bg-slate-50" />
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold text-sm text-slate-900">Biometric Lock</p>
                <p className="text-[11px] text-slate-500 font-medium">Secure your financial data</p>
              </div>
              <div className="w-12 h-6 bg-slate-200 rounded-full relative">
                <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

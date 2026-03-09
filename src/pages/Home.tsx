import React from 'react';
import { Settings, AlertCircle, ChevronRight, ArrowUpRight, CreditCard, Wallet, Calendar } from 'lucide-react';
import { motion } from 'motion/react';
import { useApp, CURRENCY_SYMBOLS } from '../AppContext';
import { cn } from '../lib/utils';
import { ProviderLogo } from '../components/ProviderLogo';

interface HomeProps {
  onAnalyze: () => void;
  onSettings: () => void;
}

export default function HomePage({ onAnalyze, onSettings }: HomeProps) {
  const { loans, totalMonthlyCommitment, riskStatus, riskPercentage, currency } = useApp();
  const symbol = CURRENCY_SYMBOLS[currency];

  const nextPayment = [...loans].sort((a, b) => new Date(a.nextPaymentDate).getTime() - new Date(b.nextPaymentDate).getTime())[0];

  const totalRemainingBalance = loans.reduce((sum, loan) => sum + loan.remainingAmount, 0);

  const riskConfig = {
    'Safe': { 
      class: 'bg-emerald-50 border-emerald-100', 
      badge: 'bg-emerald-500', 
      text: 'text-emerald-700',
      desc: 'Your BNPL commitments are well within your budget.' 
    },
    'Caution': { 
      class: 'bg-amber-50 border-amber-100', 
      badge: 'bg-amber-500', 
      text: 'text-amber-700',
      desc: 'Your BNPL commitments are reaching 20-40% of your income.' 
    },
    'High Risk': { 
      class: 'bg-red-50 border-red-100', 
      badge: 'bg-red-500', 
      text: 'text-red-700',
      desc: 'Warning: Your BNPL commitments exceed 40% of your income!' 
    }
  };

  return (
    <div className="p-6 space-y-6 pb-32">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500 text-sm">Welcome back, Alex</p>
        </div>
        <button 
          onClick={onSettings}
          className="p-2.5 bg-white rounded-2xl shadow-sm border border-slate-100 text-slate-600 active:scale-95 transition-all"
        >
          <Settings size={20} />
        </button>
      </div>

      {/* Risk Summary Card */}
      <motion.div 
        key={riskStatus}
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className={cn(riskConfig[riskStatus].class, "rounded-[32px] p-6 border shadow-sm relative overflow-hidden")}
      >
        <div className="relative z-10 space-y-4">
          <div className="flex justify-between items-start">
            <div className={cn(riskConfig[riskStatus].badge, "px-3 py-1 rounded-full text-[10px] font-bold text-white uppercase tracking-widest")}>
              {riskStatus}
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Monthly Commitment</p>
              <p className="text-xl font-bold text-slate-900">{symbol} {totalMonthlyCommitment.toLocaleString()}</p>
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between items-end">
              <p className={cn("text-sm font-medium leading-relaxed max-w-[80%]", riskConfig[riskStatus].text)}>
                {riskConfig[riskStatus].desc}
              </p>
              <p className="text-xs font-bold text-slate-900">{riskPercentage.toFixed(0)}%</p>
            </div>
            <div className="w-full h-2 bg-white/50 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${riskPercentage}%` }}
                className={cn("h-full rounded-full", riskConfig[riskStatus].badge)}
              />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Active Loans Summary Card */}
      <div className="bg-brand-primary rounded-[32px] p-6 text-white shadow-lg shadow-brand-primary/20 relative overflow-hidden">
        <div className="relative z-10 flex justify-between items-center">
          <div className="space-y-1">
            <p className="text-white/60 text-[10px] font-bold uppercase tracking-widest">Total Remaining Balance</p>
            <p className="text-2xl font-bold">{symbol} {totalRemainingBalance.toLocaleString()}</p>
            <div className="flex items-center gap-2 mt-2">
              <div className="bg-white/20 px-2 py-0.5 rounded-lg text-[10px] font-bold">
                {loans.length} Active Loans
              </div>
            </div>
          </div>
          <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
            <Wallet size={24} />
          </div>
        </div>
        <div className="absolute -right-4 -bottom-4 opacity-10">
          <CreditCard size={100} />
        </div>
      </div>

      {/* Upcoming Payments */}
      <div className="space-y-4">
        <div className="flex justify-between items-center px-1">
          <h3 className="font-bold text-slate-800">Upcoming Payments</h3>
          <button className="text-brand-primary text-xs font-bold">View All</button>
        </div>
        
        <div className="space-y-3">
          {loans.length > 0 ? (
            loans.slice(0, 2).map((loan) => (
              <div key={loan.id} className="bg-white p-4 rounded-[24px] border border-slate-100 shadow-sm flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <ProviderLogo name={loan.provider} size="md" />
                  <div>
                    <p className="font-bold text-sm text-slate-900">{loan.itemName}</p>
                    <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">{loan.provider}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-sm text-slate-900">{symbol} {loan.monthlyPayment.toLocaleString()}</p>
                  <div className="flex items-center gap-1 justify-end text-[10px] font-bold text-amber-600 uppercase tracking-wider mt-0.5">
                    <Calendar size={10} />
                    {new Date(loan.nextPaymentDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="bg-white p-10 rounded-[32px] border border-dashed border-slate-200 text-center">
              <p className="text-slate-400 text-sm italic">No active loans. Connect a provider to sync.</p>
            </div>
          )}
        </div>
      </div>

      {/* Main Action Button */}
      <button 
        onClick={onAnalyze}
        className="w-full bg-brand-primary text-white py-5 rounded-[24px] font-bold flex items-center justify-center gap-2 shadow-xl shadow-brand-primary/20 active:scale-[0.98] transition-all"
      >
        Analyze New Purchase
        <ArrowUpRight size={20} />
      </button>
    </div>
  );
}

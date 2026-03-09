import React from 'react';
import { motion } from 'motion/react';
import { TrendingUp, TrendingDown, Sparkles, AlertCircle, ShoppingBag, Calendar, Zap, PieChart } from 'lucide-react';
import { useApp } from '../AppContext';
import { cn } from '../lib/utils';

export default function InsightsPage() {
  const { loans, riskPercentage, disposableIncome, totalMonthlyCommitment } = useApp();

  // Behavioral Insights Logic
  const insights = [];
  if (loans.length > 2) {
    insights.push({
      title: "Loan Overlap",
      desc: "You tend to add new BNPL loans before finishing previous ones. This increases your monthly burden.",
      icon: Zap,
      color: "text-amber-500",
      bg: "bg-amber-50"
    });
  }
  
  const highValueLoans = loans.filter(l => l.totalAmount > 1000000);
  if (highValueLoans.length > 1) {
    insights.push({
      title: "High-Value Purchases",
      desc: "Most of your BNPL purchases are high-value items. Consider saving to reduce interest.",
      icon: ShoppingBag,
      color: "text-emerald-500",
      bg: "bg-emerald-50"
    });
  }

  if (riskPercentage > 30) {
    insights.push({
      title: "Budget Tightness",
      desc: "Your BNPL commitments are taking up a significant portion of your disposable income.",
      icon: AlertCircle,
      color: "text-red-500",
      bg: "bg-red-50"
    });
  }

  return (
    <div className="p-6 space-y-8 pb-32">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Insights</h1>
        <p className="text-slate-500 text-sm">Your financial health at a glance.</p>
      </div>

      {/* Summary Card */}
      <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm space-y-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <PieChart size={18} className="text-brand-primary" />
            <h3 className="font-bold text-slate-800">Monthly Trends</h3>
          </div>
          <div className="flex items-center gap-1 text-red-500 text-[10px] font-bold uppercase tracking-widest">
            <TrendingUp size={12} />
            +12%
          </div>
        </div>

        {/* Simple Bar Chart Placeholder */}
        <div className="flex items-end justify-between h-32 gap-3 px-2">
          {[40, 65, 45, 80, 55, riskPercentage].map((h, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-2">
              <motion.div 
                initial={{ height: 0 }}
                animate={{ height: `${Math.max(5, h)}%` }}
                className={cn(
                  "w-full rounded-t-xl transition-colors",
                  i === 5 ? (h > 40 ? "bg-red-500" : h > 20 ? "bg-amber-500" : "bg-emerald-500") : "bg-slate-100"
                )}
              />
              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter">
                {['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'][i]}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Behavioral Insights */}
      <div className="space-y-4">
        <h3 className="font-bold text-slate-800 px-1">Behavioral Insights</h3>
        <div className="space-y-3">
          {insights.length > 0 ? (
            insights.map((insight, i) => (
              <div key={i} className={cn("p-5 rounded-[28px] flex gap-4 border border-transparent shadow-sm", insight.bg)}>
                <div className={cn("w-12 h-12 bg-white rounded-2xl flex items-center justify-center shrink-0 shadow-sm", insight.color)}>
                  <insight.icon size={24} />
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-sm text-slate-900">{insight.title}</h4>
                  <p className="text-[11px] text-slate-600 leading-relaxed font-medium">{insight.desc}</p>
                </div>
              </div>
            ))
          ) : (
            <div className="bg-white p-10 rounded-[32px] border border-dashed border-slate-200 text-center">
              <p className="text-xs text-slate-400 italic">Add more loans to see behavioral patterns.</p>
            </div>
          )}
        </div>
      </div>

      {/* AI Recommendations */}
      <div className="space-y-4">
        <h3 className="font-bold text-slate-800 px-1">AI Recommendations</h3>
        <div className="space-y-3">
          <div className="bg-brand-primary text-white p-6 rounded-[32px] flex gap-4 shadow-lg shadow-brand-primary/20">
            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center shrink-0">
              <Sparkles size={24} className="text-brand-secondary" />
            </div>
            <div className="space-y-1">
              <h4 className="font-bold text-sm">Loan Status</h4>
              <p className="text-[11px] text-white/70 leading-relaxed font-medium">
                You currently have <span className="text-white font-bold">{loans.length}</span> active BNPL loans. Your commitment equals <span className="text-white font-bold">{riskPercentage.toFixed(0)}%</span> of your income.
              </p>
            </div>
          </div>
          
          {riskPercentage > 20 && (
            <div className="bg-slate-900 text-white p-6 rounded-[32px] flex gap-4 shadow-lg shadow-slate-900/20">
              <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center shrink-0">
                <AlertCircle size={24} className="text-amber-400" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-sm">Budget Alert</h4>
                <p className="text-[11px] text-white/70 leading-relaxed font-medium">
                  Your BNPL spending is in the <span className="text-amber-400 font-bold">Caution</span> zone. Avoid new purchases until at least one loan is fully paid.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

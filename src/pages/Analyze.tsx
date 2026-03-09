import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, Info, AlertTriangle, Sparkles, ShieldAlert, Loader2, Target, CreditCard } from 'lucide-react';
import { cn } from '../lib/utils';
import { useApp, CURRENCY_SYMBOLS } from '../AppContext';
import { getRiskExplanation } from '../services/aiService';
import { ProviderLogo } from '../components/ProviderLogo';

const PROVIDERS = [
  'Shopee PayLater',
  'Kredivo',
  'Akulaku',
  'Atome',
  'Grab PayLater',
  'GoPayLater'
];

const PLANS = [
  { label: '3 Months', value: 3 },
  { label: '6 Months', value: 6 },
  { label: '12 Months', value: 12 },
];

export default function AnalyzePage() {
  const { totalMonthlyCommitment, disposableIncome, addLoan, loans, currency } = useApp();
  const symbol = CURRENCY_SYMBOLS[currency];
  const [step, setStep] = useState<'input' | 'result'>('input');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiText, setAiText] = useState('');
  const [formData, setFormData] = useState({
    itemName: '',
    price: '',
    provider: '',
    plan: 3
  });

  const priceNum = parseFloat(formData.price) || 0;
  const monthlyInstallment = priceNum / formData.plan;
  const newTotalCommitment = totalMonthlyCommitment + monthlyInstallment;
  const newRiskPercentage = (newTotalCommitment / disposableIncome) * 100;

  let riskStatus: 'Safe' | 'Caution' | 'High Risk' = 'Safe';
  if (newRiskPercentage > 40) riskStatus = 'High Risk';
  else if (newRiskPercentage > 20) riskStatus = 'Caution';

  // Late Payment Risk Prediction
  const calculateLateRisk = () => {
    let score = 0;
    score += loans.length * 10; // 10% per active loan
    score += (newRiskPercentage / 100) * 50; // Up to 50% based on commitment
    if (loans.length >= 3) score += 15; // Extra penalty for multiple loans
    return Math.min(Math.round(score), 95);
  };

  const lateRiskProb = calculateLateRisk();
  const lateRiskLevel = lateRiskProb > 40 ? 'High' : lateRiskProb > 20 ? 'Medium' : 'Low';

  const handleAnalyze = async () => {
    if (formData.itemName && formData.price && formData.provider) {
      setIsAnalyzing(true);
      setStep('result');
      
      const explanation = await getRiskExplanation({
        totalCommitment: newTotalCommitment,
        activeLoans: loans.length,
        newInstallment: monthlyInstallment,
        income: disposableIncome,
        riskLevel: riskStatus,
        itemName: formData.itemName,
        currencySymbol: symbol
      });
      
      setAiText(explanation);
      setIsAnalyzing(false);
    }
  };

  const reset = () => {
    setStep('input');
    setFormData({ itemName: '', price: '', provider: '', plan: 3 });
    setAiText('');
  };

  const handleAddLoan = () => {
    addLoan({
      id: Math.random().toString(36).substr(2, 9),
      itemName: formData.itemName,
      provider: formData.provider,
      totalAmount: priceNum,
      remainingAmount: priceNum,
      totalInstallments: formData.plan,
      remainingInstallments: formData.plan,
      nextPaymentDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      monthlyPayment: monthlyInstallment
    });
    reset();
  };

  return (
    <div className="flex flex-col pb-32">
      <AnimatePresence mode="wait">
        {step === 'input' ? (
          <motion.div 
            key="input"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="p-6 space-y-8"
          >
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Analyze Purchase</h1>
              <p className="text-slate-500 text-sm">Decision support for your next buy.</p>
            </div>

            <div className="space-y-6">
              {/* Smart Warning */}
              {loans.length >= 3 && (
                <div className="bg-amber-50 border border-amber-100 p-4 rounded-[24px] flex items-start gap-3">
                  <AlertTriangle size={18} className="text-amber-600 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-amber-800 uppercase tracking-widest">Smart Warning</p>
                    <p className="text-xs text-amber-700 leading-relaxed">
                      You already have {loans.length} active BNPL commitments.
                    </p>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-2">Item Name</label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                    <Target size={18} />
                  </div>
                  <input 
                    type="text"
                    placeholder="e.g. Sony Headphones"
                    className="w-full bg-white border border-slate-100 rounded-[20px] p-4 pl-12 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/10 transition-all shadow-sm"
                    value={formData.itemName}
                    onChange={(e) => setFormData({ ...formData, itemName: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-2">Item Price ({symbol})</label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">
                    {symbol}
                  </div>
                  <input 
                    type="number"
                    placeholder="0"
                    className="w-full bg-white border border-slate-100 rounded-[20px] p-4 pl-12 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/10 transition-all shadow-sm font-bold"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-2">BNPL Provider</label>
                <div className="grid grid-cols-2 gap-2">
                  {PROVIDERS.map((p) => (
                    <button
                      key={p}
                      onClick={() => setFormData({ ...formData, provider: p })}
                      className={cn(
                        "p-3 rounded-[18px] text-[11px] font-bold border transition-all flex items-center gap-2",
                        formData.provider === p 
                          ? "bg-brand-secondary border-brand-primary/20 text-brand-primary shadow-sm" 
                          : "bg-white border-slate-100 text-slate-500"
                      )}
                    >
                      <ProviderLogo name={p} size="sm" className="w-6 h-6" />
                      <span className="truncate">{p}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-2">Installment Plan</label>
                <div className="flex gap-2">
                  {PLANS.map((p) => (
                    <button
                      key={p.value}
                      onClick={() => setFormData({ ...formData, plan: p.value })}
                      className={cn(
                        "flex-1 p-3 rounded-[18px] text-xs font-bold border transition-all",
                        formData.plan === p.value 
                          ? "bg-brand-secondary border-brand-primary/20 text-brand-primary shadow-sm" 
                          : "bg-white border-slate-100 text-slate-500"
                      )}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button 
              onClick={handleAnalyze}
              disabled={!formData.itemName || !formData.price || !formData.provider}
              className="w-full bg-brand-primary text-white py-5 rounded-[24px] font-bold shadow-xl shadow-brand-primary/20 active:scale-[0.98] transition-all disabled:opacity-50 disabled:active:scale-100"
            >
              Analyze Impact
            </button>
          </motion.div>
        ) : (
          <motion.div 
            key="result"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-6 space-y-6"
          >
            <button onClick={() => setStep('input')} className="flex items-center gap-1 text-slate-400 text-sm font-bold">
              <ChevronLeft size={18} />
              Back
            </button>

            <div className="space-y-4">
              <div className="flex justify-between items-center px-1">
                <div className="flex items-center gap-2">
                  <div className={cn(
                    "px-3 py-1 rounded-full text-[10px] font-bold text-white uppercase tracking-widest",
                    riskStatus === 'Safe' ? "bg-emerald-500" :
                    riskStatus === 'Caution' ? "bg-amber-500" : "bg-red-500"
                  )}>
                    {riskStatus}
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">Assessment</h2>
                </div>
                
                <div className="text-right">
                  <div className="flex items-center gap-1 justify-end text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    <ShieldAlert size={10} />
                    Late Risk
                  </div>
                  <p className={cn(
                    "text-sm font-bold",
                    lateRiskLevel === 'Low' ? "text-emerald-600" :
                    lateRiskLevel === 'Medium' ? "text-amber-600" : "text-red-600"
                  )}>
                    {lateRiskProb}% ({lateRiskLevel})
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-50 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Total Price</span>
                    <span className="text-lg font-bold text-slate-900">{symbol} {priceNum.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Monthly Installment</span>
                    <span className="text-lg font-bold text-brand-primary">{symbol} {monthlyInstallment.toLocaleString()}</span>
                  </div>
                </div>
                <div className="p-6 bg-slate-50/50">
                  <div className="flex items-start gap-3">
                    <Info size={16} className="text-slate-400 mt-0.5" />
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Late Fee Policy</p>
                      <p className="text-[11px] text-slate-600 leading-relaxed">
                        {formData.provider} charges a flat fee plus interest per week on overdue balances.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* AI Explanation */}
              <div className={cn(
                "rounded-[32px] p-6 border space-y-3 relative overflow-hidden",
                riskStatus === 'Safe' ? "bg-emerald-50 border-emerald-100" :
                riskStatus === 'Caution' ? "bg-amber-50 border-amber-100" : "bg-red-50 border-red-100"
              )}>
                <div className={cn(
                  "flex items-center gap-2",
                  riskStatus === 'Safe' ? "text-emerald-700" :
                  riskStatus === 'Caution' ? "text-amber-700" : "text-red-700"
                )}>
                  <Sparkles size={16} />
                  <span className="text-[10px] font-bold uppercase tracking-widest">AI Analysis</span>
                </div>
                
                {isAnalyzing ? (
                  <div className="flex items-center gap-2 text-slate-400 py-2">
                    <Loader2 size={16} className="animate-spin" />
                    <span className="text-xs italic">Generating insights...</span>
                  </div>
                ) : (
                  <p className={cn(
                    "text-sm leading-relaxed font-medium",
                    riskStatus === 'Safe' ? "text-emerald-800" :
                    riskStatus === 'Caution' ? "text-amber-800" : "text-red-800"
                  )}>
                    {aiText}
                  </p>
                )}
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button 
                onClick={reset}
                className="flex-1 bg-white border border-slate-200 text-slate-600 py-4 rounded-[20px] font-bold active:scale-[0.98] transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={handleAddLoan}
                className="flex-1 bg-brand-primary text-white py-4 rounded-[20px] font-bold active:scale-[0.98] transition-all shadow-lg shadow-brand-primary/20"
              >
                Add to Loans
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, Clock, ChevronRight, Calendar, Bell, Info, Wallet } from 'lucide-react';
import { cn } from '../lib/utils';
import { useApp, CURRENCY_SYMBOLS } from '../AppContext';
import { Loan } from '../types';
import { ProviderLogo } from '../components/ProviderLogo';

export default function LoansPage() {
  const { loans, currency } = useApp();
  const symbol = CURRENCY_SYMBOLS[currency];
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);

  return (
    <div className="flex flex-col pb-32">
      <AnimatePresence mode="wait">
        {!selectedLoan ? (
          <motion.div 
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="p-6 space-y-6"
          >
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Active Loans</h1>
              <p className="text-slate-500 text-sm">Managing {loans.length} active commitments.</p>
            </div>

            <div className="space-y-4">
              {loans.length > 0 ? (
                loans.map((loan) => (
                  <button
                    key={loan.id}
                    onClick={() => setSelectedLoan(loan)}
                    className="w-full bg-white p-5 rounded-[32px] border border-slate-100 shadow-sm flex items-center justify-between active:scale-[0.98] transition-all text-left"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <ProviderLogo name={loan.provider} size="lg" />
                      <div className="flex-1">
                        <h3 className="font-bold text-slate-900">{loan.itemName}</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">{loan.provider} • {loan.remainingInstallments} left</p>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-brand-primary rounded-full" 
                            style={{ width: `${((loan.totalInstallments - loan.remainingInstallments) / loan.totalInstallments) * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      <div className="text-right">
                        <p className="font-bold text-sm text-slate-900">{symbol} {loan.remainingAmount.toLocaleString()}</p>
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Remaining</p>
                      </div>
                      <ChevronRight size={16} className="text-slate-300" />
                    </div>
                  </button>
                ))
              ) : (
                <div className="bg-white p-12 rounded-[32px] border border-dashed border-slate-200 text-center">
                  <p className="text-slate-400 text-sm italic">No active loans found.</p>
                </div>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="detail"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="p-6 space-y-8"
          >
            <button onClick={() => setSelectedLoan(null)} className="flex items-center gap-1 text-slate-400 text-sm font-bold">
              <ChevronLeft size={18} />
              Back to List
            </button>

            <div className="space-y-6">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-4">
                  <ProviderLogo name={selectedLoan.provider} size="lg" />
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">{selectedLoan.itemName}</h2>
                    <p className="text-slate-500 text-sm font-medium">{selectedLoan.provider}</p>
                  </div>
                </div>
                <div className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                  On Track
                </div>
              </div>

              {/* Progress Visualization */}
              <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm space-y-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Payment Progress</p>
                      <p className="text-2xl font-bold text-slate-900">
                        {Math.round(((selectedLoan.totalInstallments - selectedLoan.remainingInstallments) / selectedLoan.totalInstallments) * 100)}%
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Remaining</p>
                      <p className="text-lg font-bold text-brand-primary">{symbol} {selectedLoan.remainingAmount.toLocaleString()}</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-1.5 h-3">
                    {[...Array(selectedLoan.totalInstallments)].map((_, i) => {
                      const isPaid = i < (selectedLoan.totalInstallments - selectedLoan.remainingInstallments);
                      return (
                        <div 
                          key={i} 
                          className={cn(
                            "flex-1 rounded-full transition-all duration-500",
                            isPaid ? "bg-brand-primary" : "bg-slate-100"
                          )}
                        />
                      );
                    })}
                  </div>
                </div>

                <div className="bg-slate-50 rounded-[24px] p-4 flex items-center gap-3">
                  <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-amber-500 shadow-sm">
                    <Bell size={20} />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-bold text-slate-900">Next Payment Reminder</p>
                    <p className="text-[10px] text-slate-500 font-medium">Due on {new Date(selectedLoan.nextPaymentDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                  </div>
                  <button className="text-[10px] font-bold text-brand-primary uppercase tracking-wider">Edit</button>
                </div>
              </div>

              {/* Installment Timeline */}
              <div className="space-y-4">
                <h3 className="font-bold text-slate-800 px-1">Installment Timeline</h3>
                <div className="relative pl-8 space-y-8 before:content-[''] before:absolute before:left-[15px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
                  {[...Array(selectedLoan.totalInstallments)].map((_, i) => {
                    const isPaid = i < (selectedLoan.totalInstallments - selectedLoan.remainingInstallments);
                    const isNext = i === (selectedLoan.totalInstallments - selectedLoan.remainingInstallments);
                    
                    return (
                      <div key={i} className="relative">
                        <div className={cn(
                          "absolute -left-8 w-8 h-8 rounded-full border-4 border-white flex items-center justify-center z-10 shadow-sm",
                          isPaid ? "bg-brand-primary text-white" : isNext ? "bg-white border-brand-primary text-brand-primary" : "bg-slate-100 text-slate-400"
                        )}>
                          {isPaid ? (
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                          ) : (
                            <span className="text-[10px] font-bold">{i + 1}</span>
                          )}
                        </div>
                        <div className={cn(
                          "p-4 rounded-[24px] border transition-all",
                          isPaid ? "bg-slate-50 border-transparent opacity-60" : isNext ? "bg-white border-brand-primary/20 shadow-md shadow-brand-primary/5" : "bg-white border-slate-100"
                        )}>
                          <div className="flex justify-between items-center">
                            <div>
                              <p className="text-sm font-bold text-slate-900">Installment #{i + 1}</p>
                              <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">
                                {isPaid ? 'Completed' : isNext ? 'Due Soon' : 'Scheduled'}
                              </p>
                            </div>
                            <p className="font-bold text-sm text-slate-900">{symbol} {selectedLoan.monthlyPayment.toLocaleString()}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

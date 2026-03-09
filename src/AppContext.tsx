import React, { createContext, useContext, useState, useEffect } from 'react';
import { AppState, BNPLProvider, Loan, Currency } from './types';

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  IDR: 'Rp',
  USD: '$',
  SGD: 'S$',
  MYR: 'RM',
  PHP: '₱'
};

interface AppContextType extends AppState {
  toggleProvider: (id: string) => void;
  addLoan: (loan: Loan) => void;
  setCurrency: (currency: Currency) => void;
  totalMonthlyCommitment: number;
  riskStatus: 'Safe' | 'Caution' | 'High Risk';
  riskPercentage: number;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const DUMMY_DATA_BY_PROVIDER: Record<string, Loan[]> = {
  'shopee': [
    {
      id: 's1',
      itemName: 'Samsung Earbuds',
      provider: 'Shopee PayLater',
      totalAmount: 1200000,
      remainingAmount: 600000,
      totalInstallments: 4,
      remainingInstallments: 2,
      nextPaymentDate: '2026-03-15',
      monthlyPayment: 300000
    }
  ],
  'kredivo': [
    {
      id: 'k1',
      itemName: 'Gaming Mouse',
      provider: 'Kredivo',
      totalAmount: 650000,
      remainingAmount: 216000,
      totalInstallments: 3,
      remainingInstallments: 1,
      nextPaymentDate: '2026-03-22',
      monthlyPayment: 216000
    }
  ],
  'atome': [
    {
      id: 'a1',
      itemName: 'Nike Air Max',
      provider: 'Atome',
      totalAmount: 1500000,
      remainingAmount: 500000,
      totalInstallments: 3,
      remainingInstallments: 1,
      nextPaymentDate: '2026-03-12',
      monthlyPayment: 500000
    }
  ]
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [providers, setProviders] = useState<BNPLProvider[]>([
    { id: 'shopee', name: 'Shopee PayLater', connected: false },
    { id: 'kredivo', name: 'Kredivo', connected: false },
    { id: 'akulaku', name: 'Akulaku', connected: false },
    { id: 'atome', name: 'Atome', connected: false },
    { id: 'grab', name: 'Grab PayLater', connected: false },
    { id: 'gopay', name: 'GoPayLater', connected: false },
  ]);

  const [loans, setLoans] = useState<Loan[]>([]);
  const [currency, setCurrency] = useState<Currency>('IDR');
  const disposableIncome = 2500000; // Rp 2.500.000

  const toggleProvider = (id: string) => {
    setProviders(prev => prev.map(p => {
      if (p.id === id) {
        const newState = !p.connected;
        if (newState) {
          // Sync loans
          const newLoans = DUMMY_DATA_BY_PROVIDER[id] || [];
          setLoans(current => {
            const existingIds = new Set(current.map(l => l.id));
            const uniqueNewLoans = newLoans.filter(l => !existingIds.has(l.id));
            return [...current, ...uniqueNewLoans];
          });
        } else {
          // Remove loans
          const loansToRemove = new Set((DUMMY_DATA_BY_PROVIDER[id] || []).map(l => l.id));
          setLoans(current => current.filter(l => !loansToRemove.has(l.id)));
        }
        return { ...p, connected: newState };
      }
      return p;
    }));
  };

  const addLoan = (loan: Loan) => {
    setLoans(prev => [...prev, loan]);
  };

  const totalMonthlyCommitment = loans.reduce((sum, loan) => sum + loan.monthlyPayment, 0);
  const riskPercentage = (totalMonthlyCommitment / disposableIncome) * 100;

  let riskStatus: 'Safe' | 'Caution' | 'High Risk' = 'Safe';
  if (riskPercentage > 40) riskStatus = 'High Risk';
  else if (riskPercentage > 20) riskStatus = 'Caution';

  return (
    <AppContext.Provider value={{ 
      providers, 
      loans, 
      disposableIncome, 
      currency,
      toggleProvider, 
      addLoan,
      setCurrency,
      totalMonthlyCommitment,
      riskStatus,
      riskPercentage
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};

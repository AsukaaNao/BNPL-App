export type RiskStatus = 'Safe' | 'Caution' | 'High Risk';

export interface BNPLProvider {
  id: string;
  name: string;
  connected: boolean;
}

export interface Loan {
  id: string;
  itemName: string;
  provider: string;
  totalAmount: number;
  remainingAmount: number;
  totalInstallments: number;
  remainingInstallments: number;
  nextPaymentDate: string;
  monthlyPayment: number;
}

export type Currency = 'IDR' | 'USD' | 'SGD' | 'MYR' | 'PHP';

export interface AppState {
  providers: BNPLProvider[];
  loans: Loan[];
  disposableIncome: number;
  currency: Currency;
}

export interface ExpenseItem {
  id: string;
  label: string;
  amount: number;
  isCustom: boolean;
}

export interface FinancialInput {
  annualIncomeHusband: number; // In 10,000 Yen (Man-en)
  bonusHusband: number;        // In 10,000 Yen (Man-en)
  dependentsHusband: number;   // Number of people
  
  annualIncomeWife: number;    // In 10,000 Yen (Man-en)
  bonusWife: number;           // In 10,000 Yen (Man-en)
  dependentsWife: number;      // Number of people

  expenses: ExpenseItem[];
}

export interface CalculationResult {
  netIncomeHusband: number;
  netIncomeWife: number;
  totalNetIncomeYearly: number;
  totalFixedCostsYearly: number;
  availableLivingCostYearly: number;
  availableLivingCostMonthly: number;
}

export enum AdviceStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}
import { FinancialInput } from './types';

export const COLORS = {
  primary: '#0f172a', // Slate 900
  accent: '#3b82f6',  // Blue 500
  success: '#10b981', // Emerald 500
  warning: '#f59e0b', // Amber 500
  danger: '#ef4444',  // Red 500
  chart: {
    living: '#f87171', // Red 400 for the remaining budget
  }
};

export const CHART_PALETTE = [
  '#60a5fa', // Blue 400
  '#34d399', // Emerald 400
  '#fbbf24', // Amber 400
  '#a78bfa', // Violet 400
  '#94a3b8', // Slate 400
  '#f472b6', // Pink 400
  '#2dd4bf', // Teal 400
  '#fb923c', // Orange 400
  '#818cf8', // Indigo 400
  '#a3e635', // Lime 400
];

export const INITIAL_INPUT: FinancialInput = {
  annualIncomeHusband: 500, // 5 Million Yen
  bonusHusband: 100,        // 1 Million Yen
  dependentsHusband: 1,     // e.g. Spouse (if spouse income is low) or child
  
  annualIncomeWife: 300,    // 3 Million Yen
  bonusWife: 0,
  dependentsWife: 0,

  expenses: [
    { id: 'housing', label: '住居費', amount: 100000, isCustom: false },
    { id: 'education', label: '教育費', amount: 30000, isCustom: false },
    { id: 'insurance', label: '保険料', amount: 20000, isCustom: false },
    { id: 'savings', label: '貯蓄・運用', amount: 50000, isCustom: false },
    { id: 'other', label: 'その他固定費', amount: 10000, isCustom: false },
  ]
};
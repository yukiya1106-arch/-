import { FinancialInput, CalculationResult } from '../types';

/**
 * Calculates Employment Income Deduction (給与所得控除)
 * Based on 2020+ regulations.
 * Input/Output in Yen.
 */
const getEmploymentIncomeDeduction = (gross: number): number => {
  if (gross <= 1625000) return 550000;
  if (gross <= 1800000) return gross * 0.4 - 100000;
  if (gross <= 3600000) return gross * 0.3 + 80000;
  if (gross <= 6600000) return gross * 0.2 + 440000;
  if (gross <= 8500000) return gross * 0.1 + 1100000;
  return 1950000; // Cap at 8.5M
};

/**
 * Calculates Income Tax (所得税)
 * Progressive tax rates.
 * Input: Taxable Income (Yen)
 */
const getIncomeTax = (taxableIncome: number): number => {
  if (taxableIncome <= 0) return 0;
  if (taxableIncome <= 1950000) return taxableIncome * 0.05;
  if (taxableIncome <= 3300000) return taxableIncome * 0.1 - 97500;
  if (taxableIncome <= 6950000) return taxableIncome * 0.2 - 427500;
  if (taxableIncome <= 9000000) return taxableIncome * 0.23 - 636000;
  if (taxableIncome <= 18000000) return taxableIncome * 0.33 - 1536000;
  if (taxableIncome <= 40000000) return taxableIncome * 0.40 - 2796000;
  return taxableIncome * 0.45 - 4796000;
};

/**
 * Calculates Net Income (手取り) based on Japanese tax system.
 * Inputs in 10,000 Yen units (Man-en).
 */
const calculateDetailedNetIncome = (grossManEn: number, bonusManEn: number, dependents: number): number => {
  const gross = grossManEn * 10000;
  
  if (gross === 0) return 0;

  // 1. Social Insurance (Health, Pension, Employment)
  // Simplified approximation: ~15% of gross income (including bonus).
  // Health ~5%, Pension ~9.15%, Employment ~0.6%
  const socialInsurance = Math.floor(gross * 0.15);

  // 2. Employment Income Deduction
  const employmentDeduction = getEmploymentIncomeDeduction(gross);

  // 3. Basic Deduction (Kiso Kojo) - Simplified to 480k for most earners under 24M
  const basicDeduction = 480000;

  // 4. Dependent Deduction (Fuyo Kojo) - Simplified to 380k per person
  // (Note: Spouses have separate deduction logic, but we simplify here)
  const dependentDeduction = dependents * 380000;

  // 5. Taxable Income for Income Tax
  let taxableIncome = gross - employmentDeduction - socialInsurance - basicDeduction - dependentDeduction;
  if (taxableIncome < 0) taxableIncome = 0;

  // Round down to nearest 1000 for tax calculation basis (simplified)
  taxableIncome = Math.floor(taxableIncome / 1000) * 1000;

  // 6. Calculate Income Tax
  let incomeTax = getIncomeTax(taxableIncome);
  // Add Reconstruction Tax (2.1%)
  incomeTax = Math.floor(incomeTax * 1.021);

  // 7. Calculate Resident Tax (Juuminzei)
  // Roughly 10% of taxable income + 5000 yen basic charge
  // Resident tax taxable income is slightly different (deductions differ), but we approximate.
  // Resident tax basic deduction is 430k instead of 480k, so taxable is slightly higher.
  const residentTaxableIncome = Math.max(0, taxableIncome + 50000); // Rough adjustment
  const residentTax = Math.floor(residentTaxableIncome * 0.1) + 5000;

  // 8. Final Net Income
  const netIncome = gross - socialInsurance - incomeTax - residentTax;

  return Math.max(0, netIncome);
};

export const calculateBudget = (input: FinancialInput): CalculationResult => {
  const netHusband = calculateDetailedNetIncome(input.annualIncomeHusband, input.bonusHusband, input.dependentsHusband);
  const netWife = calculateDetailedNetIncome(input.annualIncomeWife, input.bonusWife, input.dependentsWife);
  
  const totalNetIncomeYearly = netHusband + netWife;

  // Sum all expenses from the list
  const totalFixedCostsMonthly = input.expenses.reduce((sum, item) => sum + item.amount, 0);

  const totalFixedCostsYearly = totalFixedCostsMonthly * 12;

  const availableLivingCostYearly = totalNetIncomeYearly - totalFixedCostsYearly;
  
  const availableLivingCostMonthly = Math.floor(availableLivingCostYearly / 12);

  return {
    netIncomeHusband: netHusband,
    netIncomeWife: netWife,
    totalNetIncomeYearly,
    totalFixedCostsYearly,
    availableLivingCostYearly,
    availableLivingCostMonthly,
  };
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' }).format(amount);
};
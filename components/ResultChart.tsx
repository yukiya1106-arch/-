import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { CalculationResult, FinancialInput } from '../types';
import { COLORS, CHART_PALETTE } from '../constants';
import { formatCurrency } from '../utils/calculations';

interface ResultChartProps {
  result: CalculationResult;
  input: FinancialInput;
}

export const ResultChart: React.FC<ResultChartProps> = ({ result, input }) => {
  // Logic: Break down Monthly Net Income usage
  const monthlyNetIncome = result.totalNetIncomeYearly / 12;
  const livingCost = result.availableLivingCostMonthly;

  // Map expenses to chart data
  const expenseData = input.expenses.map((item, index) => ({
    name: item.label,
    value: item.amount,
    color: CHART_PALETTE[index % CHART_PALETTE.length]
  }));

  const data = [
    ...expenseData,
    { name: '生活費(残り)', value: Math.max(0, livingCost), color: COLORS.chart.living },
  ].filter(item => item.value > 0);

  // Custom tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-slate-100 shadow-lg rounded-lg text-sm z-50">
          <p className="font-bold text-slate-800">{payload[0].name}</p>
          <p className="text-slate-600">
            {formatCurrency(payload[0].value)} 
            <span className="text-xs ml-1 text-slate-400">
              ({((payload[0].value / monthlyNetIncome) * 100).toFixed(1)}%)
            </span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={2}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend 
            verticalAlign="bottom" 
            height={48} 
            iconType="circle"
            formatter={(value) => <span className="text-slate-600 text-xs font-medium">{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};
import React, { useState } from 'react';
import { Users, ChevronDown, ChevronUp, Briefcase, UserPlus } from 'lucide-react';
import { formatCurrency } from '../utils/calculations';

interface IncomeInputProps {
  label: string;
  annualIncome: number;
  bonus: number;
  dependents: number;
  netIncome: number;
  onIncomeChange: (val: number) => void;
  onBonusChange: (val: number) => void;
  onDependentsChange: (val: number) => void;
}

export const IncomeInput: React.FC<IncomeInputProps> = ({
  label,
  annualIncome,
  bonus,
  dependents,
  netIncome,
  onIncomeChange,
  onBonusChange,
  onDependentsChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className={`rounded-xl border transition-all duration-200 ${isOpen ? 'bg-blue-50 border-blue-200 shadow-md' : 'bg-white border-slate-200 hover:border-blue-200'}`}>
      {/* Header / Main Input */}
      <div className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <Users className="w-5 h-5 text-blue-600" />
          <label className="text-sm font-semibold text-slate-700">{label}</label>
        </div>

        <div className="flex items-end gap-2 mb-3">
          <input
            type="number"
            value={annualIncome === 0 ? '' : annualIncome}
            onChange={(e) => onIncomeChange(Number(e.target.value))}
            className="w-full text-right p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-xl font-mono font-bold bg-white"
            placeholder="0"
            step={10}
          />
          <span className="text-sm text-slate-500 mb-2 font-medium w-12 text-right flex-shrink-0">万円</span>
        </div>

        <div className="flex justify-between items-center bg-white/50 rounded-lg p-2 border border-slate-100">
          <div>
            <p className="text-xs text-slate-400">手取り年収 (概算)</p>
            <p className="text-lg font-bold text-slate-700">{formatCurrency(netIncome)}</p>
          </div>
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="text-xs flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium px-2 py-1 rounded hover:bg-blue-100 transition-colors"
          >
            詳細設定 {isOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>
      </div>

      {/* Expanded Details */}
      {isOpen && (
        <div className="border-t border-blue-100 p-4 space-y-4 bg-white/50 rounded-b-xl">
          {/* Bonus Input */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
              <Briefcase className="w-3 h-3" />
              <span>内、ボーナス支給額 (額面)</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={bonus === 0 ? '' : bonus}
                onChange={(e) => onBonusChange(Number(e.target.value))}
                className="w-full text-right p-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="0"
              />
              <span className="text-xs text-slate-500 w-8 text-right">万円</span>
            </div>
            <p className="text-[10px] text-slate-400">※年収に含まれる金額を入力してください</p>
          </div>

          {/* Dependents Input */}
          <div className="flex flex-col gap-1">
             <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
              <UserPlus className="w-3 h-3" />
              <span>扶養人数 (配偶者・子など)</span>
            </div>
            <div className="flex items-center gap-2">
               <input
                type="range"
                min="0"
                max="5"
                value={dependents}
                onChange={(e) => onDependentsChange(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
              <span className="text-sm font-bold w-8 text-right text-slate-700">{dependents}人</span>
            </div>
            <p className="text-[10px] text-slate-400">※税金の控除額計算に使用します</p>
          </div>
        </div>
      )}
    </div>
  );
};
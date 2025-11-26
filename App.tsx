import React, { useState, useMemo } from 'react';
import { 
  Wallet, 
  Home, 
  GraduationCap, 
  ShieldCheck, 
  PiggyBank, 
  Users,
  AlertCircle,
  TrendingUp,
  BrainCircuit,
  Loader2,
  Plus,
  MoreHorizontal,
  Tag,
  Car
} from 'lucide-react';
import { INITIAL_INPUT } from './constants';
import { FinancialInput, CalculationResult, AdviceStatus } from './types';
import { calculateBudget, formatCurrency } from './utils/calculations';
import { InputCard } from './components/InputCard';
import { IncomeInput } from './components/IncomeInput';
import { ResultChart } from './components/ResultChart';
import { getFinancialAdvice } from './services/geminiService';
import ReactMarkdown from 'react-markdown';

export default function App() {
  const [input, setInput] = useState<FinancialInput>(INITIAL_INPUT);
  const [adviceStatus, setAdviceStatus] = useState<AdviceStatus>(AdviceStatus.IDLE);
  const [adviceText, setAdviceText] = useState<string>("");

  const result: CalculationResult = useMemo(() => calculateBudget(input), [input]);

  // Handlers for detailed income changes
  const updateHusbandIncome = (field: 'annualIncomeHusband' | 'bonusHusband' | 'dependentsHusband', value: number) => {
    setInput(prev => ({ ...prev, [field]: value }));
    resetAdvice();
  };

  const updateWifeIncome = (field: 'annualIncomeWife' | 'bonusWife' | 'dependentsWife', value: number) => {
    setInput(prev => ({ ...prev, [field]: value }));
    resetAdvice();
  };

  // Handler for expense changes
  const updateExpenseAmount = (id: string, amount: number) => {
    setInput(prev => ({
      ...prev,
      expenses: prev.expenses.map(item => 
        item.id === id ? { ...item, amount } : item
      )
    }));
    resetAdvice();
  };

  const updateExpenseLabel = (id: string, label: string) => {
    setInput(prev => ({
      ...prev,
      expenses: prev.expenses.map(item => 
        item.id === id ? { ...item, label } : item
      )
    }));
  };

  const addExpenseItem = () => {
    const newId = `custom-${Date.now()}`;
    setInput(prev => ({
      ...prev,
      expenses: [
        ...prev.expenses,
        { id: newId, label: '追加項目', amount: 0, isCustom: true }
      ]
    }));
    resetAdvice();
  };

  const removeExpenseItem = (id: string) => {
    setInput(prev => ({
      ...prev,
      expenses: prev.expenses.filter(item => item.id !== id)
    }));
    resetAdvice();
  };

  const resetAdvice = () => {
    if (adviceStatus === AdviceStatus.SUCCESS || adviceStatus === AdviceStatus.ERROR) {
      setAdviceStatus(AdviceStatus.IDLE);
      setAdviceText("");
    }
  };

  const handleGetAdvice = async () => {
    setAdviceStatus(AdviceStatus.LOADING);
    try {
      const advice = await getFinancialAdvice(input, result);
      setAdviceText(advice);
      setAdviceStatus(AdviceStatus.SUCCESS);
    } catch (e) {
      setAdviceText("エラーが発生しました。もう一度お試しください。");
      setAdviceStatus(AdviceStatus.ERROR);
    }
  };

  const isDeficit = result.availableLivingCostMonthly < 0;

  // Helper to map ID to Icon
  const getIconForId = (id: string) => {
    if (id.includes('housing')) return Home;
    if (id.includes('education')) return GraduationCap;
    if (id.includes('insurance')) return ShieldCheck;
    if (id.includes('savings')) return PiggyBank;
    if (id.includes('other')) return MoreHorizontal;
    if (id.includes('car')) return Car;
    return Tag;
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-12">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg text-white">
              <Wallet className="w-5 h-5" />
            </div>
            <h1 className="text-lg md:text-xl font-bold text-slate-900 tracking-tight">
              LifePlan Reality Check
            </h1>
          </div>
          <div className="text-xs md:text-sm text-slate-500 font-medium hidden md:block">
            手取りから算出する「真実の生活費」
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        
        {/* Intro Card */}
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6">
          <h2 className="flex items-center gap-2 text-blue-800 font-bold text-lg mb-2">
            <AlertCircle className="w-5 h-5" />
            なぜこのツールが必要？
          </h2>
          <p className="text-sm text-blue-900/80 leading-relaxed">
            ライフプラン作成時、多くの方が食費や日用品費などの「生活費」を少なく見積もりがちです。
            実際の手取り額から固定費（住宅・教育・保険・貯蓄・その他）を引いた残額を計算し、
            <span className="font-bold underline decoration-blue-400 decoration-2 underline-offset-2 mx-1">
              本当に使える金額
            </span>
            を可視化しましょう。
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Inputs */}
          <div className="lg:col-span-7 space-y-8">
            
            <section>
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-200 text-xs font-bold text-slate-600">1</span>
                収入の入力 (額面)
              </h3>
              <p className="text-sm text-slate-500 mb-4">
                額面の年収を入力してください。「詳細設定」からボーナス額や扶養人数を指定すると手取り計算の精度が上がります。
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <IncomeInput
                  label="夫の額面年収"
                  annualIncome={input.annualIncomeHusband}
                  bonus={input.bonusHusband}
                  dependents={input.dependentsHusband}
                  netIncome={result.netIncomeHusband}
                  onIncomeChange={(v) => updateHusbandIncome('annualIncomeHusband', v)}
                  onBonusChange={(v) => updateHusbandIncome('bonusHusband', v)}
                  onDependentsChange={(v) => updateHusbandIncome('dependentsHusband', v)}
                />
                
                <IncomeInput
                  label="妻の額面年収"
                  annualIncome={input.annualIncomeWife}
                  bonus={input.bonusWife}
                  dependents={input.dependentsWife}
                  netIncome={result.netIncomeWife}
                  onIncomeChange={(v) => updateWifeIncome('annualIncomeWife', v)}
                  onBonusChange={(v) => updateWifeIncome('bonusWife', v)}
                  onDependentsChange={(v) => updateWifeIncome('dependentsWife', v)}
                />
              </div>
              <div className="mt-3 text-right">
                <p className="text-[10px] text-slate-400">
                  ※社会保険料・所得税・住民税を概算して手取りを算出します。
                </p>
              </div>
            </section>

            <section>
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-200 text-xs font-bold text-slate-600">2</span>
                固定費の入力 (月額)
              </h3>
              <p className="text-sm text-slate-500 mb-4">
                住宅、教育、保険、貯蓄など、毎月必ず出ていくお金や積み立てるお金を入力してください。
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {input.expenses.map((item) => (
                  <InputCard
                    key={item.id}
                    label={item.label}
                    value={item.amount}
                    onChange={(v) => updateExpenseAmount(item.id, v)}
                    onLabelChange={item.isCustom ? (v) => updateExpenseLabel(item.id, v) : undefined}
                    onDelete={item.isCustom ? () => removeExpenseItem(item.id) : undefined}
                    unit="円"
                    icon={getIconForId(item.id)}
                    isCustom={item.isCustom}
                  />
                ))}
                
                {/* Add Button */}
                <button
                  onClick={addExpenseItem}
                  className="p-4 rounded-xl border-2 border-dashed border-slate-300 hover:border-blue-400 hover:bg-blue-50 text-slate-500 hover:text-blue-600 transition-all flex flex-col items-center justify-center gap-2 min-h-[120px]"
                >
                  <div className="bg-white p-2 rounded-full shadow-sm">
                    <Plus className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-bold">項目を追加</span>
                </button>
              </div>
            </section>
          </div>

          {/* Right Column: Results */}
          <div className="lg:col-span-5 space-y-6">
            <div className={`sticky top-24 rounded-2xl p-6 shadow-xl border-2 transition-colors duration-300 ${isDeficit ? 'bg-red-50 border-red-100' : 'bg-white border-blue-100'}`}>
              
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                算出結果 (月額換算)
              </h3>

              <div className="space-y-6">
                <div className="flex justify-center">
                  <div className="w-48 h-48 relative">
                     <ResultChart result={result} input={input} />
                     <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                       <span className="text-xs text-slate-400 font-medium">収支内訳</span>
                     </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500">世帯手取り月額(概算)</span>
                    <span className="font-medium text-slate-900">{formatCurrency(Math.floor(result.totalNetIncomeYearly / 12))}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500">固定費合計</span>
                    <span className="font-medium text-slate-900">-{formatCurrency(Math.floor(result.totalFixedCostsYearly / 12))}</span>
                  </div>
                  
                  <div className="border-t border-slate-200 pt-3 mt-2">
                    <p className="text-center text-sm text-slate-500 mb-1">あなたが生活費として使えるのは...</p>
                    <div className={`text-center text-3xl md:text-4xl font-black ${isDeficit ? 'text-red-500' : 'text-blue-600'}`}>
                      {formatCurrency(result.availableLivingCostMonthly)}
                    </div>
                    <p className="text-center text-xs text-slate-400 mt-1">/ 月</p>
                  </div>
                </div>

                {isDeficit && (
                  <div className="bg-red-100 text-red-700 p-3 rounded-lg text-xs font-bold text-center animate-pulse">
                    注意：予算オーバーです。貯蓄を減らすか、固定費を見直してください。
                  </div>
                )}
                
                {!isDeficit && result.availableLivingCostMonthly < 100000 && (
                   <div className="bg-orange-50 text-orange-700 p-3 rounded-lg text-xs font-medium text-center">
                   生活費が10万円を切っています。食費・光熱費・日用品費として現実的か確認してください。
                 </div>
                )}

              </div>
            </div>
            
            {/* AI Advisor Section */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  <BrainCircuit className="w-5 h-5 text-purple-600" />
                  AI家計診断
                </h3>
                {adviceStatus === AdviceStatus.IDLE && (
                   <span className="bg-purple-100 text-purple-700 text-xs px-2 py-1 rounded-full font-bold">Recommended</span>
                )}
              </div>
              
              {adviceStatus === AdviceStatus.IDLE && (
                <div className="text-center">
                   <p className="text-sm text-slate-500 mb-4">
                     Gemini AIがあなたの収支バランスをプロの視点で分析します。
                   </p>
                   <button 
                    onClick={handleGetAdvice}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 px-4 rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                   >
                     <BrainCircuit className="w-4 h-4" />
                     分析する
                   </button>
                </div>
              )}

              {adviceStatus === AdviceStatus.LOADING && (
                <div className="flex flex-col items-center justify-center py-6 text-slate-400">
                  <Loader2 className="w-8 h-8 animate-spin mb-2 text-purple-600" />
                  <span className="text-sm font-medium">AIが家計を分析中...</span>
                </div>
              )}

              {(adviceStatus === AdviceStatus.SUCCESS || adviceStatus === AdviceStatus.ERROR) && (
                <div className="animate-in fade-in duration-500">
                  <div className="prose prose-sm prose-slate max-w-none bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <ReactMarkdown>{adviceText}</ReactMarkdown>
                  </div>
                  <button 
                    onClick={handleGetAdvice}
                    className="mt-4 text-xs text-slate-400 hover:text-slate-600 underline w-full text-center"
                  >
                    再分析する
                  </button>
                </div>
              )}
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
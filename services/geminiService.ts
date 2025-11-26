import { GoogleGenAI } from "@google/genai";
import { FinancialInput, CalculationResult } from '../types';
import { formatCurrency } from '../utils/calculations';

export const getFinancialAdvice = async (
  input: FinancialInput,
  result: CalculationResult
): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Dynamically format expenses list for the prompt
  const expensesListStr = input.expenses
    .map(item => `- ${item.label}(月): ${formatCurrency(item.amount)}`)
    .join('\n');

  const prompt = `
あなたはプロのファイナンシャルプランナーです。
以下の夫婦の家計状況に基づいて、家計の健全性の分析と、改善のためのアドバイスを3点、簡潔に教えてください。
特に「計算上の生活費」と「一般的な生活感覚」の乖離があれば指摘してください。

【入力データ】
- 夫: 額面年収 ${input.annualIncomeHusband}万円 (内ボーナス ${input.bonusHusband}万円) / 扶養 ${input.dependentsHusband}人
- 妻: 額面年収 ${input.annualIncomeWife}万円 (内ボーナス ${input.bonusWife}万円) / 扶養 ${input.dependentsWife}人

【固定費内訳】
${expensesListStr}

【算出結果】
- 世帯手取り年収: ${formatCurrency(result.totalNetIncomeYearly)} (夫: ${formatCurrency(result.netIncomeHusband)} / 妻: ${formatCurrency(result.netIncomeWife)})
- 算出された月額生活費（食費・光熱費・被服・娯楽等）: ${formatCurrency(result.availableLivingCostMonthly)}

ターゲット読者は、ライフプラン作成時についつい生活費を少なめに見積もってしまう夫婦です。
使途不明金（ラテマネーなど）の危険性についても触れてください。
ボーナスへの依存度が高い場合は、ボーナスがない月の家計管理についてもアドバイスしてください。
「その他」や追加された項目についても、もし金額が大きければ言及してください。
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "アドバイスの生成に失敗しました。";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("AIアドバイスの取得中にエラーが発生しました。");
  }
};
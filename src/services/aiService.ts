import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function getRiskExplanation(data: {
  totalCommitment: number;
  activeLoans: number;
  newInstallment: number;
  income: number;
  riskLevel: string;
  itemName: string;
  currencySymbol: string;
}) {
  try {
    const prompt = `
      You are a helpful financial advisor for a BNPL (Buy Now Pay Later) risk analysis app.
      Analyze the following data and provide a short, human-friendly explanation (2-3 sentences) of the financial risk.
      
      Data:
      - Item: ${data.itemName}
      - New Monthly Installment: ${data.currencySymbol} ${data.newInstallment.toLocaleString()}
      - Total Commitment (including new): ${data.currencySymbol} ${data.totalCommitment.toLocaleString()}
      - Number of Active Loans: ${data.activeLoans}
      - Monthly Disposable Income: ${data.currencySymbol} ${data.income.toLocaleString()}
      - Predicted Risk Level: ${data.riskLevel}
      
      The explanation should be empathetic but clear about the impact on their budget.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });

    return response.text || getDefaultExplanation(data);
  } catch (error) {
    console.error("AI Error:", error);
    return getDefaultExplanation(data);
  }
}

function getDefaultExplanation(data: {
  totalCommitment: number;
  activeLoans: number;
  newInstallment: number;
  income: number;
  riskLevel: string;
  itemName: string;
  currencySymbol: string;
}) {
  const percentage = (data.totalCommitment / data.income) * 100;
  let text = `Adding this purchase will increase your monthly commitment to ${data.currencySymbol} ${data.totalCommitment.toLocaleString()}, which is about ${percentage.toFixed(0)}% of your disposable income.`;
  
  if (data.activeLoans > 2) {
    text += ` You already have ${data.activeLoans} active loans, which makes your budget tighter.`;
  }
  
  if (data.riskLevel === 'High Risk') {
    text += ` This could significantly impact your ability to cover essential expenses next month.`;
  } else if (data.riskLevel === 'Caution') {
    text += ` Consider if this purchase is truly necessary right now.`;
  } else {
    text += ` This fits within your current budget safely.`;
  }
  
  return text;
}

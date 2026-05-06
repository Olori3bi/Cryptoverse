import { GoogleGenAI, Type } from "@google/genai";
import { Asset } from "../types";

let aiInstance: GoogleGenAI | null = null;

const getAI = () => {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not set");
    }
    aiInstance = new GoogleGenAI({ apiKey });
  }
  return aiInstance;
};

/**
 * Sanitizes the AI response by removing markdown blocks and trimming whitespace.
 */
function sanitizeJsonString(text: string): string {
  return text
    .trim()
    .replace(/^```json\n?/, "")
    .replace(/\n?```$/, "")
    .trim();
}

export async function getPortfolioInsights(assets: Asset[]) {
  const ai = getAI();
  const assetSummary = assets.map(a => `${a.name} (${a.symbol}): $${a.value} (${a.change24h}% 24h)`).join('\n');
  
  const prompt = `
    You are a professional crypto portfolio assistant. 
    Analyze this portfolio and provide 3 concise, actionable insights or warnings.
    Focus on risk, performance, and diversification.
    
    Portfolio:
    ${assetSummary}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING
          }
        }
      }
    });

    const text = response.text;
    if (!text) return ["Unable to generate insights at this time."];
    
    return JSON.parse(sanitizeJsonString(text)) as string[];
  } catch (error) {
    console.error("Gemini Insight Error:", error);
    return ["AI analysis currently unavailable. Check your network connection."];
  }
}

export async function getPortfolioRebalancingSuggestions(assets: Asset[], favorites: Set<string>, totalBalance: number) {
  const ai = getAI();
  const assetSummary = assets.map(a => `${a.name} (${a.symbol}): $${a.value} (${a.change24h}% 24h, Favorite: ${favorites.has(a.id)})`).join('\n');
  
  const prompt = `
    You are a professional crypto portfolio assistant. 
    Analyze this portfolio with a focus on REBALANCING.
    Consider the user's "Favorite" assets as their desired core holdings.
    Provide 3 concise, specific suggestions to optimize diversification or target growth.
    Examples: "Consider increasing allocation to SOL for potential growth.", "Your BTC position is large; diversify into favorites like ETH."
    
    Portfolio:
    Total Balance: $${totalBalance}
    Assets:
    ${assetSummary}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING
          }
        }
      }
    });

    const text = response.text;
    if (!text) return ["Unable to generate rebalancing suggestions at this time."];
    
    return JSON.parse(sanitizeJsonString(text)) as string[];
  } catch (error) {
    console.error("Gemini Rebalancing Error:", error);
    return ["Rebalancing analysis currently unavailable."];
  }
}

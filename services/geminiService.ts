
import { GoogleGenAI } from "@google/genai";
import { Product } from "../types";

export const getInventoryInsights = async (products: Product[]) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const lowStockItems = products.filter(p => p.currentStock <= p.minStockLevel);
  const inventoryValue = products.reduce((acc, p) => acc + (p.currentStock * p.price), 0);
  
  const prompt = `
    As an AI Inventory Specialist, analyze the following inventory state for a manufacturer and provide 3-5 concise, actionable bullet points of strategic advice.
    
    Current Inventory Value: $${inventoryValue.toLocaleString()}
    Low Stock Items: ${lowStockItems.map(p => `${p.name} (Stock: ${p.currentStock}, Min: ${p.minStockLevel})`).join(', ') || 'None'}
    
    Focus on risk mitigation, ordering optimization, and cost saving. Return text only.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 }
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Unable to fetch AI insights at this time. Please check back later.";
  }
};

export const getProductSpecificInsights = async (product: Product) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const isLowStock = product.currentStock <= product.minStockLevel;
  
  const prompt = `
    As an industrial inventory analyst, provide a 2-sentence strategic insight for the following product:
    Product: ${product.name}
    Category: ${product.category}
    Current Stock: ${product.currentStock} ${product.unit}
    Min Threshold: ${product.minStockLevel} ${product.unit}
    Unit Price: $${product.price}
    Status: ${isLowStock ? 'LOW STOCK' : 'HEALTHY'}
    
    Focus on reorder urgency, capital lock-up risk, or category-specific handling. Keep it professional and concise.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 }
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Product Detail Error:", error);
    return "Insights unavailable for this SKU.";
  }
};

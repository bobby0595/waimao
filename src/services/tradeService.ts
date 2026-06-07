import { GoogleGenAI } from "@google/genai";
import { Buyer, SearchResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function searchTradeData(keyword: string, hsCode?: string, targetCountry?: string): Promise<SearchResult> {
  const prompt = `
    As a global trade and industry expert, analyze the following product search:
    Keyword: ${keyword}
    HS Code: ${hsCode || 'Not specified'}
    Target Country: ${targetCountry || 'Global'}
    
    STEP 1: Identify the specific industry this product belongs to (e.g., "Renewable Energy", "Textile & Apparel", "Consumer Electronics").
    
    STEP 2: Find as many potential buyers/importers as possible (aim for up to 100). 
    CRITICAL: Include a comprehensive mix of large corporations, medium-sized distributors, and small niche importers. Do NOT ignore small customers.
    
    CURRENT DATE: March 2026. 
    PRIORITIZE: Data from late 2025 and 2026.
    
    IMPORTANT: Provide all text descriptions (Company Name, Product Description, Market Analysis, Industry) in BOTH Chinese and English.
    
    For each buyer, provide:
    1. Company Name (Bilingual)
    2. Country
    3. Last Shipment Date (Must be recent, e.g., "Jan 2026" or "Feb 2026")
    4. Typical Product Description they import (Bilingual)
    5. Estimated Annual Volume (Bilingual, e.g., "5-10 containers / 5-10个集装箱")
    6. A reliability score (1-100)
    
    Also provide a brief market analysis (2-3 sentences, Bilingual) and the top 5 countries importing this product.
    
    Return the data in a structured JSON format matching this schema:
    {
      "detectedIndustry": "string (Bilingual)",
      "buyers": [{ "id": "string", "name": "string", "country": "string", "lastShipment": "string", "productDescription": "string", "estimatedAnnualVolume": "string", "reliabilityScore": number }],
      "marketAnalysis": "string",
      "topCountries": [{ "name": "string", "value": number }]
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
      },
    });

    const result = JSON.parse(response.text || "{}");
    
    // Extract grounding sources
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const sources = groundingChunks
      ?.filter(chunk => chunk.web)
      .map(chunk => ({
        title: chunk.web?.title || "Source",
        uri: chunk.web?.uri || ""
      }))
      .filter(s => s.uri);

    return {
      ...result,
      sources: sources && sources.length > 0 ? sources : undefined
    } as SearchResult;
  } catch (error) {
    console.error("Trade Search Error:", error);
    throw error;
  }
}

export async function generateOutreachEmail(buyer: Buyer, myProduct: string): Promise<string> {
  const prompt = `
    Write a professional B2B outreach email to ${buyer.name} in ${buyer.country}.
    They import: ${buyer.productDescription}.
    My product: ${myProduct}.
    
    The email should be:
    - Professional and concise.
    - Highlight why our product is a good fit for their current import patterns.
    - Include a clear call to action (e.g., request a sample or a meeting).
    - Use a polite, business-appropriate tone.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });

    return response.text || "";
  } catch (error) {
    console.error("Email Generation Error:", error);
    return "Failed to generate email.";
  }
}

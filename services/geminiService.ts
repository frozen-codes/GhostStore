
import { GoogleGenAI } from "@google/genai";

// Initialize the client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const modelId = 'gemini-2.5-flash';

export const generateProductDescription = async (productName: string, category: string, keywords: string): Promise<string> => {
  try {
    const prompt = `Write a short, engaging, and SEO-friendly product description (max 50 words) for a product named "${productName}" in the "${category}" category. Keywords: ${keywords}. Return only the description text.`;
    
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
    });

    return response.text || "Could not generate description.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Description generation failed. Please try again.";
  }
};

// Feature 2: AI Auto-Pricing
export const suggestPrice = async (productName: string, baseCost: number, category: string): Promise<string> => {
  try {
    const prompt = `Act as a pricing expert for a local store. 
    Product: "${productName}"
    Category: "${category}"
    My Cost: ${baseCost}
    
    Suggest a competitive selling price (numeric value) and a brief 1-sentence reason why (e.g. market trends, margin). 
    Format: "PRICE | REASON"`;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
    });
    return response.text || `${baseCost * 1.3} | Standard markup applied.`;
  } catch (error) {
    return `${baseCost * 1.3} | AI pricing unavailable.`;
  }
};

// Feature 4: Inventory from Description (Text Fallback)
export const parseInventoryFromText = async (description: string): Promise<{name: string, count: number}[]> => {
  try {
    const prompt = `I have taken a photo of my shelf. Here is what I see: "${description}". 
    Extract a list of products and their estimated quantities in JSON format:
    [{"name": "Product Name", "count": 10}]
    Return ONLY the JSON.`;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });
    
    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Inventory parsing failed", error);
    return [];
  }
};

// Feature 10: Smart Restock Alerts
export const predictRestock = async (salesData: any[], currentStock: any[]): Promise<string> => {
  try {
    const prompt = `Analyze this sales data: ${JSON.stringify(salesData)} and current stock: ${JSON.stringify(currentStock)}.
    Identify 1 product that needs restocking soon and suggest a quantity. Keep it very short (max 20 words).`;
    
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
    });
    return response.text || "Stock levels look okay for now.";
  } catch (error) {
    return "Restock analysis unavailable.";
  }
};

export const analyzeSalesData = async (salesData: any[]): Promise<string> => {
  try {
    const dataStr = JSON.stringify(salesData);
    const prompt = `Act as a business analyst. Analyze this daily sales data (JSON): ${dataStr}. 
    Provide a brief summary (3 bullet points) on trends and a specific tip for next week. 
    Keep it encouraging.`;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
    });

    return response.text || "Could not analyze data.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Analysis unavailable.";
  }
};

export const chatWithSupport = async (message: string, context: string): Promise<string> => {
  try {
    const systemInstruction = "You are GhostStore's helpful AI assistant. Keep answers short, friendly, and helpful. Context: " + context;
    
    const response = await ai.models.generateContent({
      model: modelId,
      contents: message,
      config: {
        systemInstruction,
      }
    });
    return response.text || "I didn't catch that.";
  } catch (error) {
     console.error("Gemini API Error:", error);
     return "Support is currently offline.";
  }
}

// --- NEW: Image Scanning Features ---

// 1. Seller Mode: Single Item Scan (Deprecated in favor of shelf scan, but kept for fallback)
export const analyzeImageForSeller = async (base64Image: string, mimeType: string = 'image/jpeg'): Promise<any> => {
  try {
    const prompt = `Analyze this product image for a shop inventory system. 
    Identify the main product. 
    Return a JSON object with these fields:
    {
      "name": "Product Name",
      "category": "Suggested Category (Food, Fashion, Electronics, Handmade, Home)",
      "description": "A short 1 sentence description",
      "estimatedPrice": 0.00 (suggested selling price in USD),
      "estimatedStock": 1 (estimate count if visible, else 1)
    }
    Return ONLY JSON.`;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          { inlineData: { data: base64Image, mimeType: mimeType } },
          { text: prompt }
        ]
      },
      config: { responseMimeType: 'application/json' }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Seller image analysis failed:", error);
    return null;
  }
};

// 2. Buyer Mode: Scan to Compare
export const analyzeImageForBuyer = async (base64Image: string, mimeType: string = 'image/jpeg'): Promise<any> => {
  try {
    const prompt = `Analyze this image for a shopper. Identify the product.
    Return a JSON object with:
    {
      "productName": "Name of the product",
      "description": "Short description",
      "marketPrice": 0.00 (estimated average market price),
      "competitors": [
        {"name": "Amazon", "price": 0.00},
        {"name": "Walmart", "price": 0.00}
      ]
    }
    Make the competitor prices realistic based on the market price.
    Return ONLY JSON.`;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          { inlineData: { data: base64Image, mimeType: mimeType } },
          { text: prompt }
        ]
      },
      config: { responseMimeType: 'application/json' }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Buyer image analysis failed:", error);
    return null;
  }
};

// 3. Seller Mode: Multi-Product Shelf Scan
export const analyzeShelfImage = async (base64Image: string, mimeType: string = 'image/jpeg'): Promise<any[]> => {
  try {
    const prompt = `Analyze this image which may contain multiple products (shelf or table).
    Detect EACH distinct product item.
    For each item detected, return a JSON object in a list.
    The JSON object should have:
    - "name": Specific product name
    - "brand": Brand name if visible
    - "category": General category
    - "size": Size/Variant if visible
    - "price": Estimated selling price (number)
    - "description": Short description
    - "stock": Estimated count (default 1)
    - "tags": Array of 3 keywords
    - "boundingBox": [ymin, xmin, ymax, xmax] (coordinates on 0-1000 scale)
    
    If there are multiple of the same item, group them or list them once with higher stock.
    Return ONLY the JSON array.`;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          { inlineData: { data: base64Image, mimeType: mimeType } },
          { text: prompt }
        ]
      },
      config: { responseMimeType: 'application/json' }
    });

    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Shelf analysis failed:", error);
    return [];
  }
};

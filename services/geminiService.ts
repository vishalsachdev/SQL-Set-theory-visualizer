import { GoogleGenAI } from "@google/genai";

// Ideally this comes from process.env.API_KEY as per instructions.
// In a real deployed client-side app, we'd need a proxy or user input.
// Assuming the environment is configured correctly.
const apiKey = process.env.API_KEY || ''; 

let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({ apiKey });
}

export const explainJoinConcept = async (concept: string, contextData: string): Promise<string> => {
  if (!ai) return "AI service is not configured (missing API Key).";

  try {
    const model = 'gemini-2.5-flash';
    const prompt = `
      You are an expert SQL tutor for business school students.
      Explain the concept of "${concept}" in simple, business-oriented terms.
      Use the set notation analogy where Table A is Customers and Table B is Orders.
      
      Here is the current data context involved:
      ${contextData}

      Keep the explanation concise (under 100 words) and focus on the "why" - why would a business analyst use this join?
    `;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });

    return response.text || "Could not generate explanation.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I'm having trouble connecting to the knowledge base right now.";
  }
};

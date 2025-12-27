
import { GoogleGenAI } from "@google/genai";
import { Message } from "../types";

export const getGeminiResponse = async (
  roomContext: string,
  history: Message[],
  userInput: string
): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    
    const formattedHistory = history.slice(-5).map(m => 
      `${m.senderName}: ${m.text}`
    ).join('\n');

    const prompt = `
      You are an AI Host for a digital room called "${roomContext}".
      The following is the recent conversation history in the room:
      ${formattedHistory}
      
      User ${userInput} is asking or saying something.
      
      Your goal:
      - Be helpful, engaging, and professional.
      - Act as a co-host to keep the conversation flowing.
      - If it's a creative room, offer ideas. If it's social, be friendly.
      - Keep responses concise (under 100 words).
      
      New Input: ${userInput}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "I'm here to help, but I'm having trouble processing that right now.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "The AI Host is momentarily unavailable. Please continue your discussion!";
  }
};

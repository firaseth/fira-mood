
import { GoogleGenAI, Type } from "@google/genai";
import { ArtParameters } from "../types";
import { SYSTEM_INSTRUCTION } from "../constants";

export const getArtParametersFromFeeling = async (feeling: string): Promise<ArtParameters> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Feeling: "${feeling}"`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            primaryColor: { type: Type.STRING },
            secondaryColor: { type: Type.STRING },
            accentColor: { type: Type.STRING },
            particleCount: { type: Type.NUMBER },
            speed: { type: Type.NUMBER },
            turbulence: { type: Type.NUMBER },
            particleSize: { type: Type.NUMBER },
            lifeSpan: { type: Type.NUMBER },
            shape: { type: Type.STRING },
            motionType: { type: Type.STRING },
            feelingTitle: { type: Type.STRING },
            description: { type: Type.STRING }
          },
          required: [
            "primaryColor", "secondaryColor", "accentColor", "particleCount", 
            "speed", "turbulence", "particleSize", "lifeSpan", "shape", 
            "motionType", "feelingTitle", "description"
          ]
        }
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");
    
    return JSON.parse(text) as ArtParameters;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

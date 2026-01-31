
import { GoogleGenAI, Type } from "@google/genai";
import { GeminiAttendanceResponse } from "../types";

// Always use process.env.API_KEY directly for initialization.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const processAttendanceCommand = async (command: string): Promise<GeminiAttendanceResponse | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Process this attendance command: "${command}". 
      The command might mention a class and roll numbers or names.
      Extract the Class ID and the list of student IDs (roll numbers). 
      If only names are mentioned, try to map them to IDs if context allows, but primarily look for numbers.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            classId: { type: Type.STRING, description: "The identifier for the class" },
            rollNumbers: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Array of student roll numbers/IDs mentioned" 
            },
          },
          required: ["classId", "rollNumbers"]
        },
      },
    });

    const text = response.text;
    if (text) {
      return JSON.parse(text) as GeminiAttendanceResponse;
    }
    return null;
  } catch (error) {
    console.error("Gemini processing failed:", error);
    return null;
  }
};
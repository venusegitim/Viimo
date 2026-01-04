
import { GoogleGenAI, Type } from "@google/genai";
import { PixelData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generatePixelArt = async (prompt: string): Promise<PixelData> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Create a 10x10 pixel art representation of: "${prompt}". 
    The output must be a grid of colors that visually represents this object at a 10x10 resolution.
    Ensure high contrast and clear shapes for a 10x10 grid.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          pixels: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "A flat array of exactly 100 hex color strings representing the 10x10 grid row by row.",
          },
          objectName: {
            type: Type.STRING,
            description: "The name of the object represented.",
          },
        },
        required: ["pixels", "objectName"],
      },
    },
  });

  try {
    const data = JSON.parse(response.text) as PixelData;
    if (data.pixels.length !== 100) {
      throw new Error("Invalid pixel data length received.");
    }
    return data;
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    throw new Error("Could not generate valid pixel art.");
  }
};

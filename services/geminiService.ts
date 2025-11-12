
import { GoogleGenAI } from "@google/genai";
import type { UserCoordinates, GroundingChunk } from '../types';

export async function findRestaurants(
  location: string,
  query: string,
  coordinates: UserCoordinates | null
): Promise<{ text: string; sources: GroundingChunk[] }> {
    
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
  }
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `Find the best restaurants in ${location}, Hyderabad for ${query}. Provide a summary for each restaurant, including what makes it special. Focus on places with great reviews for ${query}. Format the response clearly with restaurant names as headings.`;
  
  const config: any = {
    tools: [{ googleMaps: {} }],
  };

  if (coordinates) {
    config.toolConfig = {
      retrievalConfig: {
        latLng: {
          latitude: coordinates.latitude,
          longitude: coordinates.longitude,
        },
      },
    };
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: config,
    });

    const text = response.text;
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    
    // Type assertion to ensure sources match GroundingChunk[]
    const typedSources: GroundingChunk[] = sources.filter(s => s.maps?.uri && s.maps?.title) as GroundingChunk[];

    return { text, sources: typedSources };
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to fetch data from the Gemini API.");
  }
}

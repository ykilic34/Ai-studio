import { GoogleGenAI } from "@google/genai";
import { GlobalExtremes, CountryExtremes } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = "gemini-2.5-flash";

/**
 * cleanJson cleans the markdown code blocks from the response string to extract raw JSON.
 */
const cleanJson = (text: string): string => {
  let clean = text.replace(/```json\n?/g, "").replace(/```/g, "");
  return clean.trim();
};

/**
 * Fetches the current hottest and coldest places on Earth using Google Search grounding.
 */
export const getGlobalExtremes = async (): Promise<GlobalExtremes> => {
  try {
    const prompt = `
      Search for the current hottest and coldest inhabited places on Earth right now (today).
      Return the data in a strict JSON format with the following structure:
      {
        "hottest": { "location": "City/Place Name", "country": "Country Name", "tempC": number, "tempF": number, "condition": "Short description (e.g., Sunny)" },
        "coldest": { "location": "City/Place Name", "country": "Country Name", "tempC": number, "tempF": number, "condition": "Short description (e.g., Snowy)" }
      }
      Ensure the temperatures are numeric numbers. Do not include any markdown or extra text, just the JSON.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || "{}";
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks
      ?.map((c) => c.web?.uri)
      .filter((u): u is string => !!u) || [];

    const parsed = JSON.parse(cleanJson(text));

    // Attach sources if available (simple distribution for now)
    if (parsed.hottest) parsed.hottest.sourceUrls = sources;
    if (parsed.coldest) parsed.coldest.sourceUrls = sources;

    return parsed as GlobalExtremes;
  } catch (error) {
    console.error("Error fetching global extremes:", error);
    throw error;
  }
};

/**
 * Fetches the current highest and lowest temperatures for a specific country.
 */
export const getCountryExtremes = async (countryName: string): Promise<CountryExtremes> => {
  try {
    const prompt = `
      Search for the current weather forecast today in ${countryName}. 
      Find the location with the HIGHEST temperature today and the location with the LOWEST temperature today in ${countryName}.
      Return the data in a strict JSON format with the following structure:
      {
        "countryName": "${countryName}",
        "highest": { "location": "City/Place Name", "country": "${countryName}", "tempC": number, "tempF": number, "condition": "Short description" },
        "lowest": { "location": "City/Place Name", "country": "${countryName}", "tempC": number, "tempF": number, "condition": "Short description" }
      }
      Ensure the temperatures are numeric numbers. Do not include any markdown or extra text, just the JSON.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || "{}";
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks
      ?.map((c) => c.web?.uri)
      .filter((u): u is string => !!u) || [];

    const parsed = JSON.parse(cleanJson(text));

    if (parsed.highest) parsed.highest.sourceUrls = sources;
    if (parsed.lowest) parsed.lowest.sourceUrls = sources;

    return parsed as CountryExtremes;
  } catch (error) {
    console.error(`Error fetching extremes for ${countryName}:`, error);
    throw error;
  }
};

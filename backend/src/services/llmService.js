import { GoogleGenAI } from "@google/genai";
import { config, isGeminiConfigured } from "../config/env.js";

export async function generateCreativePrompt(productName, description) {
  if (isGeminiConfigured()) {
    try {
      const ai = new GoogleGenAI({ apiKey: config.geminiApiKey });
      const promptText = `You are a creative visual art director for product photography.
Convert the following product name and description into a detailed, high-quality AI image generation prompt suitable for Flux or Stable Diffusion.
Focus on lifestyle aesthetics, soft ambient studio lighting, elegant composition, texture details, and photorealistic mood.

Product Name: ${productName}
Product Description: ${description}

Output ONLY the final image generation prompt as a single detailed paragraph. Do not include markdown, explanations, or quotes.`;

      const response = await ai.models.generateContent({
        model: config.geminiModel,
        contents: promptText,
      });

      const generated = response?.text?.trim();
      if (generated && generated.length > 10) {
        return generated;
      }
    } catch (err) {
      console.warn("Gemini API call failed, using intelligent prompt enhancer:", err.message);
    }
  }

  return createFallbackPrompt(productName, description);
}

function createFallbackPrompt(name, description) {
  const cleanDesc = description ? description.replace(/[\r\n]+/g, " ").trim() : "";
  return `Award-winning commercial product photography of ${name}, ${cleanDesc}. Styled on a natural marble countertop with soft warm sunbeams, shallow depth of field, 8k resolution, crisp architectural aesthetic, professional studio lighting, highly detailed surface texture.`;
}

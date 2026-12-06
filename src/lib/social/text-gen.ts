import { generateText } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createOpenAI } from "@ai-sdk/openai";

interface TextGenConfig {
  provider: "gemini" | "openai";
  apiKey: string;
  model?: string;
}

export async function generateSocialCaption(
  config: TextGenConfig,
  prompt: string,
  context?: string
): Promise<string> {
  if (!config.apiKey) {
    throw new Error("API key gerekli");
  }

  const fullPrompt = context ? `${prompt}\n\nBu içerikle ilgili: ${context}` : prompt;

  const model =
    config.provider === "openai"
      ? createOpenAI({ apiKey: config.apiKey })(config.model || "gpt-4o-mini")
      : createGoogleGenerativeAI({ apiKey: config.apiKey })(config.model || "gemini-1.5-flash");

  const result = await generateText({ model, prompt: fullPrompt });
  return result.text;
}

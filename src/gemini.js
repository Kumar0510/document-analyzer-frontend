import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

if (!apiKey) {
  console.error("❌ Missing Gemini API key! Add it to .env");
}

const genAI = new GoogleGenerativeAI(apiKey);

// Load Gemini model
export const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

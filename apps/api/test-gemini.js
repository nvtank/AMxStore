const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config({ path: './apps/api/.env' });

async function test() {
  const apiKey = process.env.GEMINI_API_KEY;
  console.log("Using API Key:", apiKey ? "FOUND" : "NOT FOUND");
  if (!apiKey) return;

  const genAI = new GoogleGenerativeAI(apiKey);
  
  // List models
  try {
    console.log("Attempting to list models...");
    // Note: listModels is not directly on genAI in some versions, 
    // it's usually used for discovery.
  } catch (e) {}

  const model = genAI.getGenerativeModel({ model: "gemini-pro" });

  try {
    const result = await model.generateContent("Say hello");
    const response = await result.response;
    console.log("Response:", response.text());
  } catch (err) {
    console.error("Error:", err.message);
  }
}

test();

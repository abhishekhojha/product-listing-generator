import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { productName, features, keywords, tone } = await req.json();
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: {
      responseMimeType: "application/json",
    },
  });

  const prompt = `
    Your task is to generate a complete product listing in a valid JSON format. Based on the following details:
    - Product Name: "${productName}"
    - Key Features: "${features}"
    - Target Keywords: "${keywords}"
    - Tone: "${tone}"

    Generate a JSON object with the following schema:
    {
      "title": "A catchy, SEO-friendly product title (string, max 60 characters).",
      "description": "A persuasive and detailed product description (string, 100-150 words).",
      "metaTitle": "A concise title for search engine results pages (string, 50-60 characters).",
      "metaDescription": "A compelling summary for search engine snippets (string, 150-160 characters).",
      "tags": "An array of 5-7 relevant keywords or tags for the product (array of strings)."
    }
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const jsonText = response.text();

    const listingData = JSON.parse(jsonText);

    return NextResponse.json(listingData);
  } catch (error) {
    console.error("AI or JSON Parsing Error:", error);
    return NextResponse.json(
      { error: "Failed to generate structured product listing." },
      { status: 500 }
    );
  }
}
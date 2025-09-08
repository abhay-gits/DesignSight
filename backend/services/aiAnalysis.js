
import fs from 'fs';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

export async function analyzeImage(imagePath, imageWidth, imageHeight) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY not found in environment variables');
    }

    const imageBuffer = fs.readFileSync(imagePath);
    const base64Image = imageBuffer.toString('base64');
    const mimeType = imagePath.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
    
     const prompt = `
    Analyze this UI design image (${imageWidth}x${imageHeight} pixels) and identify specific issues.

    CRITICAL: Return coordinates that are:
    - x and y: top-left corner position within the image bounds  
    - width and height: actual size of the problem area
    - ALL coordinates must be within image bounds (0 to ${imageWidth} for x+width, 0 to ${imageHeight} for y+height)

    Return a JSON array with this EXACT format:
    [
      {
        "coords": { "x": number, "y": number, "width": number, "height": number },
        "roleTags": ["designer", "developer", "reviewer", "product_manager"],
        "severity": "high" | "medium" | "low", 
        "text": "Detailed description with actionable recommendation"
      }
    ]

    Focus on accessibility, visual hierarchy, content clarity, and UI patterns.
    Ensure ALL coordinates are accurate and within the ${imageWidth}x${imageHeight} image bounds.
    `;

    const result = await model.generateContent([
      {
        inlineData: {
          data: base64Image,
          mimeType: mimeType
        }
      },
      prompt
    ]);

    const response = await result.response;
    const text = response.text();
    
const cleanedText = text
  .replace(/```json/gi, '')
  .replace(/```/g, '')
  .trim();

  console.log('Cleaned JSON Response:', cleanedText);

  return JSON.parse(cleanedText);
    
  } catch (error) {
    console.error('Error analyzing image:', error);
    throw error;
  }
}

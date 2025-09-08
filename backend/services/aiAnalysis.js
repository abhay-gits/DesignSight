
import fs from 'fs';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

export async function analyzeImage(imagePath, width, height) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY not found in environment variables');
    }

    const imageBuffer = fs.readFileSync(imagePath);
    const base64Image = imageBuffer.toString('base64');
    const mimeType = imagePath.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
    
     const prompt = `
Act as an expert UI/UX reviewer. Your task is to analyze the provided user interface image and identify areas for improvement.

For the given image, provide a detailed analysis by generating a JSON array containing at least four distinct feedback items. Each item in the array must be a JSON object that strictly adheres to the following structure:

{ 
  "imageSize": { "width": Number, "height": Number },
  "text": "A detailed, actionable suggestion for improving the UI element. Explain the problem and why the change is necessary.",
  "coords": { "x": Number, "y": Number, "width": Number, "height": Number },
  "severity": "high" | "medium" | "low",
  "roleTags": ["designer", "developer", "reviewer", "product manager"],
  "oriSize": { "width": ${width}, "height": ${height} }
}

**CRITICAL:**
- Dont change the resolution of the image.
- Dont change the size of the image.
- Provide coordinates in the same resolution as the image provided.
- Image size is the size of the image provided.
- write oriSize width and height as given in the format, dont change it.

**Field Instructions:**

1.  **text**: Your feedback must be constructive and actionable. Clearly identify the UI element, describe the issue, explain its negative impact on usability or user experience, and suggest a specific improvement.
2.  **coords**: Provide the precise bounding box coordinates (x, y, width, height) that locate the UI element you are critiquing within the image.
3.  **severity**: Assign a severity level based on the issue's impact. Use high for critical issues that block users, medium for problems that cause significant friction, and low for minor or cosmetic improvements.
4.  **roleTags**: Populate this array with roles ("designer", "developer", "reviewer", "product manager") who would find this feedback most relevant.

Your final output should only be the raw JSON array, without any additional text, explanations, or markdown formatting.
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
    console.log("Response:", text);
    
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

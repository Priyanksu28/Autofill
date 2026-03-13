import dotenv from "dotenv";
dotenv.config();
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export const parseWithGemini = async (text) => {
  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash" // Use 1.5-flash or 2.0-flash
    });

    const prompt = `
      You are a document parser. Analyze the OCR text provided at the end.
      Return ONLY valid JSON. No markdown formatting. No code blocks.

      --- CLASSIFICATION RULES ---
      1. IF the text contains "Board of Secondary Education Assam", "High School Leaving Certificate", or "Grand Total":
         This is an HSLC Assam Marksheet.
         Use this JSON structure:
         {
           "type": "HSLC",
           "name": "",
           "fatherName": "",
           "motherName": "",
           "roll": "",
           "subjects": [
             { "subject": "", "fullMarks": "", "passMarks": "", "obtained": "" }
           ],
           "grandTotal": ""
         }

      2. ELSE IF the text contains "CENTRAL BOARD OF SECONDARY EDUCATION", "SECONDARY SCHOOL EXAMINATION", or "POSITIONAL GRADE":
         This is a CBSE Class X Marksheet.
         Use this JSON structure:
         {
           "type": "CBSE",
           "name": "",
           "roll": "",
           "motherName": "",
           "fatherName": "",
           "dob": "",
           "subjects": [
             { "code": "", "subject": "", "theory": "", "internal": "", "total": "", "grade": "" }
           ],
           "result": ""
         }

      3. ELSE (If no specific match is found):
         Try to extract generic fields:
         {
           "type": "UNKNOWN",
           "name": "",
           "roll": "",
           "subjects": [],
           "result": ""
         }

      --- OCR TEXT TO PARSE ---
      ${text}
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let outputText = response.text();

    // CLEANING: Remove markdown code blocks if present
    outputText = outputText.replace(/```json|```/g, "").trim();

    const rawData = JSON.parse(outputText);

    // NORMALIZATION: Force all keys in the subjects array to lowercase 
    // This solves the problem where Gemini returns "Subject" but React looks for "subject"
    if (rawData.subjects && Array.isArray(rawData.subjects)) {
      rawData.subjects = rawData.subjects.map(item => {
        const normalized = {};
        for (let key in item) {
          normalized[key.toLowerCase()] = item[key];
        }
        return normalized;
      });
    }

    console.log("Gemini Extracted Type:", rawData.type);
    return rawData;

  } catch (err) {
    console.error("Gemini parsing error:", err);
    return { name: "", roll: "", subjects: [], result: "Error parsing" };
  }
};
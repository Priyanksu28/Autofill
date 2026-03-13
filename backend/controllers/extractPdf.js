import scribe from "scribe.js-ocr";
import { parseResultPDF } from "../utils/fileProcessor.js";
import { parseHSLCMarksheet } from "../utils/HSLCfileProcessor.js";
import { parseWithGemini } from "../utils/geminiParser.js";
import { cleanOCRText } from "../utils/cleanOCRText.js";
import { parseCBSEMarksheet } from "../utils/XCBSEmarksheetprocessor.js";
import { isDataIncomplete } from "../utils/validator/XCBSEvalidator.js";
import { isHSLCDataIncomplete } from "../utils/validator/HSLCfilevalidator.js";

export const extractPDF = async (req, res) => {

  try {

    const filePath = req.file.path;

    const result = await scribe.extractText({
      pdfFiles: [filePath],
    });

    let extractedText =
      typeof result === "string"
        ? result
        : result?.pages?.map((p) => p.text).join("\n");

    console.log("OCR TEXT ↓↓↓");
    console.log(extractedText);

    extractedText = cleanOCRText(extractedText);

    let structuredData;

    // -------------------------
    // HSLC DETECTION
    // -------------------------

    const isHSLC =
      /FIRST LANGUAGE/i.test(extractedText) &&
      /SECOND LANGUAGE/i.test(extractedText);

    // -------------------------
    // UNIVERSITY RESULT DETECTION
    // -------------------------

    const isUniversity =
      /SGPA/i.test(extractedText) ||
      /Programme/i.test(extractedText) ||
      /Semester/i.test(extractedText);

    // -------------------------
    // X CBSE RESULT DETECTION
    // -------------------------

    const isCBSE =
      /CENTRAL BOARD OF SECONDARY EDUCATION/i.test(extractedText) ||
      /MARKS STATEMENT/i.test(extractedText) ||
      /SECONDARY SCHOOL EXAMINATION/i.test(extractedText);

    if (isHSLC) {

      console.log("HSLC marksheet detected");

      structuredData = parseHSLCMarksheet(extractedText);

      // HSLC FALLBACK
      if (isHSLCDataIncomplete(structuredData)) {
        console.warn("⚠️ HSLC Regex incomplete. Falling back to Gemini...");
        structuredData = await parseWithGemini(extractedText);
      }

    } 
    else if (isUniversity) {

      console.log("University result detected");

      structuredData = parseResultPDF(extractedText);

    } 

    else if (isCBSE) {
      console.log("X CBSE result detected");
      
      structuredData = parseCBSEMarksheet(extractedText);

      // Use the all-fields validator
  if (isDataIncomplete(structuredData)) {
    console.warn("⚠️ Data incomplete (some fields missing). Sending to Gemini...");
    structuredData = await parseWithGemini(extractedText);
  } else {
    console.log("✅ Regex successfully captured all fields.");
  }
    }
    else {

      console.log("⚠️ Document not detected → Using Gemini");

      structuredData = await parseWithGemini(extractedText);

    }

    res.json({
      success: true,
      data: structuredData,
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      success: false,
      message: "Extraction failed",
    });

  }
};
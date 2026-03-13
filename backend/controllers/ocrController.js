import scribe from "scribe.js-ocr";
// import { parseOCRText } from "../utils/parseOCRText";
// import { cleanOCRText } from "../utils/cleanOCRText.js";

export const extractTextFromPDF = async (req, res) => {
  try {
    const filePath = req.file.path;

    const result = await scribe.extractText({
      pdfFiles: [filePath],
    });

    let extractedText =
      typeof result === "string"
        ? result
        : result?.pages?.map((p) => p.text).join("\n");

    // extractedText = cleanOCRText(extractedText);
    // extractedText = parseOCRText(extractedText);

    res.json({
      success: true,
      extractedText,
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Extraction failed",
    });
  }
};
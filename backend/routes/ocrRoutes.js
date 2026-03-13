import express from "express";
// import upload from "../middleware/uploadMiddleware.js";
// import { extractTextFromPDF } from "../controllers/ocrController.js";
import upload from "../middleware/fileUpload.js";
import { extractTextFromPDF } from "../controllers/ocrController.js";

const router = express.Router();

router.post("/extract", upload.single("pdf"), extractTextFromPDF);

export default router;
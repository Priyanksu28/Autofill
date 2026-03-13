import express from "express";
import { extractPDF } from "../controllers/extractPdf.js";
import upload from "../middleware/fileUpload.js";

const router = express.Router();

router.post("/autofill", upload.single("pdf"), extractPDF);

export default router;
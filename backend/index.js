import express from "express";
// import dotenv from "dotenv";
import ocrRoutes from "./routes/ocrRoutes.js";
import autoFillRoutes from "./routes/autoFillRoutes.js";
import cors from "cors";

// dotenv.config();
const app = express();
const PORT = 5000;
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/ocr", ocrRoutes);
app.use("/api/ocr", autoFillRoutes);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
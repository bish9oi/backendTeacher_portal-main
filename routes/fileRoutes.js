
import express from "express";
import multer from "multer";
import fs from "fs"; // File delete karne ke liye zaroori hai
import File from "../models/File.js";

const router = express.Router();

// Multer setup
const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (_, file, cb) => cb(null, Date.now() + "-" + file.originalname.replace(/\s+/g, "_"))
});
const upload = multer({ storage });

// CRUD Operations
// 1. CREATE: File Upload (files every user upload kr skta hai)
router.post("/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const file = await File.create({
      fileName: req.file.originalname,
      filePath: req.file.path,
      fileType: req.file.mimetype
    });

    res.status(201).json({ message: "Created successfully", file });
  } catch (error) {
    res.status(500).json({ error: "Upload failed" });
  }
});

// 2. READ: Get all files
router.get("/", async (_, res) => {
  try {
    const files = await File.find();
    res.json(files);
  } catch (error) {
    res.status(500).json({ error: "Fetch failed" });
  }
});

// 3. UPDATE: File ka naam badalne ke liye (Database update)
router.put("/:id", async (req, res) => {
  try {
    const { fileName } = req.body;
    const updatedFile = await File.findByIdAndUpdate(
      req.params.id,
      { fileName },
      { new: true }
    );
    if (!updatedFile) return res.status(404).json({ error: "File not found" });
    res.json({ message: "Updated successfully", updatedFile });
  } catch (error) {
    res.status(500).json({ error: "Update failed" });
  }
});

// 4. DELETE: File ko server aur database dono se hatane ke liye
router.delete("/:id", async (req, res) => {
  try {
    const file = await File.findById(req.params.id);
    if (!file) return res.status(404).json({ error: "File not found" });

    // Server folder se file delete karna
    if (fs.existsSync(file.filePath)) {
      fs.unlinkSync(file.filePath);
    }

    // Database se record delete karna
    await File.findByIdAndDelete(req.params.id);
    
    res.json({ message: "File deleted successfully from server and DB" });
  } catch (error) {
    res.status(500).json({ error: "Delete failed" });
  }
});

export default router;
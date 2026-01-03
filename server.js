import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import connectDB from "./config/db.js";
import fs from "fs";

// Routes Imports
// import assignmentRoutes from "./routes/assignmentRoutes.js";
import fileRoutes from "./routes/fileRoutes.js";

dotenv.config();

connectDB();
const app = express();

// Ensure 'uploads' directory exists
if (!fs.existsSync("uploads/")) {
  fs.mkdirSync("uploads/");
}

// Middlewares
app.use(express.json());
app.use(cors());

// Helmet configuration: Taki images/files load hone mein problem na ho
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// Rate Limiter  max: 15 min. me ek user 100 request kr skta hai
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
});
app.use("/api/", limiter);

// Serve Static Files (Files access karne ke liye)
app.use("/uploads", express.static("uploads"));

// API Routes
// app.use("/api/assignments", assignmentRoutes);
app.use("/api/files", fileRoutes);

// Health Check Route
app.get("/", (req, res) => {
  res.json({ message: "Teacher Dashboard API is running" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
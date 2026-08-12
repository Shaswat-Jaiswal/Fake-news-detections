import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import newsRoutes from "./routes/newsRoutes.js";

dotenv.config();

console.log("JWT_SECRET:", process.env.JWT_SECRET ? "Set" : "⚠️ Not set");
console.log("MONGO_URI:", process.env.MONGO_URI);
console.log("✅ GUARDIAN_API_KEY:", process.env.GUARDIAN_API_KEY ? "Set" : "⚠️ Not set");
console.log("✅ NEWS_API_KEY:", process.env.NEWS_API_KEY ? "Set" : "⚠️ Not set");

if (!process.env.JWT_SECRET) {
  console.warn("⚠️ JWT_SECRET not set, using fallback value");
  process.env.JWT_SECRET = "dev-secret"; // fallback for local/dev environments
}


connectDB();

const app = express();

const FRONTEND_URL = process.env.FRONTEND_URL;

const defaultOrigins = [
  "http://localhost:3000",
  "http://localhost:5174",
  "http://localhost:5173",
  "https://fake-news-liart.vercel.app"
];

const allowedOrigins = FRONTEND_URL ? [FRONTEND_URL, ...defaultOrigins] : defaultOrigins;

app.use(cors({
  origin: allowedOrigins,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"], // Explicitly allow methods
  allowedHeaders: ["Content-Type", "Authorization"], // Explicitly allow headers
  credentials: true,
}));


app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).send("Server is live and running! 🚀");
});

// routes
app.use("/api/auth", authRoutes);
app.use("/api/news", newsRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

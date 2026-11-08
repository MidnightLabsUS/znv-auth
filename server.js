import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./auth.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3100;

app.use(cors({
  origin: [
    "https://mediumvioletred-cormorant-558736.hostingersite.com",
    "https://admin.zenvysupport.com"
  ],
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true
}));

app.all("/api/auth/*splat", toNodeHandler(auth));

app.use(express.json());

// Root route
app.get("/", (_, res) => res.send("Zenvy Identity Service — Operational"));

// Dedicated health check endpoint for uptime monitoring
app.get("/health", (_, res) => {
  res.status(200).json({
    status: "ok",
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, "0.0.0.0", () => console.log(`Auth running on :${PORT}`));

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const mongoose = require("mongoose");
const rateLimit = require("express-rate-limit");

const analyzeRoutes = require("./routes/analyze");
const historyRoutes = require("./routes/history");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(morgan("dev"));
app.use(cors({ origin: process.env.CORS_ORIGIN || "*", credentials: true }));
app.use(express.json({ limit: "2mb" }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use("/api/", limiter);

app.use("/api/analyze", analyzeRoutes);
app.use("/api/history", historyRoutes);
app.get("/api/health", (_req, res) => res.json({ status: "ok", engine: "self-hosted", timestamp: new Date().toISOString() }));

app.use((_req, res) => res.status(404).json({ error: "Route not found" }));
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ error: err.message || "Internal server error" });
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB connected");
    app.listen(PORT, () => console.log(`🚀 CodeScope backend on :${PORT} — self-contained, no external APIs`));
  })
  .catch((err) => { console.error("❌ MongoDB:", err.message); process.exit(1); });

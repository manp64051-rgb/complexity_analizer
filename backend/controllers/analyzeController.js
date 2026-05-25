const { detectLanguage } = require("../services/languageDetector");
const { analyzeComplexity } = require("../services/complexityAnalyzer");
const Analysis = require("../models/Analysis");

exports.analyzeCode = async (req, res) => {
  try {
    const { code } = req.body;

    if (!code || typeof code !== "string" || !code.trim()) {
      return res.status(400).json({ error: "Please provide non-empty code." });
    }
    if (code.length > 30_000) {
      return res.status(400).json({ error: "Code must be under 30,000 characters." });
    }

    // ── 1. Detect language ──────────────────────────────────────────────────
    const langResult = detectLanguage(code);

    // ── 2. Analyze complexity ───────────────────────────────────────────────
    const complexity = analyzeComplexity(code);

    // ── 3. Persist to MongoDB ───────────────────────────────────────────────
    const doc = await Analysis.create({
      code,
      language: langResult.language,
      languageConfidence: langResult.confidence,
      timeComplexity: complexity.timeComplexity,
      spaceComplexity: complexity.spaceComplexity,
      overallAnalysis: complexity.overallAnalysis,
      suggestions: complexity.suggestions,
      linesOfCode: complexity.linesOfCode,
      detectedPattern: complexity.detectedPattern,
      loopDepth: complexity.loopDepth,
      isRecursive: complexity.isRecursive,
    });

    return res.status(200).json({ success: true, data: doc });
  } catch (err) {
    console.error("analyzeCode error:", err);
    return res.status(500).json({ error: err.message || "Analysis failed." });
  }
};

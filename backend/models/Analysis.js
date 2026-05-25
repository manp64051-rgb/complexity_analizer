const mongoose = require("mongoose");

const complexitySchema = new mongoose.Schema(
  {
    code: { type: String, required: true },
    language: { type: String, required: true },
    languageConfidence: { type: Number, default: 0 },
    timeComplexity: {
      notation: { type: String, required: true },
      label: String,
      explanation: String,
    },
    spaceComplexity: {
      notation: { type: String, required: true },
      label: String,
      explanation: String,
    },
    overallAnalysis: String,
    suggestions: [String],
    linesOfCode: Number,
    detectedPattern: String,
    loopDepth: Number,
    isRecursive: Boolean,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Analysis", complexitySchema);

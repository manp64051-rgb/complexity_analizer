const Analysis = require("../models/Analysis");

exports.getHistory = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 10);
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      Analysis.find(
        {},
        { code: 1, language: 1, timeComplexity: 1, spaceComplexity: 1, createdAt: 1, linesOfCode: 1, detectedPattern: 1 }
      )
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Analysis.countDocuments(),
    ]);

    return res.json({ success: true, data: items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (err) {
    console.error("getHistory:", err);
    return res.status(500).json({ error: "Failed to load history." });
  }
};

exports.getById = async (req, res) => {
  try {
    const item = await Analysis.findById(req.params.id).lean();
    if (!item) return res.status(404).json({ error: "Not found." });
    return res.json({ success: true, data: item });
  } catch (err) {
    return res.status(500).json({ error: "Fetch failed." });
  }
};

exports.deleteById = async (req, res) => {
  try {
    const item = await Analysis.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ error: "Not found." });
    return res.json({ success: true, message: "Deleted." });
  } catch (err) {
    return res.status(500).json({ error: "Delete failed." });
  }
};

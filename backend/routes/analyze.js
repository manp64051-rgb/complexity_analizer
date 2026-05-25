const router = require("express").Router();
const { analyzeCode } = require("../controllers/analyzeController");
router.post("/", analyzeCode);
module.exports = router;

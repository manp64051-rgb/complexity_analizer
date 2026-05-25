const router = require("express").Router();
const { getHistory, getById, deleteById } = require("../controllers/historyController");
router.get("/", getHistory);
router.get("/:id", getById);
router.delete("/:id", deleteById);
module.exports = router;

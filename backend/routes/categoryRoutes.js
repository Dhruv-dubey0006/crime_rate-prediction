const express = require("express");
const { listCategories, createCategory, deleteCategory } = require("../controllers/categoryController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.get("/", listCategories);
router.post("/", protect, createCategory);
router.delete("/:id", protect, deleteCategory);

module.exports = router;

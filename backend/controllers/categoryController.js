const Category = require("../models/Category");
const CrimeRecord = require("../models/CrimeRecord");

// GET /api/categories - list all categories
const listCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 }).lean();
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: "Failed to load categories", error: err.message });
  }
};

// POST /api/categories (auth)
const createCategory = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Category name is required" });
    }

    const category = await Category.create({ name: name.trim() });
    res.status(201).json(category);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "This category already exists" });
    }
    res.status(500).json({ message: "Failed to create category", error: err.message });
  }
};

// DELETE /api/categories/:id (auth)
const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: "Category not found" });

    const inUse = await CrimeRecord.exists({ category: category.name });
    if (inUse) {
      return res
        .status(409)
        .json({ message: "This category has crime records attached. Delete those records first." });
    }

    await category.deleteOne();
    res.json({ message: "Category deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete category", error: err.message });
  }
};

module.exports = { listCategories, createCategory, deleteCategory };

const CrimeRecord = require("../models/CrimeRecord");
const City = require("../models/City");
const Category = require("../models/Category");

// POST /api/records (auth)
const createRecord = async (req, res) => {
  try {
    const { city, year, category, cases } = req.body;
    if (!city || !year || !category || cases === undefined) {
      return res.status(400).json({ message: "city, year, category and cases are required" });
    }

    const cityExists = await City.exists({ _id: city });
    if (!cityExists) return res.status(404).json({ message: "City not found" });

    const categoryExists = await Category.exists({ name: category });
    if (!categoryExists) {
      return res.status(400).json({ message: "Unknown category. Add it under Manage Categories first." });
    }

    const record = await CrimeRecord.create({
      city,
      year,
      category,
      cases,
      addedBy: req.user._id,
    });

    res.status(201).json(record);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "A record for this city, year and category already exists" });
    }
    res.status(500).json({ message: "Failed to create record", error: err.message });
  }
};

// PUT /api/records/:id (auth)
const updateRecord = async (req, res) => {
  try {
    const { cases } = req.body;
    if (cases === undefined || cases < 0) {
      return res.status(400).json({ message: "A valid non-negative cases value is required" });
    }

    const record = await CrimeRecord.findByIdAndUpdate(req.params.id, { cases }, { new: true });
    if (!record) return res.status(404).json({ message: "Record not found" });

    res.json(record);
  } catch (err) {
    res.status(500).json({ message: "Failed to update record", error: err.message });
  }
};

// DELETE /api/records/:id (auth)
const deleteRecord = async (req, res) => {
  try {
    const record = await CrimeRecord.findByIdAndDelete(req.params.id);
    if (!record) return res.status(404).json({ message: "Record not found" });

    res.json({ message: "Record deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete record", error: err.message });
  }
};

module.exports = { createRecord, updateRecord, deleteRecord };

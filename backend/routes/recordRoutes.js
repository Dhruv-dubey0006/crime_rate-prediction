const express = require("express");
const { createRecord, updateRecord, deleteRecord } = require("../controllers/recordController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.post("/", protect, createRecord);
router.put("/:id", protect, updateRecord);
router.delete("/:id", protect, deleteRecord);

module.exports = router;

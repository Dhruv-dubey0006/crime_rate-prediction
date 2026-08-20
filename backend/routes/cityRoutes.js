const express = require("express");
const { listCities, getCity, createCity, deleteCity } = require("../controllers/cityController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.get("/", listCities);
router.get("/:id", getCity);
router.post("/", protect, createCity);
router.delete("/:id", protect, deleteCity);

module.exports = router;

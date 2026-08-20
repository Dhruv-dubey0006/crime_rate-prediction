const City = require("../models/City");
const CrimeRecord = require("../models/CrimeRecord");
const { forecastNextYear } = require("../utils/predict");

// GET /api/cities - list all cities with a quick trend summary
const listCities = async (req, res) => {
  try {
    const cities = await City.find().sort({ name: 1 }).lean();

    const summaries = await Promise.all(
      cities.map(async (city) => {
        const yearlyTotals = await CrimeRecord.aggregate([
          { $match: { city: city._id } },
          { $group: { _id: "$year", cases: { $sum: "$cases" } } },
          { $project: { _id: 0, year: "$_id", cases: 1 } },
        ]);

        const forecast = forecastNextYear(yearlyTotals);
        const latestYear = yearlyTotals.length ? Math.max(...yearlyTotals.map((t) => t.year)) : null;
        const latestTotal = latestYear ? yearlyTotals.find((t) => t.year === latestYear).cases : 0;

        return { ...city, latestYear, latestTotal, forecast };
      })
    );

    res.json(summaries);
  } catch (err) {
    res.status(500).json({ message: "Failed to load cities", error: err.message });
  }
};

// GET /api/cities/:id - city detail with full records, yearly totals, category breakdown, prediction
const getCity = async (req, res) => {
  try {
    const city = await City.findById(req.params.id).lean();
    if (!city) return res.status(404).json({ message: "City not found" });

    const records = await CrimeRecord.find({ city: city._id }).sort({ year: 1, category: 1 }).lean();

    const yearlyTotalsMap = {};
    const categoryByYear = {};
    records.forEach((r) => {
      yearlyTotalsMap[r.year] = (yearlyTotalsMap[r.year] || 0) + r.cases;
      categoryByYear[r.year] = categoryByYear[r.year] || {};
      categoryByYear[r.year][r.category] = r.cases;
    });

    const yearlyTotals = Object.entries(yearlyTotalsMap)
      .map(([year, cases]) => ({ year: Number(year), cases }))
      .sort((a, b) => a.year - b.year);

    const forecast = forecastNextYear(yearlyTotals);

    // Categories shown in the history table reflect whatever this city's records actually
    // used, so past data still displays even if a category is later renamed or removed.
    const recordCategories = [...new Set(records.map((r) => r.category))].sort();

    res.json({ city, records, yearlyTotals, categoryByYear, forecast, categories: recordCategories });
  } catch (err) {
    res.status(500).json({ message: "Failed to load city", error: err.message });
  }
};

// POST /api/cities (auth)
const createCity = async (req, res) => {
  try {
    const { name, state, population } = req.body;
    if (!name || !state) {
      return res.status(400).json({ message: "City name and state are required" });
    }

    const city = await City.create({ name, state, population });
    res.status(201).json(city);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "This city already exists for that state" });
    }
    res.status(500).json({ message: "Failed to create city", error: err.message });
  }
};

// DELETE /api/cities/:id (auth)
const deleteCity = async (req, res) => {
  try {
    const city = await City.findById(req.params.id);
    if (!city) return res.status(404).json({ message: "City not found" });

    await CrimeRecord.deleteMany({ city: city._id });
    await city.deleteOne();

    res.json({ message: "City and its records deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete city", error: err.message });
  }
};

module.exports = { listCities, getCity, createCity, deleteCity };

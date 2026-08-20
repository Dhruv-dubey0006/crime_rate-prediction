/**
 * Loads a sample dataset (14 Indian cities x 5 years x 6 crime categories)
 * plus a demo admin account. Run with `npm run seed`.
 *
 * Numbers are synthetically generated (population-scaled base rate x city
 * growth trend x category trend x small deterministic noise) so different
 * cities show different trend directions for the prediction feature to
 * demonstrate. They are NOT real crime statistics.
 */
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");
const City = require("../models/City");
const CrimeRecord = require("../models/CrimeRecord");
const Category = require("../models/Category");

const YEARS = [2019, 2020, 2021, 2022, 2023];

const CATEGORY_BASE = {
  Theft: 1200,
  Assault: 500,
  Burglary: 350,
  Robbery: 220,
  Homicide: 40,
  Cybercrime: 150,
};

// Cybercrime trends upward almost everywhere; reflected as an extra growth term.
const CATEGORY_TREND_BONUS = {
  Theft: 0,
  Assault: 0,
  Burglary: 0,
  Robbery: 0,
  Homicide: 0,
  Cybercrime: 0.14,
};

const CITIES = [
  { name: "Mumbai", state: "Maharashtra", population: 12442373, growth: 0.06 },
  { name: "Delhi", state: "Delhi", population: 11007835, growth: 0.09 },
  { name: "Bengaluru", state: "Karnataka", population: 8443675, growth: 0.12 },
  { name: "Chennai", state: "Tamil Nadu", population: 7088000, growth: 0.02 },
  { name: "Kolkata", state: "West Bengal", population: 4496694, growth: -0.03 },
  { name: "Hyderabad", state: "Telangana", population: 6809970, growth: 0.05 },
  { name: "Pune", state: "Maharashtra", population: 3124458, growth: 0.08 },
  { name: "Ahmedabad", state: "Gujarat", population: 5570585, growth: -0.02 },
  { name: "Jaipur", state: "Rajasthan", population: 3073350, growth: 0.04 },
  { name: "Lucknow", state: "Uttar Pradesh", population: 2817105, growth: 0.03 },
  { name: "Surat", state: "Gujarat", population: 4467797, growth: -0.05 },
  { name: "Bhopal", state: "Madhya Pradesh", population: 1798218, growth: 0.01 },
  { name: "Patna", state: "Bihar", population: 1684222, growth: 0.07 },
  { name: "Chandigarh", state: "Chandigarh", population: 1055450, growth: -0.06 },
];

// Deterministic seeded PRNG so re-running the seed produces the same numbers.
function hashSeed(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822519);
    h = Math.imul(h ^ (h >>> 13), 3266489917);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

function generateCases(city, category, year) {
  const rand = hashSeed(`${city.name}-${category}-${year}`)();
  const populationScale = city.population / 5_000_000;
  const yearsSinceStart = year - YEARS[0];
  const totalGrowth = city.growth + (CATEGORY_TREND_BONUS[category] || 0);
  const trendFactor = Math.pow(1 + totalGrowth, yearsSinceStart);
  const noise = 0.92 + rand * 0.16; // +/-8%

  const cases = CATEGORY_BASE[category] * populationScale * trendFactor * noise;
  return Math.max(0, Math.round(cases));
}

async function seed() {
  await connectDB();

  console.log("Clearing existing cities, records, categories and demo admin...");
  await CrimeRecord.deleteMany({});
  await City.deleteMany({});
  await Category.deleteMany({});
  await User.deleteOne({ email: "admin@example.com" });

  console.log("Creating demo admin account (admin@example.com / admin123)...");
  await User.create({ name: "Admin", email: "admin@example.com", password: "admin123" });

  console.log(`Creating ${Object.keys(CATEGORY_BASE).length} categories...`);
  await Category.insertMany(Object.keys(CATEGORY_BASE).map((name) => ({ name })));

  console.log(`Creating ${CITIES.length} cities...`);
  const createdCities = await City.insertMany(
    CITIES.map(({ name, state, population }) => ({ name, state, population }))
  );

  console.log("Generating crime records...");
  const records = [];
  createdCities.forEach((cityDoc, i) => {
    const cityMeta = CITIES[i];
    YEARS.forEach((year) => {
      Object.keys(CATEGORY_BASE).forEach((category) => {
        records.push({
          city: cityDoc._id,
          year,
          category,
          cases: generateCases(cityMeta, category, year),
        });
      });
    });
  });

  await CrimeRecord.insertMany(records);

  console.log(`Seed complete: ${createdCities.length} cities, ${records.length} records.`);
  await mongoose.connection.close();
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});

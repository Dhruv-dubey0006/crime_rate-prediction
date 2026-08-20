const mongoose = require("mongoose");

// Category values are no longer a fixed enum here — they're managed through
// the Category collection (see models/Category.js) and validated against it
// in controllers/recordController.js.
const crimeRecordSchema = new mongoose.Schema(
  {
    city: { type: mongoose.Schema.Types.ObjectId, ref: "City", required: true },
    year: { type: Number, required: true, min: 2000, max: 2100 },
    category: { type: String, required: true, trim: true },
    cases: { type: Number, required: true, min: 0 },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

crimeRecordSchema.index({ city: 1, year: 1, category: 1 }, { unique: true });

module.exports = mongoose.model("CrimeRecord", crimeRecordSchema);

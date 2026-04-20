// schema for map and for place informaiton
const mongoose = require("mongoose");

const PlaceSchema = new mongoose.Schema({
  name: { type: String, required: true },

  // searchable text
  location: { type: String, required: true },

  // map coordinates
  geo: {
    type: {
      type: String,
      enum: ['Point'],
      required: true
    },
    coordinates: {
      type: [Number], // [lng, lat]
      required: true
    }
  },
// place schema
  category: String,
  image: String,
  rating: Number,
  description: String,
  ext_description: String,
  duration: String,
  distance: String,
  difficulty: String,
  ageGroup: String,
});

PlaceSchema.index({ geo: '2dsphere' });

module.exports = mongoose.model("Place", PlaceSchema);

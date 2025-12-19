const mongoose = require("mongoose");

const PlaceSchema = new mongoose.Schema({
    name: { type: String, required: true },
    location: { type: String, required: true},
    category: {type: String},
    image: String,
    time: {type: String},
    distance: {type: String},
    review: Number,
    description: String,
    duration: String,
    difficulty: String,
    ageGroup: String
    });

module.exports = mongoose.model("Place", PlaceSchema);
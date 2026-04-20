// schema for review
const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
  placeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Place', required: true },
  name: { type: String, required: true },
  rating: { type: Number, required: true },
  comment: { type: String, required: true }
}, { timestamps: true }); // enables createdAt and updatedAt

module.exports = mongoose.model('Review', ReviewSchema);

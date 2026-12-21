// schema for review
const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
  placeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Place', required: true },
  name: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true, trim: true, minlength: 2, maxlength: 2000 }
}, { timestamps: true }); // enables createdAt and updatedAt

module.exports = mongoose.model('Review', ReviewSchema);

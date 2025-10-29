const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
  },
  password: {
    type:String,
    required: true,
  },
  email: {
    type:String,
    trim: true,
    unique: true,
  },
  age: {
    type: Number,
    trim: true,
  },
  location: {
    type: String,
  },
});
const User = mongoose.models.User || mongoose.model('User', UserSchema);
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  username: {type: String,required: true,unique: true,trim: true,minLength: 3},
  password: {type:String, required: true},
  email: {type:String,trim: true},
  age: {type: Number},
  location: {type: String},
  fullname: String,
  bio: String,
  savedPlaces: [{
    type: mongoose.Schema.Types.ObjectID,
    ref: 'Place'
    }]
});
const User = mongoose.models.User || mongoose.model('User', UserSchema);
module.exports = User;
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
    }],

  recentlyViewed: [
  {
    activityId: mongoose.Schema.Types.ObjectID,
    title: String,
    location: String,
    viewedAt: {
        type: Date,
        default: Date.now
        }
      }
    ],
  reviews: [
  {
      activityId: mongoose.Schema.Types.ObjectId,
      activityTitle: String,
      rating: Number,
      comment: String,
      createdAt: {
             type: Date,
             default: Date.now
                }
            }
        ],
  achievements: [
  {
       title: String,
       description: String,
       unlockedAt: {
             type: Date,
             default: Date.now
                }
            }
        ]
});
const User = mongoose.models.User || mongoose.model('User', UserSchema);
module.exports = User;
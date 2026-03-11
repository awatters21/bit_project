const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true, minLength: 3 },
    password: { type: String, required: true },
    email: { type: String, trim: true },
    age: { type: Number },
    location: { type: String },
    fullname: String,
    bio: String,

    savedPlaces: [
      {
        place: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Place"
        },
        listId: {
          type: String,
          default: "default"
        }
      }
    ],

    lists: {
      type: [
        {
          name: String
        }
      ],
      default: []
    },

    recentlyViewed: [
      {
        activityId: mongoose.Schema.Types.ObjectId,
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
        key: String,
        title: String,
        description: String,
        points: { type: Number, default: 0 },
        unlockedAt: {
          type: Date,
          default: Date.now
        }
      }
    ],

    friends: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    ],

    friendRequestsReceived: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    ],

    friendRequestsSent: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    ]
  },
  { timestamps: true }
);

const User = mongoose.models.User || mongoose.model("User", UserSchema);
module.exports = User;

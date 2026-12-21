// main user schema which includes user, saved, lists, reviews, achievements and all friend functions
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
// place schema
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
// saved list schema
    lists: {
      type: [
        {
          name: String
        }
      ],
      default: []
    },
// recently viewed activities schema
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
// user review schema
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
// user achievement schema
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
    activityPoints: { type: Number, default: 0, min: 0 },
    activityRerolls: {
      date: { type: String, default: '' },
      count: { type: Number, default: 0, min: 0, max: 3 }
    },
    activityCompletions: [
      {
        completionKey: { type: String, required: true },
        activity: { type: mongoose.Schema.Types.ObjectId, ref: "Place", required: true },
        activityName: { type: String, required: true },
        location: { type: String, required: true },
        completedAt: { type: Date, default: Date.now },
        pointsAwarded: { type: Number, required: true, min: 0 }
      }
    ],
// all friend schemas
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

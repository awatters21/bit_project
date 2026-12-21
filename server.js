require('dotenv').config({ quiet: true });
const express = require('express');
const session = require('express-session');
const { MongoStore } = require('connect-mongo');
const mongoose = require('mongoose');
const path = require('path');
const bcrypt = require('bcryptjs');

const User = require('./models/User');
const Place = require('./models/Place');
const Conversation = require('./models/Conversation');
const { validateSignup, safeReturnPath } = require('./lib/authValidation');

if (process.env.NODE_ENV === 'production' && !process.env.SESSION_SECRET) {
  throw new Error('SESSION_SECRET must be configured in production');
}

const app = express();

// Achievement Configuration
const ACHIEVEMENT_DEFINITIONS = [
  {
    key: "first_save",
    title: "First Save",
    description: "Save your first activity.",
    points: 50,
    progress: (user) => user.savedPlaces.length,
    target: 1
  },
  {
    key: "saved_collector",
    title: "Saved Collector",
    description: "Save 10 activities.",
    points: 150,
    progress: (user) => user.savedPlaces.length,
    target: 10
  },
  {
    key: "list_builder",
    title: "List Builder",
    description: "Create 3 custom saved lists.",
    points: 75,
    progress: (user) => user.lists.length,
    target: 3
  },
  {
    key: "first_review",
    title: "First Review",
    description: "Write your first review.",
    points: 80,
    progress: (user) => user.reviews.length,
    target: 1
  },
  {
    key: "review_regular",
    title: "Review Regular",
    description: "Write 5 reviews.",
    points: 180,
    progress: (user) => user.reviews.length,
    target: 5
  },
  {
    key: "review_expert",
    title: "Review Expert",
    description: "Write 10 reviews.",
    points: 300,
    progress: (user) => user.reviews.length,
    target: 10
  },
  {
    key: "explorer",
    title: "Explorer",
    description: "View 10 different activities.",
    points: 120,
    progress: (user) => user.recentlyViewed.length,
    target: 10
  },
  {
    key: "first_adventure",
    title: "First Adventure",
    description: "Complete your first activity.",
    points: 40,
    progress: (user) => user.activityCompletions.length,
    target: 1
  },
  {
    key: "adventure_regular",
    title: "Adventure Regular",
    description: "Complete 5 activities.",
    points: 100,
    progress: (user) => user.activityCompletions.length,
    target: 5
  }
];

// Helper Functions

// Ensure expected user arrays always exist before calculations/mutations.
function normalizeUserData(user) {
  if (!Array.isArray(user.savedPlaces)) user.savedPlaces = [];
  if (!Array.isArray(user.lists)) user.lists = [];
  if (!Array.isArray(user.reviews)) user.reviews = [];
  if (!Array.isArray(user.recentlyViewed)) user.recentlyViewed = [];
  if (!Array.isArray(user.activityCompletions)) user.activityCompletions = [];
  if (!Number.isFinite(user.activityPoints)) user.activityPoints = 0;
  if (!Array.isArray(user.achievements)) user.achievements = [];
  if (!Array.isArray(user.friends)) user.friends = [];
  if (!Array.isArray(user.friendRequestsReceived)) user.friendRequestsReceived = [];
  if (!Array.isArray(user.friendRequestsSent)) user.friendRequestsSent = [];
}

// Build derived achievement progress from current user data.
function buildAchievements(user) {
  normalizeUserData(user);

  const unlockedMap = new Map(
    user.achievements
      .filter((a) => a && (a.key || a.title))
      .map((a) => [a.key || a.title, a])
  );

  return ACHIEVEMENT_DEFINITIONS.map((def) => {
    const progressValue = Number(def.progress(user)) || 0;
    const unlocked = progressValue >= def.target;
    const existing = unlockedMap.get(def.key) || null;

    return {
      key: def.key,
      title: def.title,
      description: def.description,
      points: def.points,
      target: def.target,
      progress: Math.min(progressValue, def.target),
      unlocked,
      unlockedAt: existing ? existing.unlockedAt : null
    };
  });
}

// Unlock newly completed achievements and persist them.
async function syncUserAchievements(user) {
  normalizeUserData(user);

  const computed = buildAchievements(user);
  const existingKeys = new Set(
    user.achievements
      .filter((a) => a && (a.key || a.title))
      .map((a) => a.key || a.title)
  );

  let changed = false;

  computed.forEach((achievement) => {
    if (achievement.unlocked && !existingKeys.has(achievement.key)) {
      user.achievements.push({
        key: achievement.key,
        title: achievement.title,
        description: achievement.description,
        points: achievement.points,
        unlockedAt: new Date()
      });
      changed = true;
    }
  });

  if (changed) {
    await user.save();
  }

  return buildAchievements(user);
}

// Sum points from unlocked achievements only.
function calculatePoints(achievements, activityPoints = 0) {
  return achievements
    .filter((a) => a.unlocked)
    .reduce((total, achievement) => total + (achievement.points || 0), Number(activityPoints) || 0);
}

const ACTIVITY_COMPLETION_POINTS = 20;

// Resolve a saved-item list title, including safe fallback names.
function resolveListName(user, listId) {
  if (!listId) return "Saved";
  const list = (user.lists || []).find((l) => String(l._id) === String(listId));
  if (list && list.name) return list.name;

  const listIdAsString = String(listId);
  const looksLikeObjectId = /^[a-f\d]{24}$/i.test(listIdAsString);
  return looksLikeObjectId ? "Saved" : listIdAsString;
}

// Normalize free-text request values.
function sanitizeText(value) {
  return String(value || "").trim();
}

// Escape text before embedding inside a RegExp pattern.
function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Deduplicate ObjectId values while preserving two-participant chat integrity.
function uniqueObjectIds(ids) {
  return [...new Set(ids.map((id) => String(id)))];
}

// Public-safe user projection returned by social endpoints.
function userPublicView(user) {
  return {
    _id: String(user._id),
    username: user.username,
    fullname: user.fullname || "",
    location: user.location || "",
    bio: user.bio || ""
  };
}

// Check whether two users are already friends.
function areFriends(userA, userBId) {
  return (userA.friends || []).some((friendId) => String(friendId) === String(userBId));
}

// Find an existing two-user conversation or create one.
async function getOrCreateConversation(userIdA, userIdB) {
  const ids = uniqueObjectIds([userIdA, userIdB]);
  if (ids.length !== 2) {
    throw new Error("A conversation requires two unique participants");
  }

  let conversation = await Conversation.findOne({ participants: { $all: ids, $size: 2 } });
  if (!conversation) {
    conversation = await Conversation.create({
      participants: ids,
      messages: []
    });
  }

  return conversation;
}

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'local-development-only-change-me',
    resave: false,
    saveUninitialized: false,
    store: process.env.NODE_ENV === 'test' ? undefined : MongoStore.create({
      mongoUrl: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bit_project',
      collectionName: 'sessions',
      ttl: 60 * 60 * 24 * 7,
      autoRemove: 'native'
    }),
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 1000 * 60 * 60 * 24 * 7
    }
  })
);

app.get('/homepage.html', (_req, res) => res.redirect('/'));
app.get('/results.html', (req, res) => res.redirect(`/discover${req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : ''}`));
app.get('/savedpage.html', (_req, res) => res.redirect('/saved'));
app.get('/landingpage.html', (_req, res) => res.redirect('/account'));
app.get('/device-preview.html', (_req, res) => res.redirect('/'));
app.get('/map.html', (_req, res) => res.redirect('/map'));
app.get('/place.html', (req, res) => {
  const placeId = typeof req.query.id === 'string' ? req.query.id : '';
  res.redirect(placeId ? `/place/${encodeURIComponent(placeId)}` : '/discover');
});
app.use(express.static('public'));
app.use(express.static(path.join(__dirname, 'dist')));
app.get('/api/map-config', (_req, res) => {
  const styleUrl = process.env.MAP_STYLE_URL || 'https://tiles.openfreemap.org/styles/positron';
  res.json({ styleUrl });
});

// Database Connection
if (require.main === module) {
  mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bit_project')
    .then(() => {
      console.log('Connected to MongoDB');
      app.listen(Number(process.env.PORT) || 3000, () => console.log(`Server running at http://localhost:${Number(process.env.PORT) || 3000}`));
    })
    .catch(err => { console.error('MongoDB connection error:', err); process.exitCode = 1; });
}

// Auth Guard
function ensureAuthenticated(req, res, next) {
  if (!req.session.userId) return res.redirect('/account');
  next();
}

// Core Routes
app.get(['/', '/discover', '/saved', '/profile', '/account', '/map', '/place/:id'], (_req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'), (err) => {
    if (err) res.redirect('/account');
  });
});

//Authentication
app.post('/signup', async (req, res) => {
  const { username, password, email, age, location } = req.body;
  const next = safeReturnPath(req.query.next);
  const validationError = validateSignup({ username, password, age, email });
  if (validationError) return res.status(400).send(validationError);

  try {
    const normalizedUsername = username.trim();
    const normalizedEmail = email.trim();
    const existing = await User.findOne({ $or: [
      { username: new RegExp(`^${escapeRegex(normalizedUsername)}$`, 'i') },
      { email: new RegExp(`^${escapeRegex(normalizedEmail)}$`, 'i') }
    ] });
    if (existing) return res.status(409).send('Username or email already registered');

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      username: normalizedUsername,
      password: hashedPassword,
      email: normalizedEmail,
      age,
      location
    });

    req.session.regenerate((sessionError) => {
      if (sessionError) return res.status(500).send('Signup failed');
      req.session.userId = user._id;
      req.session.save(() => res.redirect(next));
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Signup failed');
  }
});

app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const next = safeReturnPath(req.query.next);
  try {
    if (typeof username !== 'string' || typeof password !== 'string') {
      return res.status(401).send('Invalid credentials');
    }
    const user = await User.findOne({ username: username.trim() });
    if (!user) return res.status(401).send('Invalid credentials');

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).send('Invalid credentials');

    req.session.regenerate((sessionError) => {
      if (sessionError) return res.status(500).send('Login failed');
      req.session.userId = user._id;
      req.session.save(() => res.redirect(next));
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Login failed');
  }
});

app.get('/logout', (req, res) => {
  const next = safeReturnPath(req.query.next, '/account');
  req.session.destroy(() => res.redirect(next));
});

// Profile and Places API
app.get('/api/me', async (req, res) => {
  try {
    const userId = req.session.userId;
    if (!userId) return res.status(401).json({ error: 'Not logged in' });

    const user = await User.findById(userId).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });

    const achievements = await syncUserAchievements(user);
    const points = calculatePoints(achievements, user.activityPoints);

    res.json({
      _id: String(user._id),
      username: user.username || '',
      fullname: user.fullname || '',
      email: user.email || '',
      age: user.age || '',
      location: user.location || '',
      bio: user.bio || '',
      memberSince: user.createdAt || '',
      stats: {
        completed: (user.activityCompletions || []).length,
        saved: (user.savedPlaces || []).length,
        reviews: (user.reviews || []).length,
        points,
        friends: (user.friends || []).length
      }
    });
  } catch (err) {
    console.error('Fetch profile error:', err);
    res.status(500).json({ error: 'Server error fetching profile' });
  }
});

app.put('/api/update-profile', async (req, res) => {
  try {
    const userId = req.session.userId;
    if (!userId) return res.status(401).json({ error: 'Not logged in' });

    const { fullname, email, age, location, bio } = req.body;
    if (!fullname || !email || !age)
      return res.status(400).json({ error: 'Fullname, email, and age are required' });

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        fullname: fullname.trim(),
        email: email.trim(),
        age: Number(age),
        location: location ? location.trim() : '',
        bio: bio ? bio.trim() : ''
      },
      { new: true, runValidators: true }
    ).select('-password');

    if (!updatedUser) return res.status(404).json({ error: 'User not found' });

    res.json(updatedUser);
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ error: 'Profile update failed' });
  }
});

app.get('/api/places', async (req, res) => {
  try {
    const places = await Place.find({}).lean();
    res.json(places);
  } catch (err) {
    console.error('Fetch places error:', err);
    res.status(500).json({ error: 'Failed to fetch places' });
  }
});

app.get('/api/places/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid place id' });
  try {
    const place = await Place.findById(req.params.id).lean();
    if (!place) return res.status(404).json({ error: 'Place not found' });
    res.json(place);
  } catch (err) {
    console.error('Fetch place error:', err);
    res.status(500).json({ error: 'Failed to fetch place' });
  }
});

function currentRerollWindow() {
  const now = new Date();
  const date = now.toISOString().slice(0, 10);
  const resetsAt = new Date(`${date}T00:00:00.000Z`);
  resetsAt.setUTCDate(resetsAt.getUTCDate() + 1);
  return { date, resetsAt: resetsAt.toISOString() };
}

function getRerollStatus(counter, date, resetsAt) {
  const used = counter?.date === date ? Math.max(0, Number(counter.count) || 0) : 0;
  return { rerollsRemaining: Math.max(0, 3 - used), rerollsResetAt: resetsAt };
}

app.get('/api/activities/rerolls', async (req, res) => {
  const { date, resetsAt } = currentRerollWindow();
  try {
    if (req.session.userId) {
      const user = await User.findById(req.session.userId).select('activityRerolls');
      if (!user) return res.status(404).json({ error: 'User not found' });
      return res.json(getRerollStatus(user.activityRerolls, date, resetsAt));
    }
    return res.json(getRerollStatus(req.session.activityRerolls, date, resetsAt));
  } catch (err) {
    console.error('Activity reroll status error:', err);
    return res.status(500).json({ error: 'Could not load reroll status' });
  }
});

app.get('/api/activities/random', async (req, res) => {
  try {
    const [activity] = await Place.aggregate([
      { $match: { name: { $type: 'string', $ne: '' }, location: { $type: 'string', $ne: '' } } },
      { $sample: { size: 1 } }
    ]);
    if (!activity) return res.status(404).json({ error: 'No activities are available yet' });

    const { date, resetsAt } = currentRerollWindow();
    let counter = req.session.activityRerolls;
    if (req.session.userId) {
      if (req.query.reroll === '1') {
        const user = await User.findOneAndUpdate(
          {
            _id: req.session.userId,
            $or: [
              { 'activityRerolls.date': { $ne: date } },
              { 'activityRerolls.count': { $lt: 3 } }
            ]
          },
          [{ $set: { activityRerolls: { date, count: { $cond: [{ $eq: ['$activityRerolls.date', date] }, { $add: [{ $ifNull: ['$activityRerolls.count', 0] }, 1] }, 1] } } } }],
          { new: true }
        );
        if (!user) {
          const exists = await User.findById(req.session.userId).select('_id');
          if (!exists) return res.status(404).json({ error: 'User not found' });
          return res.status(429).json({ error: 'You have used today’s three adventure rerolls.', ...getRerollStatus({ date, count: 3 }, date, resetsAt) });
        }
        counter = user.activityRerolls;
      } else {
        const user = await User.findById(req.session.userId).select('activityRerolls');
        if (!user) return res.status(404).json({ error: 'User not found' });
        counter = user.activityRerolls;
      }
    } else {
      const current = getRerollStatus(req.session.activityRerolls, date, resetsAt);
      if (req.query.reroll === '1') {
        if (current.rerollsRemaining <= 0) return res.status(429).json({ error: 'You have used today’s three adventure rerolls.', ...current });
        const used = 3 - current.rerollsRemaining + 1;
        req.session.activityRerolls = { date, count: used };
        counter = req.session.activityRerolls;
      }
    }
    res.json({ ...activity, ...getRerollStatus(counter, date, resetsAt) });
  } catch (err) {
    console.error('Random activity error:', err);
    res.status(500).json({ error: 'Could not find an activity right now' });
  }
});

app.post('/api/activity-completions', async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Not logged in' });
  const { activityId, completionKey } = req.body;
  if (!mongoose.isValidObjectId(activityId)) return res.status(400).json({ error: 'Valid activityId is required' });
  if (typeof completionKey !== 'string' || completionKey.length < 12 || completionKey.length > 100) {
    return res.status(400).json({ error: 'A valid completionKey is required' });
  }

  try {
    const activity = await Place.findById(activityId).lean();
    if (!activity) return res.status(404).json({ error: 'Activity not found' });
    const completion = {
      completionKey,
      activity: activity._id,
      activityName: activity.name,
      location: activity.location,
      completedAt: new Date(),
      pointsAwarded: ACTIVITY_COMPLETION_POINTS
    };
    const user = await User.findOneAndUpdate(
      { _id: req.session.userId, activityCompletions: { $not: { $elemMatch: { completionKey } } } },
      { $push: { activityCompletions: completion }, $inc: { activityPoints: ACTIVITY_COMPLETION_POINTS } },
      { new: true, runValidators: true }
    );
    if (!user) {
      const currentUser = await User.findById(req.session.userId);
      if (!currentUser) return res.status(404).json({ error: 'User not found' });
      const previous = currentUser.activityCompletions.find((item) => item.completionKey === completionKey);
      if (!previous) return res.status(409).json({ error: 'Could not record completion' });
      const achievements = await syncUserAchievements(currentUser);
      return res.json({ completion: previous, duplicate: true, points: calculatePoints(achievements, currentUser.activityPoints) });
    }
    const achievements = await syncUserAchievements(user);
    return res.status(201).json({ completion, duplicate: false, points: calculatePoints(achievements, user.activityPoints) });
  } catch (err) {
    console.error('Complete activity error:', err);
    return res.status(500).json({ error: 'Could not record activity completion' });
  }
});

app.get('/api/activity-completions', async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Not logged in' });
  try {
    const user = await User.findById(req.session.userId).select('activityCompletions activityPoints achievements');
    if (!user) return res.status(404).json({ error: 'User not found' });
    const history = [...(user.activityCompletions || [])].sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));
    res.json({ completions: history, points: calculatePoints(buildAchievements(user), user.activityPoints) });
  } catch (err) {
    console.error('Completion history error:', err);
    res.status(500).json({ error: 'Could not load activity history' });
  }
});

app.get('/device-preview', (_req, res) => res.redirect('/'));

//Saved Places and Lists API

// Toggle place saved state for a specific list.
app.post("/api/saved/toggle", async (req, res) => {
  const { placeId, listId } = req.body;

  if (!req.session.userId) {
    return res.status(401).json({ error: "Not logged in" });
  }

  if (!placeId || !listId) {
    return res.status(400).json({ error: "placeId and listId are required" });
  }

  const user = await User.findById(req.session.userId);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  const existing = user.savedPlaces.find(
    (p) => String(p.place) === String(placeId)
  );

  if (existing && String(existing.listId) === String(listId)) {
    user.savedPlaces = user.savedPlaces.filter(
      (p) => String(p.place) !== String(placeId)
    );
    await user.save();
    return res.json({ saved: false, listId: null });
  }

  if (existing) {
    existing.listId = String(listId);
    await user.save();
    return res.json({ saved: true, listId: String(listId) });
  }

  user.savedPlaces.push({
    place: placeId,
    listId: String(listId)
  });

  await user.save();
  return res.json({ saved: true, listId: String(listId) });
});

// Fetch saved place documents, optionally filtered by list.
app.get("/api/saved", async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: "Not logged in" });

  const listId = req.query.list;

  const user = await User.findById(req.session.userId)
    .populate("savedPlaces.place");

  let saved = user.savedPlaces;

  if (listId && listId !== "all") {
    saved = saved.filter(item => item.listId === listId);
  }

  const places = saved.map(item => item.place);

  res.json(places);

});

// Fetch saved place IDs only (lightweight for UI state).
app.get("/api/saved/ids", async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: "Not logged in" });

  const user = await User.findById(req.session.userId);

  const ids = user.savedPlaces.map(p => String(p.place));

  res.json(ids);

});

// Reviews and Activity History API

// Lightweight profile payload used by review form autofill.
app.get("/api/profile", async (req, res) => {
  try {
    const userId = req.session.userId;
    if (!userId) return res.status(401).json({ error: "Not logged in" });

    const user = await User.findById(userId).select('-password').lean();
    if (!user) return res.status(404).json({ error: "User not found" });

    res.json({
      username: user.username,
      fullname: user.fullname
    });
  } catch (err) {
    console.error("Failed to fetch profile:", err);
    res.status(500).json({ error: "Failed to fetch profile" });
  }
});

// Return reviews for a place, newest first.
app.get("/api/places/:id/reviews", async (req, res) => {
  try {
    const reviews = await Review.find({ placeId: req.params.id })
                                .sort({ createdAt: -1 }) // newest first
                                .lean();
    res.json(reviews);
  } catch (err) {
    console.error("Failed to load reviews:", err);
    res.status(500).json({ error: "Failed to load reviews" });
  }
});

const Review = require("./models/Review");
// Create a new review for a place.
app.post("/api/places/:id/reviews", async (req, res) => {
  try {
    // Identify current user from active session.
    const userId = req.session.userId;
    if (!userId) return res.status(401).json({ error: "Not logged in" });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    const { rating, comment } = req.body;
    const numericRating = Number(rating);
    const cleanComment = typeof comment === 'string' ? comment.trim() : '';
    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5 || cleanComment.length < 2 || cleanComment.length > 2000) {
      return res.status(400).json({ error: "Rating and comment are required" });
    }
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid place id' });
    const place = await Place.findById(req.params.id);
    if (!place) return res.status(404).json({ error: 'Place not found' });

    const review = new Review({
      placeId: place._id,
      name: user.fullname || user.username,
      rating: numericRating,
      comment: cleanComment
    });

    await review.save();
    user.reviews.push({ activityId: place._id, activityTitle: place.name, rating: numericRating, comment: cleanComment, createdAt: review.createdAt || new Date() });
    await syncUserAchievements(user);
    res.status(201).json(review);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to save review" });
  }
});

// Return recently viewed activities for the logged-in user.
app.get('/api/recently-viewed', async (req, res) => {
    if (!req.session.userId) return res.status(401).json({ error: 'Not logged in' });

    try {
        const user = await User.findById(req.session.userId);
        res.json(user.recentlyViewed || []);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});
// Add/update a recently viewed item and keep list capped.
app.post('/api/add-recently-viewed', async (req, res) => {
    if (!req.session.userId) return res.status(401).json({ error: 'Not logged in' });

    const { activityId, title, location } = req.body;

    try {
        const user = await User.findById(req.session.userId);

        // Remove duplicate entry before re-inserting at the top.
        user.recentlyViewed = user.recentlyViewed.filter(
            item => item.activityId.toString() !== activityId
        );

        // Add newest view to the beginning.
        user.recentlyViewed.unshift({
            activityId,
            title,
            location
        });

        // Keep only the last 10 views.
        user.recentlyViewed = user.recentlyViewed.slice(0, 10);

        await user.save();

        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'Error saving view' });
    }
});


// Return reviews authored by the logged-in user.
app.get('/api/my-reviews', async (req, res) => {
    if (!req.session.userId) return res.status(401).json({ error: 'Not logged in' });

    try {
        const user = await User.findById(req.session.userId);
        res.json(user.reviews || []);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

app.post("/api/add-review-to-user", async (req, res) => {
  if (!req.session.userId)
    return res.status(401).json({ error: "Not logged in" });

  const { activityId, activityTitle, rating, comment } = req.body;

  try {
    const user = await User.findById(req.session.userId);

    user.reviews.push({
      activityId,
      activityTitle,
      rating,
      comment,
      createdAt: new Date()
    });

    await syncUserAchievements(user);

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Return achievement progress for the logged-in user.
app.get('/api/achievements', async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Not logged in' });

  try {
    const user = await User.findById(req.session.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const achievements = await syncUserAchievements(user);
    res.json(achievements);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});


// Social: Friends and Chat API
app.get('/api/users/search', async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Not logged in' });

  try {
    const query = sanitizeText(req.query.q);
    if (query.length < 2) return res.json([]);

    const currentUser = await User.findById(req.session.userId).select('friends friendRequestsReceived friendRequestsSent');
    if (!currentUser) return res.status(404).json({ error: 'User not found' });

    const users = await User.find({
      _id: { $ne: req.session.userId },
      username: { $regex: escapeRegex(query), $options: 'i' }
    })
      .select('username fullname location bio')
      .limit(10)
      .lean();

    const friendsSet = new Set((currentUser.friends || []).map((id) => String(id)));
    const receivedSet = new Set((currentUser.friendRequestsReceived || []).map((id) => String(id)));
    const sentSet = new Set((currentUser.friendRequestsSent || []).map((id) => String(id)));

    const results = users.map((user) => {
      const userId = String(user._id);
      let relationship = 'none';
      if (friendsSet.has(userId)) relationship = 'friend';
      else if (sentSet.has(userId)) relationship = 'request_sent';
      else if (receivedSet.has(userId)) relationship = 'request_received';

      return {
        ...userPublicView(user),
        relationship
      };
    });

    res.json(results);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to search users' });
  }
});

app.post('/api/friends/request', async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Not logged in' });

  try {
    const targetUserId = sanitizeText(req.body.targetUserId);
    if (!targetUserId) return res.status(400).json({ error: 'targetUserId is required' });

    if (String(req.session.userId) === String(targetUserId)) {
      return res.status(400).json({ error: 'You cannot send a request to yourself' });
    }

    const [fromUser, toUser] = await Promise.all([
      User.findById(req.session.userId),
      User.findById(targetUserId)
    ]);

    if (!fromUser || !toUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    normalizeUserData(fromUser);
    normalizeUserData(toUser);

    if (areFriends(fromUser, toUser._id)) {
      return res.status(400).json({ error: 'You are already friends' });
    }

    const alreadySent = fromUser.friendRequestsSent.some((id) => String(id) === String(toUser._id));
    if (alreadySent) {
      return res.status(400).json({ error: 'Friend request already sent' });
    }

    const inboundExists = fromUser.friendRequestsReceived.some((id) => String(id) === String(toUser._id));
    if (inboundExists) {
      return res.status(400).json({ error: 'This user has already sent you a request' });
    }

    fromUser.friendRequestsSent.push(toUser._id);
    toUser.friendRequestsReceived.push(fromUser._id);

    await Promise.all([fromUser.save(), toUser.save()]);

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not send friend request' });
  }
});

app.get('/api/friends/requests', async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Not logged in' });

  try {
    const user = await User.findById(req.session.userId)
      .populate('friendRequestsReceived', 'username fullname location bio')
      .populate('friendRequestsSent', 'username fullname location bio');

    if (!user) return res.status(404).json({ error: 'User not found' });

    res.json({
      received: (user.friendRequestsReceived || []).map(userPublicView),
      sent: (user.friendRequestsSent || []).map(userPublicView)
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not load friend requests' });
  }
});

app.post('/api/friends/respond', async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Not logged in' });

  try {
    const fromUserId = sanitizeText(req.body.fromUserId);
    const action = sanitizeText(req.body.action);

    if (!fromUserId || !['accept', 'decline'].includes(action)) {
      return res.status(400).json({ error: 'fromUserId and valid action are required' });
    }

    const [currentUser, fromUser] = await Promise.all([
      User.findById(req.session.userId),
      User.findById(fromUserId)
    ]);

    if (!currentUser || !fromUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    normalizeUserData(currentUser);
    normalizeUserData(fromUser);

    const hadRequest = currentUser.friendRequestsReceived.some((id) => String(id) === String(fromUser._id));
    if (!hadRequest) {
      return res.status(400).json({ error: 'Friend request not found' });
    }

    currentUser.friendRequestsReceived = currentUser.friendRequestsReceived.filter(
      (id) => String(id) !== String(fromUser._id)
    );
    fromUser.friendRequestsSent = fromUser.friendRequestsSent.filter(
      (id) => String(id) !== String(currentUser._id)
    );

    if (action === 'accept') {
      if (!areFriends(currentUser, fromUser._id)) currentUser.friends.push(fromUser._id);
      if (!areFriends(fromUser, currentUser._id)) fromUser.friends.push(currentUser._id);
    }

    await Promise.all([currentUser.save(), fromUser.save()]);

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not respond to request' });
  }
});

app.get('/api/friends', async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Not logged in' });

  try {
    const user = await User.findById(req.session.userId).populate('friends', 'username fullname location bio');
    if (!user) return res.status(404).json({ error: 'User not found' });

    res.json((user.friends || []).map(userPublicView));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not load friends' });
  }
});

app.get('/api/chats/:friendId', async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Not logged in' });

  try {
    const friendId = sanitizeText(req.params.friendId);
    const currentUser = await User.findById(req.session.userId);
    if (!currentUser) return res.status(404).json({ error: 'User not found' });

    if (!areFriends(currentUser, friendId)) {
      return res.status(403).json({ error: 'You can only chat with friends' });
    }

    const conversation = await getOrCreateConversation(currentUser._id, friendId);

    const sortedMessages = (conversation.messages || [])
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
      .map((message) => ({
        sender: String(message.sender),
        text: message.text,
        createdAt: message.createdAt
      }));

    res.json({
      conversationId: String(conversation._id),
      messages: sortedMessages
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not load chat messages' });
  }
});

app.post('/api/chats/:friendId', async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Not logged in' });

  try {
    const friendId = sanitizeText(req.params.friendId);
    const text = sanitizeText(req.body.text);

    if (!text) return res.status(400).json({ error: 'Message text is required' });

    const currentUser = await User.findById(req.session.userId);
    if (!currentUser) return res.status(404).json({ error: 'User not found' });

    if (!areFriends(currentUser, friendId)) {
      return res.status(403).json({ error: 'You can only chat with friends' });
    }

    const conversation = await getOrCreateConversation(currentUser._id, friendId);

    conversation.messages.push({
      sender: currentUser._id,
      text,
      createdAt: new Date()
    });

    await conversation.save();

    const latest = conversation.messages[conversation.messages.length - 1];
    res.json({
      sender: String(latest.sender),
      text: latest.text,
      createdAt: latest.createdAt
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not send message' });
  }
});

// Return all saved lists for the logged-in user.
app.get("/api/lists", async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Not logged in" });
  }

  const user = await User.findById(req.session.userId);

  if (!user || !user.lists) {
    return res.json([]);
  }

  res.json(user.lists);

});

// Create a new saved list for the logged-in user.
app.post("/api/lists", async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Not logged in" });
  }

  const { name } = req.body;

  const user = await User.findById(req.session.userId);

  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  // Ensure list collection exists before pushing new entry.
  if (!user.lists) {
    user.lists = [];
  }

  const newList = {
    _id: new mongoose.Types.ObjectId(),
    name
  };

  user.lists.push(newList);

  await user.save();

  res.json(newList);

});

// Group saved places by list title for saved page rendering.
app.get("/api/saved/grouped", async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: "Not logged in" });

  const user = await User.findById(req.session.userId).populate("savedPlaces.place");
  if (!user) return res.json({});

  const grouped = {};

  user.savedPlaces.forEach((item) => {
    if (!item.place) return;

    const listTitle = resolveListName(user, item.listId);

    if (!grouped[listTitle]) {
      grouped[listTitle] = [];
    }

    grouped[listTitle].push(item.place);
  });

  res.json(grouped);
});

// Delete a list and any saved places associated with it.
app.delete("/api/lists/:id", async (req,res)=>{
if (!req.session.userId) {
return res.status(401).json({ error: "Not logged in" });
}

const user = await User.findById(req.session.userId);

user.lists = user.lists.filter(
list => String(list._id) !== req.params.id
);

// Remove saved places belonging to this list.
user.savedPlaces = user.savedPlaces.filter(
p => String(p.listId) !== req.params.id
);

await user.save();

res.json({success:true});

});

// Return the list assignment for a specific saved place.
app.get("/api/saved/list/:placeId", async (req,res)=>{

if(!req.session.userId){
return res.status(401).json({ error: "Not logged in" });
}

const user = await User.findById(req.session.userId);

const item = user.savedPlaces.find(
p => String(p.place) === req.params.placeId
);

if(!item){
return res.json({});
}

res.json({
listId: item.listId
});

});

module.exports = app;






















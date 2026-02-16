// server.js
const express = require('express');
const session = require('express-session');
const mongoose = require('mongoose');
const path = require('path');
const bcrypt = require('bcrypt');

const User = require('./models/User');
const Place = require('./models/Place');

const app = express();

/* ================= Middleware ================= */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: 'secret',
    resave: false,
    saveUninitialized: false
  })
);

app.use(express.static('public'));

/* ================= DB Connection ================= */
mongoose.connect('mongodb://127.0.0.1:27017/bit_project', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => {
  console.log('Connected to MongoDB');
  // Only start server after DB connection is ready
  app.listen(3000, () => console.log(`Server running at http://localhost:3000`));
})
.catch(err => console.error('MongoDB connection error:', err));

/* ================= Auth Middleware ================= */
function ensureAuthenticated(req, res, next) {
  if (!req.session.userId) return res.redirect('/landingpage.html');
  next();
}

/* ================= Routes ================= */
app.get('/', (req, res) => res.redirect('/landingpage.html'));

/* ================= Signup ================= */
app.post('/signup', async (req, res) => {
  const { username, password, email, age, location } = req.body;

  if (!username || username.trim().length < 3)
    return res.status(400).send('Username must be at least 3 characters');

  if (age < 16) return res.status(400).send('You must be older than 16');

  const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
  if (!passwordPattern.test(password)) return res.status(400).send('Password must be strong');

  try {
    const existing = await User.findOne({ username: username.trim() });
    if (existing) return res.status(400).send('Username already taken');

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      username: username.trim(),
      password: hashedPassword,
      email,
      age,
      location
    });

    req.session.userId = user._id;
    res.redirect('/homepage.html');
  } catch (err) {
    console.error(err);
    res.status(500).send('Signup failed');
  }
});

/* ================= Login ================= */
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const user = await User.findOne({ username: username.trim() });
    if (!user) return res.status(401).send('Invalid credentials');

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).send('Invalid credentials');

    req.session.userId = user._id;
    res.redirect('/homepage.html');
  } catch (err) {
    console.error(err);
    res.status(500).send('Login failed');
  }
});



/* ================= Logout ================= */
app.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/landingpage.html'));
});

/* ================= API: Get Logged-in User ================= */
app.get('/api/me', async (req, res) => {
  try {
    const userId = req.session.userId;
    if (!userId) return res.status(401).json({ error: 'Not logged in' });

    const user = await User.findById(userId).select('-password').lean();
    if (!user) return res.status(404).json({ error: 'User not found' });

    res.json({
      username: user.username || '',
      fullname: user.fullname || '',
      email: user.email || '',
      age: user.age || '',
      location: user.location || '',
      bio: user.bio || '',
      memberSince: user.createdAt || ''
    });
  } catch (err) {
    console.error('Fetch profile error:', err);
    res.status(500).json({ error: 'Server error fetching profile' });
  }
});

/* ================= API: Update Profile ================= */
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

/* ================= API: Get Places ================= */
app.get('/api/places', async (req, res) => {
  try {
    const places = await Place.find({}).lean();
    res.json(places);
  } catch (err) {
    console.error('Fetch places error:', err);
    res.status(500).json({ error: 'Failed to fetch places' });
  }
});

/* ================= Optional: Map Route ================= */
// Serve a page for your MapLibre map
app.get('/map', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'map.html'));
});

// Place saved/unsaved toggle

app.post("/api/saved/toggle", async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Not logged in" });
  }

  const { placeId } = req.body;
  const user = await User.findById(req.session.userId);

  const index = user.savedPlaces.indexOf(placeId);

  if (index === -1) {
    user.savedPlaces.push(placeId);
    await user.save();
    return res.json({ saved: true });
  } else {
    user.savedPlaces.splice(index, 1);
    await user.save();
    return res.json({ saved: false });
  }
});

// get saved places

app.get("/api/saved", async (req, res) => {
  if (!req.session.userId) return res.json([]);

  const user = await User.findById(req.session.userId)
    .populate("savedPlaces");

  res.json(user.savedPlaces);
});

// get saved id's
app.get("/api/saved/ids", async (req, res) => {
  if (!req.session.userId) return res.json([]);

  const user = await User.findById(req.session.userId);
  res.json(user.savedPlaces.map(id => id.toString()));
});

// Get logged-in user profile (for frontend username display)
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

// GET all reviews for a specific place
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
// POST review route
app.post("/api/places/:id/reviews", async (req, res) => {
  try {
    // Get logged-in user from session
    const userId = req.session.userId; // adjust if you use a different property
    if (!userId) return res.status(401).json({ error: "Not logged in" });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    const { rating, comment } = req.body;

    if (!rating || !comment) {
      return res.status(400).json({ error: "Rating and comment are required" });
    }

    const review = new Review({
      placeId: req.params.id,
      name: user.fullname,
      rating,
      comment
    });

    await review.save();
    res.status(201).json(review);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to save review" });
  }
});

//recently viewed route
app.get('/api/recently-viewed', async (req, res) => {
    if (!req.session.userId) return res.status(401).json({ error: 'Not logged in' });

    try {
        const user = await User.findById(req.session.userId);
        res.json(user.recentlyViewed || []);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});
// adds recently viewed activities
app.post('/api/add-recently-viewed', async (req, res) => {
    if (!req.session.userId) return res.status(401).json({ error: 'Not logged in' });

    const { activityId, title, location } = req.body;

    try {
        const user = await User.findById(req.session.userId);

        // Remove duplicate if exists
        user.recentlyViewed = user.recentlyViewed.filter(
            item => item.activityId.toString() !== activityId
        );

        // Add to beginning
        user.recentlyViewed.unshift({
            activityId,
            title,
            location
        });

        // Limit to last 10
        user.recentlyViewed = user.recentlyViewed.slice(0, 10);

        await user.save();

        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'Error saving view' });
    }
});


//my reviews route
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

    if (user.reviews.length === 1) {
      user.achievements.push({
        title: "First Review!",
        description: "You left your first review 🎉",
        unlockedAt: new Date()
      });
    }

    if (user.reviews.length === 5) {
      user.achievements.push({
        title: "Explorer Reviewer",
        description: "Left 5 reviews!",
        unlockedAt: new Date()
      });
    }

    await user.save();

    res.json({ success: true });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});
//achievements route
app.get('/api/achievements', async (req, res) => {
    if (!req.session.userId) return res.status(401).json({ error: 'Not logged in' });

    try {
        const user = await User.findById(req.session.userId);
        res.json(user.achievements || []);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});


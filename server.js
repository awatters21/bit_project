const express = require('express');
const session = require('express-session');
const mongoose = require('mongoose');
const path = require('path');
const bcrypt = require('bcrypt');
const User = require('./models/User');
const Place = require('./models/Place');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({ secret: 'secret', resave: false, saveUninitialized: true }));
app.use(express.static('public'));

// DB Connection
mongoose.connect('mongodb://127.0.0.1:27017/bit_project', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('Connected to MongoDB!'))
.catch(err => console.error('MongoDB connection error:', err));

// Authentication middleware
function ensureAuthenticated(req, res, next) {
  if (!req.session.user) return res.redirect('/landingpage.html');
  next();
}

// Routes
app.get('/', (req, res) => res.redirect('/landingpage.html'));
app.get('/landingpage', ensureAuthenticated, (req, res) =>
  res.sendFile(path.join(__dirname, 'public', 'landingpage.html'))
);

// Signup
app.post('/signup', async (req, res) => {
  const { username, password, email, age, location } = req.body;
  if (!username || username.trim().length < 3) return res.status(400).send('Username must be at least 3 characters.');

  const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
  if (!passwordPattern.test(password)) return res.status(400).send('Password must be strong!');
  if (age < 16) return res.status(400).send('You must be older than 16.');

  try {
    const exists = await User.findOne({ username: username.trim() });
    if (exists) return res.status(400).send('Username already taken');

    const hashed = await bcrypt.hash(password, 10);
    const newUser = await User.create({ username: username.trim(), password: hashed, email, age, location });
    req.session.user = { _id: newUser._id.toString(), username: newUser.username, email, age, location };
    res.redirect('homepage.html');
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).send('Server error during sign up.');
  }
});

// Login
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).send('Both fields required.');

  try {
    const user = await User.findOne({ username: username.trim() });
    if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).send('Invalid credentials');

    req.session.user = { _id: user._id.toString(), username: user.username, email: user.email, age: user.age, location: user.location };
    res.redirect('/homepage.html');
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).send('Server error during login.');
  }
});

// Get current user
app.get('/api/me', (req, res) => {
  if (!req.session.user) return res.status(401).json({ message: 'Not logged in' });
  res.json(req.session.user);
});

app.put('/api/update-profile', async (req, res) => {
    if (!req.session.user) return res.status(401).send('Not logged in');

    const { username, fullname, email, age, location, bio } = req.body;

    try {
        const updatedUser = await User.findByIdAndUpdate(
            req.session.user._id,
            { username, fullname, email, age, location, bio },
            { new: true }
        );

        if (!updatedUser) return res.status(404).send('User not found');

        req.session.user = {
            _id: updatedUser._id.toString(),
            username: updatedUser.username,
            fullname: updatedUser.fullname,
            email: updatedUser.email,
            age: updatedUser.age,
            location: updatedUser.location,
            bio: updatedUser.bio,
            memberSince: updatedUser.memberSince
        };

        res.json(req.session.user);
    } catch (err) {
        console.error(err);
        res.status(500).send('Error updating profile');
    }
});

// Places API
app.use("/api/places", require("./routes/places"));

const PORT = 3000;
app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));

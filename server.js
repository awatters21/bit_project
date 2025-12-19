const express = require('express');
const session = require('express-session');
const mongoose = require('mongoose');
const path = require('path');
const bcrypt = require('bcrypt');
const User = require('./models/User');


const app = express();

//middleware
app.use(express.json());
app.use(express.urlencoded({extended: true }));
app.use(session({secret: 'secret', resave: false, saveUninitialized: true}));

app.use(express.static('public'));
//app.get('/test', (req,res) => res.send('Server is working!'));
//connect to db
mongoose.connect('mongodb://127.0.0.1:27017/bit_project',{
   useNewUrlParser: true,
   useUnifiedTopology: true,
 })
.then(async () => {
  console.log('connected to MongoDB!');

  const Test = mongoose.model('test', new mongoose.Schema({ name: String}));
  await Test.create({ name: ' test document'});
})
.catch(err => {
  console.error('MongoDB connection error:', err);
});

//authentication
function ensureAuthenticated(req,res,next){
    if (!req.session.user) return res.redirect('/');
    next();
}

//routes
app.get('/', (req, res) => { res.redirect('/landingpage.html')
});
app.get('/landingpage', ensureAuthenticated, (req, res) => res.sendFile(path.join(__dirname, 'public', 'landingpage.html')));


//Signup route
app.post('/signup', async (req,res) =>{
    const {username, password, email, age, location} = req.body;
    if (!username || username.trim().length <3){
        return res.status(400).send('Username must be at least 3 characters long');
    }
    const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/; //condition for password
    if (!passwordPattern.test(password)) {
        return res.status(400).send('Password must be strong!');
    }
    if (age <16){
        return res.status(400).send('You must be older than 16 to access!');
    }
    try{
        const exists = await User.findOne({ username: username.trim()});
        if (exists) return res.status(400).send('Username already taken');
        const hashed = await bcrypt.hash(password, 10 );
        const newUser = await User.create({ username: username.trim(), password: hashed, email, age, location,});
        req.session.user = { _id: newUser._id.toString(), username: newUser.username};
        res.redirect('homepage.html');
    } catch (err) {
      console.error('Signup error:', err);
      res.status(500).send('Server error during sign up.');
    }
});

//login route
app.post('/login', async(req,res) =>{
    const {username, password} = req.body;
    if (!username || !password) return res.status(400).send('Both fields required.');
    try {
        const user= await User.findOne({ username: username.trim()});
        if (!user || !(await bcrypt.compare(password , user.password))){
            return res.status(401).send('Invalid credentials');
    }
    req.session.user = {_id: user._id.toString(), username: user.username };
    res.redirect('/homepage.html');
    } catch (err){
      console.error('Login error', err)
      res.status(500).send('Server error during login.');
    }
});
// Used to get and display cards
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/places", require("./routes/places"));

const Place = require('./models/Place');

app.get('/api/places', async (req, res) => {
    try {
        const { location } = req.query;

        let query = {};

        if (location) {
            query.location = { $regex: location, $options: 'i' };
        }

        const places = await Place.find(query);
        res.json(places);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});


const PORT= 3000;
app.listen(PORT, () => {console.log( ' server running at http://localhost:3000');
});
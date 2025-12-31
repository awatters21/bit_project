app.post('/login', async (req, res) => {
    const { username, password } = req.body;

    const user = await User.findOne({ username });

    if (!user || user.password !== password) {
        return res.status(401).send('Invalid credentials');
    }

    req.session.user = {
        id: user._id,
        name: user.username,
        email: user.email,
        age: user.age,
        location: user.location,
        memberSince: user.createdAt,
        stats: {
            completed: 0,
            saved: 0,
            reviews: 0,
            points: 0
        }
    };

    // ✅ Redirect after login
    res.redirect('/profile.html');
});

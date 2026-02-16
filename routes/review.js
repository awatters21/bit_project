// Get all reviews for a place
app.get("/api/places/:id/reviews", async (req, res) => {
  const reviews = await Review
    .find({ placeId: req.params.id })
    .sort({ createdAt: -1 });

  res.json(reviews);
});

// Add a review (shared globally)
app.post("/api/places/:id/reviews", async (req, res) => {
  const { name, rating, comment } = req.body;

  const review = new Review({
    placeId: req.params.id,
    name,
    rating,
    comment
  });

  await review.save();
  res.status(201).json(review);

if (user.reviews.length === 5) {
    user.achievements.push({
       title: 'Explorer Reviewer',
       description: 'Left 5 reviews!'
      });
  }

});

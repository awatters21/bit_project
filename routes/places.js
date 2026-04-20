const express = require("express");
const router = express.Router();
const Place = require("../models/Place");

// Place information getter
router.get("/", async (req, res) => {
    const {search, location, category, difficulty } = req.query;

    const query = {};

    if (search) {
        query.name = { $regex: search, $options: "i"};
    }

    if (location) {
        query.location = { $regex: location, $options: "i"};
    }


    if (category && category !== "all") {
        query.category = category;
    }

    if (difficulty && difficulty !== "all") {
        query.difficulty = difficulty;
    }
    const places = await Place.find(query);
    res.json(places);
});

// Place id getter
router.get("/:id", async (req, res) => {
  const place = await Place.findById(req.params.id);
  res.json(place);
});

module.exports = router;
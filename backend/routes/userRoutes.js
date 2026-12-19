const express = require("express");
const mongoose = require("mongoose");
const User = require("../models/User");
const Anime = require("../models/Anime");
const { protect } = require("../middleware/auth");
const { publicUser } = require("../utils/helpers");

const router = express.Router();

// Every route below needs a logged-in user.
router.use(protect);

router.patch("/profile", async (req, res, next) => {
  try {
    const username = req.body?.username;
    if (typeof username !== "string") {
      return res.status(400).json({ message: "Username is required" });
    }

    req.user.username = username.trim();
    await req.user.save();
    res.json({ user: publicUser(req.user) });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "That username is already taken" });
    }
    next(error);
  }
});

const ANIME_FIELDS =
  "title slug posterUrl rating releaseYear status type totalEpisodes genres studio";

// GET /api/users/watchlist
router.get("/watchlist", async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: "watchlist",
      select: ANIME_FIELDS,
    });

    // filter(Boolean) removes anime that were deleted.
    const results = user.watchlist.filter(Boolean);

    res.json({ results });
  } catch (error) {
    next(error);
  }
});

// POST /api/users/watchlist/:animeId
// Adds the anime to the watchlist, or removes it if it is already there.
router.post("/watchlist/:animeId", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.animeId)) {
      return res.status(400).json({ message: "Invalid anime ID" });
    }

    const anime = await Anime.findById(req.params.animeId);
    if (!anime) {
      return res.status(404).json({ message: "Anime not found" });
    }

    const user = await User.findById(req.user._id);

    let index = -1;
    for (let i = 0; i < user.watchlist.length; i += 1) {
      if (user.watchlist[i].equals(anime._id)) {
        index = i;
        break;
      }
    }

    let inWatchlist;
    if (index >= 0) {
      user.watchlist.splice(index, 1);
      inWatchlist = false;
    } else {
      user.watchlist.push(anime._id);
      inWatchlist = true;
    }

    await user.save();

    res.json({
      inWatchlist,
      watchlist: user.watchlist.map(String),
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

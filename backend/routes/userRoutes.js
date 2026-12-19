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
    const results = user.watchlist.filter(Boolean).map((anime) => ({
      ...anime.toObject(),
      watchStatus: user.watchStatuses?.get(String(anime._id)) ?? "plan-to-watch",
    }));

    res.json({ results });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/users/watchlist/:animeId
router.patch("/watchlist/:animeId", async (req, res, next) => {
  try {
    const { animeId } = req.params;
    const watchStatus = req.body?.watchStatus;

    if (!mongoose.isValidObjectId(animeId)) {
      return res.status(400).json({ message: "Invalid anime ID" });
    }

    if (!User.WATCH_STATUSES.includes(watchStatus)) {
      return res.status(400).json({ message: "Invalid watch status" });
    }

    const id = new mongoose.Types.ObjectId(animeId);
    const result = await User.updateOne(
      { _id: req.user._id, watchlist: id },
      { $set: { [`watchStatuses.${id}`]: watchStatus } },
      { runValidators: true }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: "Anime is not in your watchlist" });
    }

    res.json({ watchStatus });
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

    const removed = await User.findOneAndUpdate(
      { _id: req.user._id, watchlist: anime._id },
      {
        $pull: { watchlist: anime._id },
        $unset: { [`watchStatuses.${anime._id}`]: 1 },
      },
      { returnDocument: "after" }
    );
    const user = removed || await User.findByIdAndUpdate(
      req.user._id,
      { $addToSet: { watchlist: anime._id } },
      { returnDocument: "after" }
    );

    if (!user) {
      return res.status(404).json({ message: "Account not found" });
    }

    res.json({
      inWatchlist: !removed,
      watchlist: user.watchlist.map(String),
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

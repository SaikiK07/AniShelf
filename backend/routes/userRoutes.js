const express = require("express");
const mongoose = require("mongoose");
const User = require("../models/User");
const Anime = require("../models/Anime");
const Episode = require("../models/Episode");
const { protect } = require("../middleware/auth");
const { asyncHandler } = require("../utils/helpers");

const router = express.Router();

router.use(protect);

const ANIME_FIELDS =
  "title slug posterUrl bannerUrl rating releaseYear status type totalEpisodes genres studio";

function sortHistory(history) {
  return [...history].sort(
    (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
  );
}

// GET /api/users/watchlist
router.get(
  "/watchlist",
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).populate({
      path: "watchlist",
      select: ANIME_FIELDS,
    });

    res.json({ results: user.watchlist.filter(Boolean) });
  })
);

// POST /api/users/watchlist/:animeId
router.post(
  "/watchlist/:animeId",
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.animeId)) {
      return res.status(400).json({ message: "Invalid anime ID" });
    }

    const anime = await Anime.findById(req.params.animeId).select("_id");
    if (!anime) {
      return res.status(404).json({ message: "Anime not found" });
    }

    const user = await User.findById(req.user._id);
    const index = user.watchlist.findIndex((id) => id.equals(anime._id));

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
  })
);

// GET /api/users/history
router.get(
  "/history",
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id)
      .populate({ path: "history.anime", select: ANIME_FIELDS })
      .populate({
        path: "history.episode",
        select: "season episodeNumber title thumbnailUrl durationMinutes",
      });

    const results = sortHistory(user.history)
      .filter((entry) => entry.anime && entry.episode)
      .map((entry) => ({
        anime: entry.anime,
        episode: entry.episode,
        progress: entry.progress,
        duration: entry.duration,
        completed: entry.completed,
        updatedAt: entry.updatedAt,
        percent:
          entry.duration > 0
            ? Math.min(Math.round((entry.progress / entry.duration) * 100), 100)
            : 0,
      }));

    res.json({ results });
  })
);

// GET /api/users/continue-watching
router.get(
  "/continue-watching",
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id)
      .populate({ path: "history.anime", select: ANIME_FIELDS })
      .populate({
        path: "history.episode",
        select: "season episodeNumber title thumbnailUrl durationMinutes",
      });

    const results = sortHistory(user.history)
      .filter(
        (entry) =>
          entry.anime &&
          entry.episode &&
          !entry.completed &&
          entry.progress > 0
      )
      .slice(0, 20)
      .map((entry) => ({
        anime: entry.anime,
        episode: entry.episode,
        progress: entry.progress,
        duration: entry.duration,
        percent:
          entry.duration > 0
            ? Math.min(Math.round((entry.progress / entry.duration) * 100), 100)
            : 0,
        updatedAt: entry.updatedAt,
      }));

    res.json({ results });
  })
);

// POST /api/users/history
router.post(
  "/history",
  asyncHandler(async (req, res) => {
    const { animeId, episodeId } = req.body;
    const progress = Math.max(Number(req.body.progress) || 0, 0);
    const duration = Math.max(Number(req.body.duration) || 0, 0);

    if (
      !mongoose.isValidObjectId(animeId) ||
      !mongoose.isValidObjectId(episodeId)
    ) {
      return res
        .status(400)
        .json({ message: "A valid anime and episode are required" });
    }

    const episode = await Episode.findOne({
      _id: episodeId,
      anime: animeId,
    }).select("_id");

    if (!episode) {
      return res.status(404).json({ message: "Episode not found" });
    }

    const user = await User.findById(req.user._id);
    const index = user.history.findIndex(
      (entry) => String(entry.episode) === String(episodeId)
    );

    const completed = duration > 0 && progress >= duration * 0.92;
    const entry = {
      anime: animeId,
      episode: episodeId,
      progress,
      duration,
      completed,
      updatedAt: new Date(),
    };

    if (index >= 0) {
      user.history[index] = entry;
    } else {
      user.history.push(entry);
    }

    if (user.history.length > 200) {
      user.history.sort(
        (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
      );
      user.history = user.history.slice(0, 200);
    }

    user.markModified("history");
    await user.save();

    res.json({ entry, completed });
  })
);

// DELETE /api/users/history/:animeId
router.delete(
  "/history/:animeId",
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.animeId)) {
      return res.status(400).json({ message: "Invalid anime ID" });
    }

    const user = await User.findById(req.user._id);
    user.history = user.history.filter(
      (entry) => String(entry.anime) !== String(req.params.animeId)
    );

    await user.save();
    res.json({ message: "Removed from history" });
  })
);

// GET /api/users/stats
router.get(
  "/stats",
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).select("watchlist history");

    const completedEpisodes = user.history.filter(
      (entry) => entry.completed
    ).length;
    const secondsWatched = user.history.reduce(
      (total, entry) => total + (entry.progress || 0),
      0
    );

    res.json({
      watchlist: user.watchlist.length,
      episodesStarted: user.history.length,
      episodesCompleted: completedEpisodes,
      minutesWatched: Math.round(secondsWatched / 60),
    });
  })
);

module.exports = router;

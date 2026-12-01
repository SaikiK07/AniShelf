const express = require("express");
const Episode = require("../models/Episode");
const Anime = require("../models/Anime");
const Comment = require("../models/Comment");
const User = require("../models/User");
const { protect, adminOnly } = require("../middleware/auth");
const { asyncHandler } = require("../utils/helpers");

const router = express.Router();

async function syncEpisodeCount(animeId) {
  const count = await Episode.countDocuments({ anime: animeId });
  await Anime.findByIdAndUpdate(animeId, { totalEpisodes: count });
}

// GET /api/episodes/:id
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const episode = await Episode.findById(req.params.id);

    if (!episode) {
      return res.status(404).json({ message: "Episode not found" });
    }

    const anime = await Anime.findById(episode.anime);
    if (!anime) {
      return res.status(404).json({ message: "Anime not found" });
    }

    const ordered = await Episode.find({ anime: anime._id })
      .sort({ season: 1, episodeNumber: 1 })
      .select("_id season episodeNumber title thumbnailUrl durationMinutes");

    const index = ordered.findIndex((item) => item._id.equals(episode._id));

    res.json({
      episode,
      anime,
      prev: index > 0 ? ordered[index - 1] : null,
      next:
        index >= 0 && index < ordered.length - 1 ? ordered[index + 1] : null,
    });
  })
);

// POST /api/episodes/:id/view
router.post(
  "/:id/view",
  asyncHandler(async (req, res) => {
    const episode = await Episode.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    ).select("anime views");

    if (!episode) {
      return res.status(404).json({ message: "Episode not found" });
    }

    await Anime.findByIdAndUpdate(episode.anime, { $inc: { views: 1 } });

    res.json({ views: episode.views });
  })
);

// PUT /api/episodes/:id (admin)
router.put(
  "/:id",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const episode = await Episode.findById(req.params.id);

    if (!episode) {
      return res.status(404).json({ message: "Episode not found" });
    }

    const nextSeason =
      req.body.season !== undefined ? Number(req.body.season) : episode.season;
    const nextNumber =
      req.body.episodeNumber !== undefined
        ? Number(req.body.episodeNumber)
        : episode.episodeNumber;

    if (!Number.isInteger(nextSeason) || nextSeason < 1) {
      return res.status(400).json({ message: "Season must be 1 or higher" });
    }

    if (!Number.isInteger(nextNumber) || nextNumber < 1) {
      return res
        .status(400)
        .json({ message: "Episode number must be a whole number above 0" });
    }

    const duplicate = await Episode.exists({
      _id: { $ne: episode._id },
      anime: episode.anime,
      season: nextSeason,
      episodeNumber: nextNumber,
    });

    if (duplicate) {
      return res.status(409).json({
        message: `Season ${nextSeason} episode ${nextNumber} already exists`,
      });
    }

    const fields = [
      "title",
      "synopsis",
      "videoUrl",
      "thumbnailUrl",
      "filler",
    ];

    for (const field of fields) {
      if (req.body[field] !== undefined) {
        episode[field] = req.body[field];
      }
    }

    if (req.body.durationMinutes !== undefined) {
      episode.durationMinutes = Math.max(
        Number(req.body.durationMinutes) || 1,
        1
      );
    }

    if (req.body.airedAt !== undefined) {
      episode.airedAt = req.body.airedAt || undefined;
    }

    episode.season = nextSeason;
    episode.episodeNumber = nextNumber;

    await episode.save();
    res.json({ episode });
  })
);

// DELETE /api/episodes/:id (admin)
router.delete(
  "/:id",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const episode = await Episode.findByIdAndDelete(req.params.id);

    if (!episode) {
      return res.status(404).json({ message: "Episode not found" });
    }

    await Promise.all([
      syncEpisodeCount(episode.anime),
      Comment.deleteMany({ episode: episode._id }),
      User.updateMany(
        {},
        { $pull: { history: { episode: episode._id } } }
      ),
    ]);

    res.json({ message: "Episode deleted successfully" });
  })
);

module.exports = router;

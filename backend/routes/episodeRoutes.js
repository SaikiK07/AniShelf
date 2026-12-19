const express = require("express");
const Episode = require("../models/Episode");
const Anime = require("../models/Anime");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

// GET /api/episodes/:id
// Returns one episode plus the previous and next episode of the same anime.
router.get("/:id", async (req, res, next) => {
  try {
    const episode = await Episode.findById(req.params.id);

    if (!episode) {
      return res.status(404).json({ message: "Episode not found" });
    }

    const anime = await Anime.findById(episode.anime);
    if (!anime) {
      return res.status(404).json({ message: "Anime not found" });
    }

    // All episodes of this anime in watch order.
    const ordered = await Episode.find({ anime: anime._id })
      .sort({ episodeNumber: 1 })
      .select("_id episodeNumber title thumbnailUrl durationMinutes");

    let index = -1;
    for (let i = 0; i < ordered.length; i += 1) {
      if (ordered[i]._id.equals(episode._id)) {
        index = i;
        break;
      }
    }

    const prev = index > 0 ? ordered[index - 1] : null;
    const next =
      index >= 0 && index < ordered.length - 1 ? ordered[index + 1] : null;

    res.json({ episode, anime, prev, next });
  } catch (error) {
    next(error);
  }
});

// PUT /api/episodes/:id (admin only)
// Updates an episode.
router.put("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const episode = await Episode.findById(req.params.id);

    if (!episode) {
      return res.status(404).json({ message: "Episode not found" });
    }

    const nextNumber =
      req.body.episodeNumber !== undefined
        ? Number(req.body.episodeNumber)
        : episode.episodeNumber;

    if (!Number.isInteger(nextNumber) || nextNumber < 1) {
      return res
        .status(400)
        .json({ message: "Episode number must be a whole number above 0" });
    }

    // Check that no other episode of this anime uses the same number.
    const duplicate = await Episode.findOne({
      _id: { $ne: episode._id },
      anime: episode.anime,
      episodeNumber: nextNumber,
    });

    if (duplicate) {
      return res
        .status(409)
        .json({ message: `Episode ${nextNumber} already exists` });
    }

    const fields = ["title", "videoUrl", "thumbnailUrl"];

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

    episode.episodeNumber = nextNumber;

    await episode.save();
    res.json({ episode });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/episodes/:id (admin only)
// Deletes an episode and updates the anime's episode count.
router.delete("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const episode = await Episode.findByIdAndDelete(req.params.id);

    if (!episode) {
      return res.status(404).json({ message: "Episode not found" });
    }

    const count = await Episode.countDocuments({ anime: episode.anime });
    await Anime.findByIdAndUpdate(episode.anime, { totalEpisodes: count });

    res.json({ message: "Episode deleted successfully" });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

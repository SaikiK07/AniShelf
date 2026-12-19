const express = require("express");
const mongoose = require("mongoose");
const Anime = require("../models/Anime");
const Episode = require("../models/Episode");
const Comment = require("../models/Comment");
const User = require("../models/User");
const { protect, adminOnly } = require("../middleware/auth");
const { uniqueSlug } = require("../utils/helpers");

const router = express.Router();

const STATUSES = ["airing", "completed", "upcoming"];
const TYPES = ["TV", "Movie", "OVA", "ONA", "Special"];

// Turns "Action, Fantasy" or ["Action", "Fantasy"] into a clean array.
function normalizeGenres(value) {
  let list = [];

  if (Array.isArray(value)) {
    list = value;
  } else if (typeof value === "string") {
    list = value.split(",");
  }

  const cleaned = [];
  for (const item of list) {
    const name = String(item).trim();
    if (name && !cleaned.includes(name)) {
      cleaned.push(name);
    }
  }

  return cleaned;
}

// GET /api/anime
// Lists anime. Supports search, genre, status and type filters.
router.get("/", async (req, res, next) => {
  try {
    const { search, genre, status, type } = req.query;
    const filter = {};

    if (search) {
      // Escape regex symbols so the user's text is matched literally.
      const safeSearch = String(search)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(safeSearch, "i");

      filter.$or = [
        { title: regex },
        { synopsis: regex },
        { studio: regex },
      ];
    }

    if (genre) {
      filter.genres = String(genre).trim();
    }

    if (status && STATUSES.includes(status)) {
      filter.status = status;
    }

    if (type && TYPES.includes(type)) {
      filter.type = type;
    }

    const results = await Anime.find(filter).sort({ createdAt: -1 });
    res.json({ results });
  } catch (error) {
    next(error);
  }
});

// GET /api/anime/genres
// Returns the list of genres that are currently used by at least one anime.
router.get("/genres", async (req, res, next) => {
  try {
    const allAnime = await Anime.find().select("genres");
    const names = new Set();

    for (const anime of allAnime) {
      for (const genre of anime.genres) {
        names.add(genre);
      }
    }

    res.json({ results: [...names].sort() });
  } catch (error) {
    next(error);
  }
});

// GET /api/anime/:animeId/episodes
// Lists all episodes of one anime in watch order.
router.get("/:animeId/episodes", async (req, res, next) => {
  try {
    const anime = await Anime.findById(req.params.animeId);
    if (!anime) {
      return res.status(404).json({ message: "Anime not found" });
    }

    const results = await Episode.find({ anime: anime._id }).sort({
      episodeNumber: 1,
    });

    res.json({ results });
  } catch (error) {
    next(error);
  }
});

// GET /api/anime/:identifier
// Finds one anime by its slug or id and includes its episodes.
router.get("/:identifier", async (req, res, next) => {
  try {
    const { identifier } = req.params;

    let anime;
    if (mongoose.isValidObjectId(identifier)) {
      anime = await Anime.findById(identifier);
    } else {
      anime = await Anime.findOne({ slug: identifier.toLowerCase() });
    }

    if (!anime) {
      return res.status(404).json({ message: "Anime not found" });
    }

    const episodes = await Episode.find({ anime: anime._id }).sort({
      episodeNumber: 1,
    });

    res.json({ anime, episodes });
  } catch (error) {
    next(error);
  }
});

// POST /api/anime (admin only)
// Creates a new anime.
router.post("/", protect, adminOnly, async (req, res, next) => {
  try {
    const {
      title,
      synopsis,
      genres,
      releaseYear,
      status,
      type,
      studio,
      posterUrl,
      rating,
    } = req.body;

    if (!title || !String(title).trim()) {
      return res.status(400).json({ message: "Title is required" });
    }

    const normalizedGenres = normalizeGenres(genres);
    if (normalizedGenres.length === 0) {
      return res
        .status(400)
        .json({ message: "At least one genre is required" });
    }

    if (status && !STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    if (type && !TYPES.includes(type)) {
      return res.status(400).json({ message: "Invalid type" });
    }

    if (releaseYear !== undefined && releaseYear !== "") {
      const parsed = Number(releaseYear);
      if (!Number.isInteger(parsed) || parsed < 1900 || parsed > 2100) {
        return res
          .status(400)
          .json({ message: "Release year must be between 1900 and 2100" });
      }
    }

    const anime = await Anime.create({
      title: String(title).trim(),
      slug: await uniqueSlug(Anime, title),
      synopsis: synopsis || "",
      genres: normalizedGenres,
      releaseYear: releaseYear ? Number(releaseYear) : undefined,
      status: status || "upcoming",
      type: type || "TV",
      studio: studio || "",
      posterUrl: posterUrl || "",
      rating: Math.min(Math.max(Number(rating) || 0, 0), 10),
      totalEpisodes: 0,
    });

    res.status(201).json({ anime });
  } catch (error) {
    next(error);
  }
});

// PUT /api/anime/:id (admin only)
// Updates an existing anime.
router.put("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const anime = await Anime.findById(req.params.id);

    if (!anime) {
      return res.status(404).json({ message: "Anime not found" });
    }

    const fields = [
      "title",
      "synopsis",
      "status",
      "type",
      "studio",
      "posterUrl",
    ];

    for (const field of fields) {
      if (req.body[field] !== undefined) {
        anime[field] = req.body[field];
      }
    }

    if (req.body.genres !== undefined) {
      const genres = normalizeGenres(req.body.genres);
      if (genres.length === 0) {
        return res
          .status(400)
          .json({ message: "At least one genre is required" });
      }
      anime.genres = genres;
    }

    if (req.body.status !== undefined && !STATUSES.includes(req.body.status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    if (req.body.type !== undefined && !TYPES.includes(req.body.type)) {
      return res.status(400).json({ message: "Invalid type" });
    }

    if (req.body.rating !== undefined) {
      const rating = Number(req.body.rating);
      if (Number.isFinite(rating)) {
        anime.rating = Math.min(Math.max(rating, 0), 10);
      }
    }

    if (req.body.releaseYear !== undefined) {
      if (req.body.releaseYear === "" || req.body.releaseYear === null) {
        anime.releaseYear = undefined;
      } else {
        const parsed = Number(req.body.releaseYear);
        if (!Number.isInteger(parsed) || parsed < 1900 || parsed > 2100) {
          return res
            .status(400)
            .json({ message: "Release year must be between 1900 and 2100" });
        }
        anime.releaseYear = parsed;
      }
    }

    await anime.save();
    res.json({ anime });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/anime/:id (admin only)
// Deletes the anime and everything connected to it.
router.delete("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const anime = await Anime.findByIdAndDelete(req.params.id);

    if (!anime) {
      return res.status(404).json({ message: "Anime not found" });
    }

    await Episode.deleteMany({ anime: anime._id });
    await Comment.deleteMany({ anime: anime._id });
    await User.updateMany(
      { watchlist: anime._id },
      {
        $pull: { watchlist: anime._id },
        $unset: { [`watchStatuses.${anime._id}`]: 1 },
      }
    );

    res.json({ message: "Anime deleted successfully" });
  } catch (error) {
    next(error);
  }
});

// POST /api/anime/:animeId/episodes (admin only)
// Adds one episode to an anime.
router.post("/:animeId/episodes", protect, adminOnly, async (req, res, next) => {
  try {
    const anime = await Anime.findById(req.params.animeId);
    if (!anime) {
      return res.status(404).json({ message: "Anime not found" });
    }

    const episodeNumber = Number(req.body.episodeNumber);
    const title = String(req.body.title || "").trim();

    if (!Number.isInteger(episodeNumber) || episodeNumber < 1) {
      return res
        .status(400)
        .json({ message: "Episode number must be a whole number above 0" });
    }

    if (!title) {
      return res.status(400).json({ message: "Episode title is required" });
    }

    const duplicate = await Episode.findOne({
      anime: anime._id,
      episodeNumber,
    });

    if (duplicate) {
      return res
        .status(409)
        .json({ message: `Episode ${episodeNumber} already exists` });
    }

    const episode = await Episode.create({
      anime: anime._id,
      episodeNumber,
      title,
      durationMinutes: Math.max(Number(req.body.durationMinutes) || 24, 1),
      videoUrl: req.body.videoUrl || "",
      thumbnailUrl: req.body.thumbnailUrl || "",
      airedAt: req.body.airedAt || undefined,
    });

    anime.totalEpisodes = await Episode.countDocuments({ anime: anime._id });
    await anime.save();

    res.status(201).json({ episode });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

const express = require("express");
const mongoose = require("mongoose");
const Anime = require("../models/Anime");
const Episode = require("../models/Episode");
const Comment = require("../models/Comment");
const User = require("../models/User");
const { protect, adminOnly } = require("../middleware/auth");
const {
  asyncHandler,
  escapeRegex,
  parsePagination,
  uniqueSlug,
  clampNumber,
} = require("../utils/helpers");

const router = express.Router();

const STATUSES = ["airing", "completed", "upcoming"];
const TYPES = ["TV", "Movie", "OVA", "ONA", "Special"];

function normalizeGenres(value) {
  if (Array.isArray(value)) {
    return [...new Set(value.map((item) => String(item).trim()).filter(Boolean))];
  }

  if (typeof value === "string") {
    return [
      ...new Set(
        value
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
      ),
    ];
  }

  return [];
}

async function syncEpisodeCount(animeId) {
  const count = await Episode.countDocuments({ anime: animeId });
  await Anime.findByIdAndUpdate(animeId, { totalEpisodes: count });
  return count;
}

// GET /api/anime
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const {
      search,
      genre,
      status,
      type,
      year,
      featured,
      minRating,
      sort = "latest",
    } = req.query;

    const filter = {};

    if (search) {
      const regex = new RegExp(escapeRegex(String(search).trim()), "i");
      filter.$or = [
        { title: regex },
        { altTitles: regex },
        { synopsis: regex },
        { studio: regex },
      ];
    }

    if (genre) {
      filter.genres = {
        $regex: `^${escapeRegex(String(genre).trim())}$`,
        $options: "i",
      };
    }

    if (status && STATUSES.includes(status)) {
      filter.status = status;
    }

    if (type && TYPES.includes(type)) {
      filter.type = type;
    }

    if (year) {
      const parsedYear = parseInt(year, 10);
      if (Number.isFinite(parsedYear)) filter.releaseYear = parsedYear;
    }

    if (featured === "true") {
      filter.featured = true;
    }

    if (minRating) {
      const parsedRating = Number(minRating);
      if (Number.isFinite(parsedRating)) filter.rating = { $gte: parsedRating };
    }

    const sortMap = {
      latest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      popular: { views: -1 },
      rating: { rating: -1 },
      title: { title: 1 },
      year: { releaseYear: -1 },
    };

    const { page, limit, skip } = parsePagination(req.query, {
      defaultLimit: 24,
      maxLimit: 100,
    });

    const [results, total] = await Promise.all([
      Anime.find(filter)
        .sort(sortMap[sort] || sortMap.latest)
        .skip(skip)
        .limit(limit),
      Anime.countDocuments(filter),
    ]);

    res.json({
      page,
      limit,
      total,
      totalPages: Math.max(Math.ceil(total / limit), 1),
      results,
    });
  })
);

// GET /api/anime/genres
router.get(
  "/genres",
  asyncHandler(async (_req, res) => {
    const results = await Anime.aggregate([
      { $unwind: "$genres" },
      { $group: { _id: "$genres", count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
      { $project: { _id: 0, name: "$_id", count: 1 } },
    ]);

    res.json({ results });
  })
);

// GET /api/anime/featured
router.get(
  "/featured",
  asyncHandler(async (_req, res) => {
    let results = await Anime.find({ featured: true })
      .sort({ rating: -1, views: -1 })
      .limit(6);

    if (results.length === 0) {
      results = await Anime.find().sort({ rating: -1, views: -1 }).limit(6);
    }

    res.json({ results });
  })
);

// GET /api/anime/latest-episodes
router.get(
  "/latest-episodes",
  asyncHandler(async (req, res) => {
    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 8, 1),
      30
    );

    const results = await Episode.find({ videoUrl: { $ne: "" } })
      .sort({ airedAt: -1, createdAt: -1 })
      .limit(limit)
      .populate(
        "anime",
        "title slug posterUrl bannerUrl status type releaseYear rating"
      )
      .lean();

    res.json({ results: results.filter((episode) => episode.anime) });
  })
);

// GET /api/anime/:identifier (id or slug)
router.get(
  "/:identifier",
  asyncHandler(async (req, res) => {
    const { identifier } = req.params;

    const query = mongoose.isValidObjectId(identifier)
      ? { _id: identifier }
      : { slug: identifier.toLowerCase() };

    const anime = await Anime.findOneAndUpdate(
      query,
      { $inc: { views: 1 } },
      { returnDocument: "after" }
    );

    if (!anime) {
      return res.status(404).json({ message: "Anime not found" });
    }

    const [episodeCount, related] = await Promise.all([
      Episode.countDocuments({ anime: anime._id }),
      Anime.find({
        _id: { $ne: anime._id },
        genres: { $in: anime.genres },
      })
        .sort({ rating: -1, views: -1 })
        .limit(6),
    ]);

    res.json({ anime, related, episodeCount });
  })
);

// POST /api/anime (admin)
router.post(
  "/",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const {
      title,
      altTitles,
      synopsis,
      genres,
      releaseYear,
      season,
      status,
      type,
      studio,
      posterUrl,
      bannerUrl,
      trailerUrl,
      rating,
      featured,
    } = req.body;

    if (!title || !String(title).trim()) {
      return res.status(400).json({ message: "Title is required" });
    }

    const normalizedGenres = normalizeGenres(genres);
    if (normalizedGenres.length === 0) {
      return res.status(400).json({ message: "At least one genre is required" });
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
      slug: await uniqueSlug(Anime, req.body.slug || title),
      altTitles: Array.isArray(altTitles) ? altTitles : [],
      synopsis: synopsis || "",
      genres: normalizedGenres,
      releaseYear: releaseYear ? Number(releaseYear) : undefined,
      season: season || "",
      status: status || "upcoming",
      type: type || "TV",
      studio: studio || "",
      posterUrl: posterUrl || "",
      bannerUrl: bannerUrl || "",
      trailerUrl: trailerUrl || "",
      rating: clampNumber(rating, 0, 10, 0),
      featured: Boolean(featured),
      totalEpisodes: 0,
    });

    res.status(201).json({ anime });
  })
);

// PUT /api/anime/:id (admin)
router.put(
  "/:id",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const anime = await Anime.findById(req.params.id);

    if (!anime) {
      return res.status(404).json({ message: "Anime not found" });
    }

    const fields = [
      "title",
      "altTitles",
      "synopsis",
      "releaseYear",
      "season",
      "status",
      "type",
      "studio",
      "posterUrl",
      "bannerUrl",
      "trailerUrl",
      "featured",
    ];

    for (const field of fields) {
      if (req.body[field] !== undefined) {
        anime[field] = req.body[field];
      }
    }

    if (req.body.genres !== undefined) {
      const genres = normalizeGenres(req.body.genres);
      if (genres.length === 0) {
        return res.status(400).json({ message: "At least one genre is required" });
      }
      anime.genres = genres;
    }

    if (req.body.rating !== undefined) {
      anime.rating = clampNumber(req.body.rating, 0, 10, anime.rating);
    }

    if (req.body.releaseYear !== undefined) {
      const parsed = Number(req.body.releaseYear);
      anime.releaseYear = Number.isInteger(parsed) ? parsed : undefined;
    }

    if (req.body.slug) {
      anime.slug = await uniqueSlug(Anime, req.body.slug, anime._id);
    }

    await anime.save();
    res.json({ anime });
  })
);

// DELETE /api/anime/:id (admin)
router.delete(
  "/:id",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const anime = await Anime.findByIdAndDelete(req.params.id);

    if (!anime) {
      return res.status(404).json({ message: "Anime not found" });
    }

    await Promise.all([
      Episode.deleteMany({ anime: anime._id }),
      Comment.deleteMany({ anime: anime._id }),
      User.updateMany(
        {},
        {
          $pull: {
            watchlist: anime._id,
            history: { anime: anime._id },
          },
        }
      ),
    ]);

    res.json({ message: "Anime deleted successfully" });
  })
);

// POST /api/anime/:animeId/episodes (admin)
router.post(
  "/:animeId/episodes",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const anime = await Anime.findById(req.params.animeId);
    if (!anime) {
      return res.status(404).json({ message: "Anime not found" });
    }

    const episodeNumber = Number(req.body.episodeNumber);
    const season = Number(req.body.season) || 1;
    const title = String(req.body.title || "").trim();

    if (!Number.isInteger(episodeNumber) || episodeNumber < 1) {
      return res
        .status(400)
        .json({ message: "Episode number must be a whole number above 0" });
    }

    if (!title) {
      return res.status(400).json({ message: "Episode title is required" });
    }

    const duplicate = await Episode.exists({
      anime: anime._id,
      season,
      episodeNumber,
    });

    if (duplicate) {
      return res.status(409).json({
        message: `Season ${season} episode ${episodeNumber} already exists`,
      });
    }

    const episode = await Episode.create({
      anime: anime._id,
      season,
      episodeNumber,
      title,
      synopsis: req.body.synopsis || "",
      durationMinutes: Math.max(Number(req.body.durationMinutes) || 24, 1),
      videoUrl: req.body.videoUrl || "",
      thumbnailUrl: req.body.thumbnailUrl || "",
      airedAt: req.body.airedAt || undefined,
      filler: Boolean(req.body.filler),
    });

    const totalEpisodes = await syncEpisodeCount(anime._id);

    res.status(201).json({ episode, totalEpisodes });
  })
);

// GET /api/anime/:animeId/episodes
router.get(
  "/:animeId/episodes",
  asyncHandler(async (req, res) => {
    const anime = await Anime.findById(req.params.animeId).select(
      "title slug posterUrl bannerUrl totalEpisodes"
    );

    if (!anime) {
      return res.status(404).json({ message: "Anime not found" });
    }

    const results = await Episode.find({ anime: anime._id }).sort({
      season: 1,
      episodeNumber: 1,
    });

    res.json({ results, anime });
  })
);

module.exports = router;

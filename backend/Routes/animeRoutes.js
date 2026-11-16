const express = require("express");
const Anime = require("../models/Anime");
const Episode = require("../models/Episode");
const router = express.Router();

// GET /api/anime?search=naruto&genre=action&status=completed&page=1&limit=10
router.get("/", async (req, res) => {
  try {
    const { search, genre, status } = req.query;
    const filter = {};

    if (search) {
      filter.title = { $regex: search, $options: "i" };
    }

    if (genre) {
      filter.genres = { $regex: genre, $options: "i" };
    }

    if (status) {
      filter.status = status;
    }

    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 10, 1),
      50
    );
    const skip = (page - 1) * limit;

    const [animeList, total] = await Promise.all([
      Anime.find(filter).sort({ title: 1 }).skip(skip).limit(limit),
      Anime.countDocuments(filter),
    ]);

    res.json({
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      results: animeList,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch anime" });
  }
});

// GET /api/anime/:id
router.get("/:id", async (req, res) => {
  try {
    const anime = await Anime.findById(req.params.id);

    if (!anime) {
      return res.status(404).json({ message: "Anime not found" });
    }

    res.json(anime);
  } catch (error) {
    res.status(400).json({ message: "Invalid anime ID" });
  }
});

// POST /api/anime
router.post("/", async (req, res) => {
  try {
    const { title, genres, releaseYear, status } = req.body;

    if (!title || !genres || !Array.isArray(genres)) {
      return res.status(400).json({
        message: "Title and a genres array are required",
      });
    }

    const validStatuses = ["airing", "completed", "upcoming"];

    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        message: "Status must be airing, completed, or upcoming",
      });
    }

    if (
      releaseYear !== undefined &&
      (!Number.isInteger(releaseYear) || releaseYear < 1900 || releaseYear > 2100)
    ) {
      return res.status(400).json({
        message: "Release year must be a whole number between 1900 and 2100",
      });
    }

    const anime = await Anime.create({
      ...req.body,
      title: title.trim(),
      status: status || "upcoming",
    });

    res.status(201).json(anime);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT /api/anime/:id
router.put("/:id", async (req, res) => {
  try {
    const anime = await Anime.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!anime) {
      return res.status(404).json({ message: "Anime not found" });
    }

    res.json(anime);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE /api/anime/:id
router.delete("/:id", async (req, res) => {
  try {
    const anime = await Anime.findByIdAndDelete(req.params.id);

    if (!anime) {
      return res.status(404).json({ message: "Anime not found" });
    }

    res.json({ message: "Anime deleted successfully" });
  } catch (error) {
    res.status(400).json({ message: "Invalid anime ID" });
  }
});


//EPISODES

// POST /api/anime/:animeId/episodes
router.post("/:animeId/episodes", async (req, res) => {
  try {
    const anime = await Anime.findById(req.params.animeId);

    if (!anime) {
      return res.status(404).json({ message: "Anime not found" });
    }

    const episode = await Episode.create({
      ...req.body,
      anime: anime._id,
    });

    res.status(201).json(episode);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// GET /api/anime/:animeId/episodes
router.get("/:animeId/episodes", async (req, res) => {
  try {
    const anime = await Anime.findById(req.params.animeId);

    if (!anime) {
      return res.status(404).json({ message: "Anime not found" });
    }

    const episodes = await Episode.find({ anime: anime._id })
      .sort({ episodeNumber: 1 });

    res.json(episodes);
  } catch (error) {
    res.status(400).json({ message: "Invalid anime ID" });
  }
});


module.exports = router;
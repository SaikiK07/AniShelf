const express = require("express");
const Anime = require("../models/Anime");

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
    const anime = await Anime.create(req.body);
    res.status(201).json(anime);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
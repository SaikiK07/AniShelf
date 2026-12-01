const express = require("express");
const mongoose = require("mongoose");
const Comment = require("../models/Comment");
const Anime = require("../models/Anime");
const Episode = require("../models/Episode");
const { protect } = require("../middleware/auth");
const { asyncHandler, parsePagination } = require("../utils/helpers");

const router = express.Router();

// GET /api/comments?animeId=...&episodeId=...&page=1&limit=20
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { animeId, episodeId } = req.query;

    if (!mongoose.isValidObjectId(animeId)) {
      return res.status(400).json({ message: "A valid animeId is required" });
    }

    const filter = { anime: animeId };
    if (episodeId) {
      if (!mongoose.isValidObjectId(episodeId)) {
        return res.status(400).json({ message: "Invalid episodeId" });
      }
      filter.episode = episodeId;
    }

    const { page, limit, skip } = parsePagination(req.query, {
      defaultLimit: 20,
      maxLimit: 100,
    });

    const [results, total] = await Promise.all([
      Comment.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("user", "username avatarUrl role")
        .populate("episode", "season episodeNumber title"),
      Comment.countDocuments(filter),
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

// POST /api/comments
router.post(
  "/",
  protect,
  asyncHandler(async (req, res) => {
    const { animeId, episodeId } = req.body;
    const content = String(req.body.content || "").trim();

    if (!mongoose.isValidObjectId(animeId)) {
      return res.status(400).json({ message: "A valid animeId is required" });
    }

    if (!content) {
      return res.status(400).json({ message: "Comment cannot be empty" });
    }

    if (content.length > 1000) {
      return res
        .status(400)
        .json({ message: "Comment cannot be longer than 1000 characters" });
    }

    const anime = await Anime.exists({ _id: animeId });
    if (!anime) {
      return res.status(404).json({ message: "Anime not found" });
    }

    if (episodeId) {
      if (!mongoose.isValidObjectId(episodeId)) {
        return res.status(400).json({ message: "Invalid episodeId" });
      }

      const episode = await Episode.exists({ _id: episodeId, anime: animeId });
      if (!episode) {
        return res.status(404).json({ message: "Episode not found" });
      }
    }

    const comment = await Comment.create({
      anime: animeId,
      episode: episodeId || null,
      user: req.user._id,
      content,
    });

    await comment.populate("user", "username avatarUrl role");

    res.status(201).json({ comment });
  })
);

// DELETE /api/comments/:id
router.delete(
  "/:id",
  protect,
  asyncHandler(async (req, res) => {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    const isOwner = comment.user.equals(req.user._id);
    if (!isOwner && req.user.role !== "admin") {
      return res
        .status(403)
        .json({ message: "You can only delete your own comments" });
    }

    await comment.deleteOne();
    res.json({ message: "Comment deleted" });
  })
);

// POST /api/comments/:id/like
router.post(
  "/:id/like",
  protect,
  asyncHandler(async (req, res) => {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    const index = comment.likes.findIndex((id) => id.equals(req.user._id));
    if (index >= 0) {
      comment.likes.splice(index, 1);
    } else {
      comment.likes.push(req.user._id);
    }

    await comment.save();

    res.json({
      liked: index < 0,
      likes: comment.likes.length,
    });
  })
);

module.exports = router;

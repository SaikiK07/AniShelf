const express = require("express");
const mongoose = require("mongoose");
const Comment = require("../models/Comment");
const Anime = require("../models/Anime");
const { protect } = require("../middleware/auth");

const router = express.Router();

// GET /api/comments?animeId=...
// Returns all comments for one anime, newest first.
router.get("/", async (req, res, next) => {
  try {
    const { animeId } = req.query;

    if (!mongoose.isValidObjectId(animeId)) {
      return res.status(400).json({ message: "A valid animeId is required" });
    }

    const results = await Comment.find({ anime: animeId })
      .sort({ createdAt: -1 })
      .populate("user", "username role");

    res.json({ results });
  } catch (error) {
    next(error);
  }
});

// POST /api/comments
// Adds a comment on an anime as the logged-in user.
router.post("/", protect, async (req, res, next) => {
  try {
    const { animeId } = req.body;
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

    const anime = await Anime.findById(animeId);
    if (!anime) {
      return res.status(404).json({ message: "Anime not found" });
    }

    const comment = await Comment.create({
      anime: animeId,
      user: req.user._id,
      content,
    });

    // Attach the author's username and role for the response.
    await comment.populate("user", "username role");

    res.status(201).json({ comment });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/comments/:id
// The comment owner or an admin can delete a comment.
router.delete("/:id", protect, async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    const isOwner = comment.user.equals(req.user._id);
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res
        .status(403)
        .json({ message: "You can only delete your own comments" });
    }

    await comment.deleteOne();
    res.json({ message: "Comment deleted" });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

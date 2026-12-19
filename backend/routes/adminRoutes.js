const express = require("express");
const mongoose = require("mongoose");
const Anime = require("../models/Anime");
const Episode = require("../models/Episode");
const User = require("../models/User");
const Comment = require("../models/Comment");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

// Every admin route requires a logged-in admin.
router.use(protect, adminOnly);

// GET /api/admin/stats
// Simple counts shown at the top of the admin page.
router.get("/stats", async (req, res, next) => {
  try {
    const anime = await Anime.countDocuments();
    const episodes = await Episode.countDocuments();
    const users = await User.countDocuments();
    const comments = await Comment.countDocuments();

    res.json({ anime, episodes, users, comments });
  } catch (error) {
    next(error);
  }
});

// GET /api/admin/users
// Lists all accounts with the size of their watchlist.
router.get("/users", async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });

    const results = [];
    for (const user of users) {
      results.push({
        _id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        watchlistCount: user.watchlist.length,
      });
    }

    res.json({ results });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/admin/users/:id/role
// Makes a user an admin, or turns an admin back into a normal user.
router.patch("/users/:id/role", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    if (String(req.user._id) === String(req.params.id)) {
      return res
        .status(400)
        .json({ message: "You cannot change your own role" });
    }

    const role = req.body.role;
    if (role !== "user" && role !== "admin") {
      return res.status(400).json({ message: "Role must be user or admin" });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { returnDocument: "after" }
    ).select("username email role createdAt");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ user });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/admin/users/:id
// Deletes a user and their comments.
router.delete("/users/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    if (String(req.user._id) === String(req.params.id)) {
      return res
        .status(400)
        .json({ message: "You cannot delete your own account here" });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await Comment.deleteMany({ user: user._id });

    res.json({ message: "User deleted" });
  } catch (error) {
    next(error);
  }
});

// GET /api/admin/comments
// Latest 100 comments for moderation.
router.get("/comments", async (req, res, next) => {
  try {
    const results = await Comment.find()
      .sort({ createdAt: -1 })
      .limit(100)
      .populate("user", "username")
      .populate("anime", "title slug");

    res.json({ results });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/admin/comments/:id
router.delete("/comments/:id", async (req, res, next) => {
  try {
    const comment = await Comment.findByIdAndDelete(req.params.id);

    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    res.json({ message: "Comment deleted" });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

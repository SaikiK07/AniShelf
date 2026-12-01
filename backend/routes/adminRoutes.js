const express = require("express");
const mongoose = require("mongoose");
const Anime = require("../models/Anime");
const Episode = require("../models/Episode");
const User = require("../models/User");
const Comment = require("../models/Comment");
const { protect, adminOnly } = require("../middleware/auth");
const { asyncHandler } = require("../utils/helpers");

const router = express.Router();

router.use(protect, adminOnly);

// GET /api/admin/stats
router.get(
  "/stats",
  asyncHandler(async (_req, res) => {
    const [
      animeCount,
      episodeCount,
      userCount,
      commentCount,
      viewsAgg,
      topAnime,
      recentUsers,
      recentComments,
    ] = await Promise.all([
      Anime.countDocuments(),
      Episode.countDocuments(),
      User.countDocuments(),
      Comment.countDocuments(),
      Anime.aggregate([{ $group: { _id: null, total: { $sum: "$views" } } }]),
      Anime.find()
        .sort({ views: -1 })
        .limit(5)
        .select("title slug posterUrl views rating"),
      User.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select("username email role avatarUrl createdAt"),
      Comment.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("user", "username avatarUrl")
        .populate("anime", "title slug"),
    ]);

    res.json({
      anime: animeCount,
      episodes: episodeCount,
      users: userCount,
      comments: commentCount,
      views: viewsAgg[0]?.total || 0,
      topAnime,
      recentUsers,
      recentComments,
    });
  })
);

// GET /api/admin/users
router.get(
  "/users",
  asyncHandler(async (_req, res) => {
    const results = await User.aggregate([
      {
        $project: {
          username: 1,
          email: 1,
          role: 1,
          avatarUrl: 1,
          createdAt: 1,
          watchlistCount: { $size: { $ifNull: ["$watchlist", []] } },
          historyCount: { $size: { $ifNull: ["$history", []] } },
        },
      },
      { $sort: { createdAt: -1 } },
    ]);

    res.json({ results });
  })
);

// PATCH /api/admin/users/:id/role
router.patch(
  "/users/:id/role",
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    if (String(req.user._id) === String(req.params.id)) {
      return res
        .status(400)
        .json({ message: "You cannot change your own role" });
    }

    const role = req.body.role;
    if (!["user", "admin"].includes(role)) {
      return res.status(400).json({ message: "Role must be user or admin" });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select("username email role avatarUrl createdAt");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ user });
  })
);

// DELETE /api/admin/users/:id
router.delete(
  "/users/:id",
  asyncHandler(async (req, res) => {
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
  })
);

// GET /api/admin/comments
router.get(
  "/comments",
  asyncHandler(async (_req, res) => {
    const results = await Comment.find()
      .sort({ createdAt: -1 })
      .limit(100)
      .populate("user", "username avatarUrl")
      .populate("anime", "title slug")
      .populate("episode", "season episodeNumber title");

    res.json({ results });
  })
);

// DELETE /api/admin/comments/:id
router.delete(
  "/comments/:id",
  asyncHandler(async (req, res) => {
    const comment = await Comment.findByIdAndDelete(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }
    res.json({ message: "Comment deleted" });
  })
);

module.exports = router;

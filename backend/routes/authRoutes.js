const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { protect } = require("../middleware/auth");
const {
  asyncHandler,
  signToken,
  publicUser,
} = require("../utils/helpers");

const router = express.Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_RE = /^[a-zA-Z0-9_.-]+$/;

router.post(
  "/register",
  asyncHandler(async (req, res) => {
    const username = String(req.body.username || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (username.length < 3 || username.length > 24) {
      return res
        .status(400)
        .json({ message: "Username must be between 3 and 24 characters" });
    }

    if (!USERNAME_RE.test(username)) {
      return res.status(400).json({
        message:
          "Username can only contain letters, numbers, dots, dashes and underscores",
      });
    }

    if (!EMAIL_RE.test(email)) {
      return res.status(400).json({ message: "Please provide a valid email" });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }

    const existing = await User.findOne({
      $or: [{ email }, { username }],
    }).select("email username");

    if (existing) {
      return res.status(409).json({
        message:
          existing.email === email
            ? "An account with that email already exists"
            : "That username is already taken",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ username, email, passwordHash });

    res.status(201).json({
      token: signToken(user),
      user: publicUser(user),
    });
  })
);

router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const identifier = String(
      req.body.identifier || req.body.email || req.body.username || ""
    ).trim();
    const password = String(req.body.password || "");

    if (!identifier || !password) {
      return res
        .status(400)
        .json({ message: "Email/username and password are required" });
    }

    const user = await User.findOne({
      $or: [{ email: identifier.toLowerCase() }, { username: identifier }],
    }).select("+passwordHash");

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    res.json({
      token: signToken(user),
      user: publicUser(user),
    });
  })
);

router.get(
  "/me",
  protect,
  asyncHandler(async (req, res) => {
    res.json({ user: publicUser(req.user) });
  })
);

router.put(
  "/me",
  protect,
  asyncHandler(async (req, res) => {
    const { username, bio, avatarUrl } = req.body;

    if (username !== undefined) {
      const nextUsername = String(username).trim();

      if (nextUsername.length < 3 || nextUsername.length > 24) {
        return res
          .status(400)
          .json({ message: "Username must be between 3 and 24 characters" });
      }

      if (!USERNAME_RE.test(nextUsername)) {
        return res.status(400).json({
          message:
            "Username can only contain letters, numbers, dots, dashes and underscores",
        });
      }

      const taken = await User.exists({
        username: nextUsername,
        _id: { $ne: req.user._id },
      });

      if (taken) {
        return res.status(409).json({ message: "That username is already taken" });
      }

      req.user.username = nextUsername;
    }

    if (bio !== undefined) {
      req.user.bio = String(bio).slice(0, 300);
    }

    if (avatarUrl !== undefined) {
      req.user.avatarUrl = String(avatarUrl).trim().slice(0, 500);
    }

    await req.user.save();
    res.json({ user: publicUser(req.user) });
  })
);

router.put(
  "/password",
  protect,
  asyncHandler(async (req, res) => {
    const currentPassword = String(req.body.currentPassword || "");
    const newPassword = String(req.body.newPassword || "");

    if (newPassword.length < 6) {
      return res
        .status(400)
        .json({ message: "New password must be at least 6 characters" });
    }

    const user = await User.findById(req.user._id).select("+passwordHash");
    const valid = await bcrypt.compare(currentPassword, user.passwordHash);

    if (!valid) {
      return res.status(401).json({ message: "Current password is incorrect" });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    await user.save();

    res.json({ message: "Password updated" });
  })
);

module.exports = router;

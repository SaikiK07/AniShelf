const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { protect } = require("../middleware/auth");
const { createToken, publicUser } = require("../utils/helpers");

const router = express.Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_RE = /^[a-zA-Z0-9_.-]+$/;

// POST /api/auth/register
// Creates a new normal user account and logs the user in.
router.post("/register", async (req, res, next) => {
  try {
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

    // Check if the email or username is already used.
    const existing = await User.findOne({
      $or: [{ email }, { username }],
    });

    if (existing) {
      const message =
        existing.email === email
          ? "An account with that email already exists"
          : "That username is already taken";

      return res.status(409).json({ message });
    }

    // Passwords are never stored in plain text.
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ username, email, passwordHash });

    res.status(201).json({
      token: createToken(user),
      user: publicUser(user),
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/login
// Accepts an email or username plus a password.
router.post("/login", async (req, res, next) => {
  try {
    const identifier = String(
      req.body.identifier || req.body.email || req.body.username || ""
    ).trim();
    const password = String(req.body.password || "");

    if (!identifier || !password) {
      return res
        .status(400)
        .json({ message: "Email/username and password are required" });
    }

    // passwordHash is hidden by default, so we ask for it with +passwordHash.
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
      token: createToken(user),
      user: publicUser(user),
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/auth/me
// Returns the logged-in user's profile.
router.get("/me", protect, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

module.exports = router;

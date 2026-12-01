const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { asyncHandler } = require("../utils/helpers");

function extractToken(req) {
  const header = req.headers.authorization || "";
  if (header.startsWith("Bearer ")) {
    return header.slice(7).trim();
  }
  return null;
}

const protect = asyncHandler(async (req, res, next) => {
  const token = extractToken(req);

  if (!token) {
    return res.status(401).json({ message: "Please sign in to continue" });
  }

  let payload;
  try {
    payload = jwt.verify(
      token,
      process.env.JWT_SECRET || "anishelf-development-secret"
    );
  } catch {
    return res.status(401).json({ message: "Session expired, please sign in again" });
  }

  const user = await User.findById(payload.id);
  if (!user) {
    return res.status(401).json({ message: "Account no longer exists" });
  }

  req.user = user;
  next();
});

const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) return next();

  try {
    const payload = jwt.verify(
      token,
      process.env.JWT_SECRET || "anishelf-development-secret"
    );
    const user = await User.findById(payload.id);
    if (user) req.user = user;
  } catch {
    // Ignore invalid tokens for optional authentication.
  }

  next();
});

function adminOnly(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ message: "Please sign in to continue" });
  }

  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin access required" });
  }

  next();
}

module.exports = { protect, optionalAuth, adminOnly };

const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Runs before protected routes.
// It reads the token from the "Authorization: Bearer <token>" header,
// checks it, loads the matching user, and attaches it to req.user.
async function protect(req, res, next) {
  try {
    const header = req.headers.authorization || "";

    if (!header.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Please sign in to continue" });
    }

    const token = header.slice(7);
    const payload = jwt.verify(
      token,
      process.env.JWT_SECRET || "anishelf-development-secret"
    );

    const user = await User.findById(payload.id);
    if (!user) {
      return res.status(401).json({ message: "Account no longer exists" });
    }

    req.user = user;
    next();
  } catch (error) {
    // Invalid or expired token.
    return res
      .status(401)
      .json({ message: "Session expired, please sign in again" });
  }
}

// Runs after protect. Only admin accounts can continue.
function adminOnly(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ message: "Please sign in to continue" });
  }

  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin access required" });
  }

  next();
}

module.exports = { protect, adminOnly };

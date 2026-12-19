const jwt = require("jsonwebtoken");

// Creates a login token (JWT) that holds the user's id and role.
function createToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    process.env.JWT_SECRET || "anishelf-development-secret",
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

// Returns only the safe user fields that the frontend needs.
// The password hash is never sent to the browser.
function publicUser(user) {
  return {
    id: user._id.toString(),
    username: user.username,
    email: user.email,
    role: user.role,
    watchlist: (user.watchlist || []).map((id) => id.toString()),
    createdAt: user.createdAt,
  };
}

// Turns a title into a URL-friendly slug.
// Example: "Celestial Blade" -> "celestial-blade"
function slugify(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Makes a slug that is not already used by another anime.
// Adds -2, -3, ... when needed.
async function uniqueSlug(Model, title, ignoreId) {
  const base = slugify(title) || "anime";
  let slug = base;
  let number = 1;

  while (true) {
    const query = { slug };
    if (ignoreId) {
      query._id = { $ne: ignoreId };
    }

    const existing = await Model.findOne(query);
    if (!existing) {
      return slug;
    }

    number += 1;
    slug = `${base}-${number}`;
  }
}

module.exports = { createToken, publicUser, slugify, uniqueSlug };

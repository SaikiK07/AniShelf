const jwt = require("jsonwebtoken");

function asyncHandler(fn) {
  return function wrapped(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

function slugify(value = "") {
  return value
    .toString()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

function escapeRegex(value = "") {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function signToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    process.env.JWT_SECRET || "anishelf-development-secret",
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

function publicUser(user) {
  if (!user) return null;
  const doc = typeof user.toObject === "function" ? user.toObject() : user;

  return {
    id: String(doc._id || doc.id),
    username: doc.username,
    email: doc.email,
    role: doc.role,
    avatarUrl: doc.avatarUrl || "",
    bio: doc.bio || "",
    watchlist: (doc.watchlist || []).map((item) =>
      typeof item === "object" && item !== null
        ? String(item._id || item.id || item)
        : String(item)
    ),
    createdAt: doc.createdAt,
  };
}

function parsePagination(query, defaults = {}) {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const maxLimit = defaults.maxLimit || 100;
  const defaultLimit = defaults.defaultLimit || 20;
  const limit = Math.min(
    Math.max(parseInt(query.limit, 10) || defaultLimit, 1),
    maxLimit
  );

  return { page, limit, skip: (page - 1) * limit };
}

function clampNumber(value, min, max, fallback = 0) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(Math.max(parsed, min), max);
}

async function uniqueSlug(Model, base, excludeId = null) {
  const root = slugify(base) || "untitled";
  let candidate = root;
  let counter = 1;

  while (
    await Model.exists({
      slug: candidate,
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    })
  ) {
    counter += 1;
    candidate = `${root}-${counter}`;
  }

  return candidate;
}

module.exports = {
  asyncHandler,
  slugify,
  escapeRegex,
  signToken,
  publicUser,
  parsePagination,
  clampNumber,
  uniqueSlug,
};

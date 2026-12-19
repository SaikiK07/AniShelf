// Runs when no route matched the request.
function notFound(req, res) {
  res
    .status(404)
    .json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Central error handler.
// Every route catches its errors and calls next(error), which ends up here.
function errorHandler(err, _req, res, _next) {
  let status = err.statusCode || err.status || 500;
  let message = err.message || "Something went wrong";

  // A bad MongoDB id was given, for example /api/anime/not-a-real-id
  if (err.name === "CastError") {
    status = 400;
    message = "Invalid identifier";
  }

  // Mongoose schema validation failed.
  if (err.name === "ValidationError") {
    status = 400;
    message = Object.values(err.errors)
      .map((item) => item.message)
      .join(", ");
  }

  // Duplicate value for a unique field (MongoDB error code 11000).
  if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0] || "field";
    message =
      field === "slug"
        ? "An anime with that slug already exists"
        : `That ${field} is already in use`;
  }

  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    status = 401;
    message = "Session expired, please sign in again";
  }

  // Only log the real error on the server for unexpected failures.
  if (status >= 500) {
    console.error(err);
  }

  res.status(status).json({ message });
}

module.exports = { notFound, errorHandler };

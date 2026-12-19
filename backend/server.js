require("dotenv").config();

const path = require("path");
const fs = require("fs");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const animeRoutes = require("./routes/animeRoutes");
const episodeRoutes = require("./routes/episodeRoutes");
const userRoutes = require("./routes/userRoutes");
const commentRoutes = require("./routes/commentRoutes");
const adminRoutes = require("./routes/adminRoutes");
const { notFound, errorHandler } = require("./middleware/error");

const app = express();

// Security headers. CSP is off because the app plays external videos (including YouTube).
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: false,
  })
);

// Allow the React dev server to call this API.
app.use(
  cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" })
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// Log every request in the terminal.
app.use(morgan("dev"));

// Limit repeated requests to the auth routes (stops password guessing).
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 120,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many attempts, please try again in a few minutes" },
});

// Quick check that the API is running.
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "AniShelf API is running",
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// All API routes.
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/anime", animeRoutes);
app.use("/api/episodes", episodeRoutes);
app.use("/api/users", userRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/admin", adminRoutes);

// In production, serve the built React app from frontend/dist.
const clientDist = path.resolve(__dirname, "..", "frontend", "dist");
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));

  // Any GET request that is not an API call returns the React app.
  app.use((req, res, next) => {
    if (req.method !== "GET" || req.path.startsWith("/api/")) {
      return next();
    }
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

// 404 for unknown routes, then the error handler.
app.use(notFound);
app.use(errorHandler);

async function startServer() {
  try {
    await connectDB();

    const port = process.env.PORT || 5000;
    app.listen(port, () => {
      console.log(
        `AniShelf API running at http://localhost:${port}/api/health`
      );
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

startServer();

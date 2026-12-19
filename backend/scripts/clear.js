require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Anime = require("../models/Anime");
const Episode = require("../models/Episode");
const Comment = require("../models/Comment");
const User = require("../models/User");

// Deletes all catalog content so the site starts empty.
// Run with: npm run clear -- --yes
async function clearCatalog() {
  if (!process.argv.includes("--yes")) {
    console.log(
      "This will delete all anime, episodes and comments, and clear every user's watchlist."
    );
    console.log("Run again with: npm run clear -- --yes");
    return;
  }

  try {
    await connectDB();

    const anime = await Anime.deleteMany({});
    const episodes = await Episode.deleteMany({});
    const comments = await Comment.deleteMany({});

    await User.updateMany(
      {},
      { $set: { watchlist: [] }, $unset: { history: 1, watchStatuses: 1 } }
    );

    console.log(
      `Deleted ${anime.deletedCount} anime, ${episodes.deletedCount} episodes and ${comments.deletedCount} comments.`
    );
    console.log("User accounts were kept, but watchlists were cleared.");
  } catch (error) {
    console.error("Clear failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

clearCatalog();

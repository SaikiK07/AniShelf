const mongoose = require("mongoose");

const animeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    synopsis: {
      type: String,
      default: "",
    },
    genres: {
      type: [String],
      default: [],
    },
    releaseYear: {
      type: Number,
    },
    status: {
      type: String,
      enum: ["airing", "completed", "upcoming"],
      default: "upcoming",
    },
    posterUrl: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Anime", animeSchema);
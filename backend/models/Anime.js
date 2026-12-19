const mongoose = require("mongoose");

// One anime title in the catalog.
const animeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [160, "Title cannot be longer than 160 characters"],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    synopsis: {
      type: String,
      default: "",
      maxlength: [4000, "Synopsis cannot be longer than 4000 characters"],
    },
    genres: {
      type: [String],
      default: [],
    },
    releaseYear: {
      type: Number,
      min: 1900,
      max: 2100,
    },
    status: {
      type: String,
      enum: ["airing", "completed", "upcoming"],
      default: "upcoming",
    },
    type: {
      type: String,
      enum: ["TV", "Movie", "OVA", "ONA", "Special"],
      default: "TV",
    },
    studio: {
      type: String,
      default: "",
    },
    posterUrl: {
      type: String,
      default: "",
    },
    rating: {
      type: Number,
      min: 0,
      max: 10,
      default: 0,
    },
    totalEpisodes: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.model("Anime", animeSchema);

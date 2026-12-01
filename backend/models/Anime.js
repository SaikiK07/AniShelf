const mongoose = require("mongoose");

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
    altTitles: {
      type: [String],
      default: [],
    },
    synopsis: {
      type: String,
      default: "",
      maxlength: [4000, "Synopsis cannot be longer than 4000 characters"],
    },
    genres: {
      type: [String],
      default: [],
      index: true,
    },
    releaseYear: {
      type: Number,
      min: 1900,
      max: 2100,
    },
    season: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["airing", "completed", "upcoming"],
      default: "upcoming",
      index: true,
    },
    type: {
      type: String,
      enum: ["TV", "Movie", "OVA", "ONA", "Special"],
      default: "TV",
      index: true,
    },
    studio: {
      type: String,
      default: "",
    },
    posterUrl: {
      type: String,
      default: "",
    },
    bannerUrl: {
      type: String,
      default: "",
    },
    trailerUrl: {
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
    featured: {
      type: Boolean,
      default: false,
      index: true,
    },
    views: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

animeSchema.index({ title: "text", altTitles: "text", synopsis: "text" });
animeSchema.index({ createdAt: -1 });
animeSchema.index({ rating: -1 });
animeSchema.index({ views: -1 });

module.exports = mongoose.model("Anime", animeSchema);

const mongoose = require("mongoose");

const episodeSchema = new mongoose.Schema(
  {
    anime: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Anime",
      required: true,
      index: true,
    },
    season: {
      type: Number,
      default: 1,
      min: 1,
    },
    episodeNumber: {
      type: Number,
      required: true,
      min: 1,
    },
    title: {
      type: String,
      required: [true, "Episode title is required"],
      trim: true,
      maxlength: [200, "Episode title cannot be longer than 200 characters"],
    },
    synopsis: {
      type: String,
      default: "",
      maxlength: [2000, "Episode synopsis cannot be longer than 2000 characters"],
    },
    durationMinutes: {
      type: Number,
      min: 1,
      default: 24,
    },
    videoUrl: {
      type: String,
      default: "",
    },
    thumbnailUrl: {
      type: String,
      default: "",
    },
    airedAt: {
      type: Date,
    },
    filler: {
      type: Boolean,
      default: false,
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

episodeSchema.index(
  { anime: 1, season: 1, episodeNumber: 1 },
  { unique: true }
);
episodeSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Episode", episodeSchema);

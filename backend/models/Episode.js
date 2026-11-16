const mongoose = require("mongoose");

const episodeSchema = new mongoose.Schema(
  {
    anime: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Anime",
      required: true,
    },
    episodeNumber: {
      type: Number,
      required: true,
      min: 1,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    synopsis: {
      type: String,
      default: "",
    },
    durationMinutes: {
      type: Number,
      min: 1,
    },
    videoUrl: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

episodeSchema.index({ anime: 1, episodeNumber: 1 }, { unique: true });

module.exports = mongoose.model("Episode", episodeSchema);
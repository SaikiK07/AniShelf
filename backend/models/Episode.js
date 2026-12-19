const mongoose = require("mongoose");

// One episode that belongs to an anime.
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
      required: [true, "Episode title is required"],
      trim: true,
      maxlength: [200, "Episode title cannot be longer than 200 characters"],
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
  },
  { timestamps: true, versionKey: false }
);

// The same anime cannot have two episodes with the same number.
episodeSchema.index({ anime: 1, episodeNumber: 1 }, { unique: true });

module.exports = mongoose.model("Episode", episodeSchema);

const bcrypt = require("bcryptjs");
const Anime = require("../models/Anime");
const Episode = require("../models/Episode");
const User = require("../models/User");
const Comment = require("../models/Comment");
const {
  ANIME_SEED,
  REVIEW_USERS,
  DEMO_COMMENTS,
  buildEpisodes,
} = require("./seedData");

const DEMO_EMAIL = "demo@anishelf.dev";
const DEMO_PASSWORD = "Demo123!";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@anishelf.dev";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Admin123!";

async function ensureUser({ username, email, password, role, bio }) {
  const existing = await User.findOne({ email });
  if (existing) return existing;

  const passwordHash = await bcrypt.hash(password, 12);
  return User.create({ username, email, passwordHash, role, bio });
}

async function seedDatabase({ force = false } = {}) {
  if (force) {
    await Promise.all([
      Anime.deleteMany({}),
      Episode.deleteMany({}),
      Comment.deleteMany({}),
      User.deleteMany({}),
    ]);
  }

  const existingAnime = await Anime.countDocuments();
  const shouldSeedCatalog = force || existingAnime === 0;
  const animeBySlug = new Map();

  if (shouldSeedCatalog) {
    for (let index = 0; index < ANIME_SEED.length; index += 1) {
      const item = ANIME_SEED[index];
      const { palette, episodeTitles, movieDuration, ...fields } = item;

      const anime = await Anime.findOneAndUpdate(
        { slug: item.slug },
        {
          $set: {
            ...fields,
            posterUrl: `/posters/${item.slug}.svg`,
            bannerUrl: `/banners/${item.slug}.svg`,
            trailerUrl: "",
            totalEpisodes: episodeTitles.length,
            views: 2400 + index * 913,
          },
        },
        {
          returnDocument: "after",
          upsert: true,
          setDefaultsOnInsert: true,
          runValidators: true,
        }
      );

      animeBySlug.set(item.slug, anime);

      const episodeCount = await Episode.countDocuments({ anime: anime._id });
      if (force || episodeCount === 0) {
        await Episode.deleteMany({ anime: anime._id });
        const episodes = buildEpisodes(item, index).map((episode) => ({
          ...episode,
          anime: anime._id,
        }));
        await Episode.insertMany(episodes);
      }
    }
  } else {
    const all = await Anime.find();
    all.forEach((anime) => animeBySlug.set(anime.slug, anime));
  }

  const admin = await ensureUser({
    username: "admin",
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    role: "admin",
    bio: "AniShelf administrator. Curating the catalog.",
  });

  const demo = await ensureUser({
    username: "demo",
    email: DEMO_EMAIL,
    password: DEMO_PASSWORD,
    role: "user",
    bio: "Just here for the seasonal anime and midnight ramen.",
  });

  const reviewers = [];
  for (const reviewer of REVIEW_USERS) {
    reviewers.push(
      await ensureUser({
        ...reviewer,
        role: "user",
      })
    );
  }

  const commentCount = await Comment.countDocuments();
  if (force || commentCount === 0) {
    const usersByName = new Map(
      [demo, ...reviewers].map((user) => [user.username, user])
    );

    let offset = 0;
    for (const item of DEMO_COMMENTS) {
      const anime = animeBySlug.get(item.animeSlug);
      const user = usersByName.get(item.username);
      if (!anime || !user) continue;

      await Comment.create({
        anime: anime._id,
        user: user._id,
        content: item.content,
        likes: reviewers
          .filter((_, index) => index % (offset + 1) === 0)
          .map((reviewer) => reviewer._id),
        createdAt: new Date(Date.now() - offset * 7 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - offset * 7 * 60 * 60 * 1000),
      });
      offset += 1;
    }
  }

  if (demo && (force || demo.history.length === 0)) {
    const demoWatchlist = [
      "celestial-blade-chronicles",
      "neon-ronin",
      "whispers-of-the-deep",
      "midnight-ramen-club",
      "gravity-bloom",
    ];

    const watchlist = demoWatchlist
      .map((slug) => animeBySlug.get(slug))
      .filter(Boolean)
      .map((anime) => anime._id);

    const historyPlan = [
      { slug: "celestial-blade-chronicles", episodeNumber: 1, progress: 0.62 },
      { slug: "neon-ronin", episodeNumber: 3, progress: 0.38 },
      { slug: "whispers-of-the-deep", episodeNumber: 2, progress: 0.91 },
      { slug: "midnight-ramen-club", episodeNumber: 1, progress: 1 },
      { slug: "gravity-bloom", episodeNumber: 1, progress: 1 },
    ];

    const history = [];
    for (const plan of historyPlan) {
      const anime = animeBySlug.get(plan.slug);
      if (!anime) continue;

      const episode = await Episode.findOne({
        anime: anime._id,
        episodeNumber: plan.episodeNumber,
      });
      if (!episode) continue;

      const duration = episode.durationMinutes * 60;
      const progress = Math.round(duration * plan.progress);

      history.push({
        anime: anime._id,
        episode: episode._id,
        progress,
        duration,
        completed: plan.progress >= 0.92,
        updatedAt: new Date(Date.now() - history.length * 9 * 60 * 60 * 1000),
      });
    }

    demo.watchlist = watchlist;
    demo.history = history;
    demo.markModified("history");
    await demo.save();
  }

  return {
    anime: await Anime.countDocuments(),
    episodes: await Episode.countDocuments(),
    users: await User.countDocuments(),
    comments: await Comment.countDocuments(),
    admin: admin.email,
  };
}

module.exports = {
  seedDatabase,
  DEMO_EMAIL,
  DEMO_PASSWORD,
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
};

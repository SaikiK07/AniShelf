require("dotenv").config();
const { connectDB, disconnectDB } = require("../config/db");
const { seedDatabase } = require("../utils/seed");

(async () => {
  const force = process.argv.includes("--force");

  try {
    await connectDB();
    const stats = await seedDatabase({ force });
    console.log("\nSeed complete:");
    console.log(`  Anime:    ${stats.anime}`);
    console.log(`  Episodes: ${stats.episodes}`);
    console.log(`  Users:    ${stats.users}`);
    console.log(`  Comments: ${stats.comments}`);
    console.log(`  Admin:    ${stats.admin}`);
  } catch (error) {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
})();

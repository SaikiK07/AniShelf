require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../models/User");

// Creates an admin account, or promotes an existing account to admin.
// Run with: npm run admin
async function createAdmin() {
  const username = String(process.env.ADMIN_USERNAME || "admin").trim();
  const email = String(process.env.ADMIN_EMAIL || "admin@anishelf.dev")
    .trim()
    .toLowerCase();
  const password = String(process.env.ADMIN_PASSWORD || "Admin123!");

  if (password.length < 6) {
    console.error("ADMIN_PASSWORD must be at least 6 characters");
    process.exitCode = 1;
    return;
  }

  try {
    await connectDB();

    // If the email already exists, just make that account an admin.
    let user = await User.findOne({ email });
    if (user) {
      user.role = "admin";
      await user.save();
      console.log(`Existing account promoted to admin: ${email}`);
      return;
    }

    const usernameTaken = await User.findOne({ username });
    if (usernameTaken) {
      console.error(
        `Username "${username}" is already taken. Set ADMIN_USERNAME in .env.`
      );
      process.exitCode = 1;
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await User.create({ username, email, passwordHash, role: "admin" });
    console.log(`Admin account created: ${email}`);
  } catch (error) {
    console.error("Could not create admin:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

createAdmin();

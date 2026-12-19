const mongoose = require("mongoose");

// Connects to MongoDB using the MONGODB_URI variable from .env.
// If MONGODB_URI is missing, we try a local MongoDB server instead.
async function connectDB() {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/anishelf";
  const dbName = process.env.MONGODB_DB || "anishelf";

  await mongoose.connect(uri, { dbName });
  console.log(`MongoDB connected (database: ${dbName})`);
}

module.exports = connectDB;

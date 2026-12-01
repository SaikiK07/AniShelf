const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");

let memoryServer = null;

function wantsMemoryDb() {
  return (
    process.env.USE_MEMORY_DB === "true" ||
    (process.env.MONGODB_URI || "").startsWith("memory://")
  );
}

async function startMemoryServer() {
  // Imported lazily so production deployments never pay for loading it.
  const { MongoMemoryServer } = require("mongodb-memory-server");
  const dbPath = path.resolve(
    process.env.MEMORY_DB_PATH || path.join(__dirname, "..", ".data", "db")
  );

  fs.mkdirSync(dbPath, { recursive: true });

  memoryServer = await MongoMemoryServer.create({
    instance: {
      dbPath,
      storageEngine: "wiredTiger",
    },
  });

  return memoryServer.getUri();
}

async function connectDB() {
  mongoose.set("strictQuery", true);

  const dbName = process.env.MONGODB_DB || "anishelf";

  if (wantsMemoryDb()) {
    const uri = await startMemoryServer();
    await mongoose.connect(uri, { dbName });
    console.log(`Embedded MongoDB connected (db: ${dbName})`);
    return;
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      dbName,
      serverSelectionTimeoutMS: 8000,
    });
    console.log(`MongoDB Atlas connected (db: ${dbName})`);
  } catch (error) {
    if (process.env.ALLOW_MEMORY_DB_FALLBACK === "false") {
      throw error;
    }

    console.warn(`Could not reach MongoDB Atlas: ${error.message}`);
    console.warn(
      "Falling back to the local embedded MongoDB. Add your IP to the Atlas allowlist to use the cloud database."
    );

    const uri = await startMemoryServer();
    await mongoose.connect(uri, { dbName });
    console.log(`Embedded MongoDB connected (db: ${dbName})`);
  }
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB };

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const animeRoutes = require("./Routes/animeRoutes");


const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "AniShelf API is running" });
});

app.use("/api/anime", animeRoutes);




async function startServer() {
  await connectDB();

  const port = process.env.PORT || 5000;
  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

startServer();
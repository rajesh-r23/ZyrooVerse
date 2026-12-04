const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const productRoutes = require("./routes/productRoutes");

const app = express();

app.use(express.json());

app.get("/api/instagram", async (req, res) => {
  try {
    const url = `https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink&limit=9&access_token=${process.env.INSTAGRAM_TOKEN}`;
    console.log("token length:", process.env.INSTAGRAM_TOKEN?.length);
    const r = await fetch(url);
    const data = await r.json();
    res.set("Cache-Control", "s-maxage=1800, stale-while-revalidate");
    res.status(r.ok ? 200 : 500).json(data);
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch Instagram posts" });
  }
});

app.use(express.static(path.join(__dirname, "public")));
let isConnected = false;

async function connectDB(req, res, next) {
    try {
        if (isConnected && mongoose.connection.readyState === 1) {
            return next();
        }

        await mongoose.connect(process.env.MONGO_URI);

        isConnected = true;
        console.log("MongoDB Connected Successfully!");

        next();

    } catch (error) {
        isConnected = false;

        console.error("MongoDB Connection Failed:", error.message);

        return res.status(500).json({
            success: false,
            message: "Database connection failed",
            error: error.message
        });
    }
}

app.use("/api/products", connectDB, productRoutes);

app.get("/", (req, res) => {
    res.send("Zyroo Verse is Running!");
});


if (require.main === module) {
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

module.exports = app;
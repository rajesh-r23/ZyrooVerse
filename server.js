const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();
const instagramRoutes = require("./routes/instagramRoutes");

const productRoutes = require("./routes/productRoutes");

const app = express();

app.use(express.json());

app.use("/api/instagram", instagramRoutes);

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
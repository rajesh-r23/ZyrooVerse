const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const productRoutes = require("./routes/productRoutes");

const app = express();

app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));

async function connectDB(req, res, next) {
    try {
        if (mongoose.connection.readyState !== 1) {
            await mongoose.connect(process.env.MONGO_URI);
        }
        next();
    } catch (error) {
        console.error("MongoDB Connection Failed:", error);
        res.status(500).json({ message: "Database connection failed" });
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
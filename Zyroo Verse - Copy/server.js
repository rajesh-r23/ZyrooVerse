const path = require("path");
const dns = require("node:dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const express = require("express");
const mongoose = require("mongoose");

require("dotenv").config();
const productRoutes = require("./routes/productRoutes");

const app = express();

app.use(express.json());
app.use(express.static("public"));

app.use("/api/products", productRoutes);

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully!");
    })
    .catch((error) => {
        console.log("MongoDB Connection Failed:", error);
    });

app.get("/", (req, res) => {
    res.send("Zyroo Verse Backend is Running!");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

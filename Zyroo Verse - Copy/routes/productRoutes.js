
const express = require("express");
const router = express.Router();

const Product = require("../models/Products");

router.get("/", async (req, res) => {
    try {
        const products = await Product.find();

        res.status(200).json({
            success: true,
            count: products.length,
            products: products
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch products",
            error: error.message
        });
    }
});


// ADD NEW PRODUCT
router.post("/", async (req, res) => {
    try {
        const {
            name,
            price,
            image,
            description,
            category,
            rating,
            stock
        } = req.body;

        const newProduct = new Product({
            name,
            price,
            image,
            description,
            category,
            rating,
            stock
        });

        const savedProduct = await newProduct.save();

        res.status(201).json({
            success: true,
            message: "Product added successfully!",
            product: savedProduct
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Unable to add product",
            error: error.message
        });
    }
});

router.get("/:id", async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.json(product);

    } catch (error) {
        res.status(400).json({
            message: "Invalid product ID"
        });
    }
});

module.exports = router;

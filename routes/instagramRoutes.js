
const express = require("express");
const axios = require("axios");

const router = express.Router();

router.get("/posts", async (req, res) => {
    try {
        const response = await axios.get(
            `https://graph.facebook.com/v27.0/${process.env.INSTAGRAM_BUSINESS_ID}/media`,
            {
                params: {
                    fields: "id,caption,media_type,media_url,permalink,thumbnail_url,timestamp",
                    access_token: process.env.INSTAGRAM_ACCESS_TOKEN,
                    limit: 12
                }
            }
        );

        res.json({
            success: true,
            count: response.data.data.length,
            posts: response.data.data
        });

    } catch (error) {
        console.error("Instagram API Error:", error.response?.data || error.message);

        res.status(500).json({
            success: false,
            message: "Unable to fetch Instagram posts"
        });
    }
});

module.exports = router;

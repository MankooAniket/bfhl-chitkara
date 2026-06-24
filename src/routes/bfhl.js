const express = require("express");
const processData = require("../services/processData")

const router = express.Router();

router.post("/", (req, res) => {

    const { data } = req.body;

    if (!Array.isArray(data)) {
        return res.status(400).json({
            error: "data must be an array"
        });
    }

    const result = processData(data);

    return res.status(200).json(result);
});

module.exports = router;
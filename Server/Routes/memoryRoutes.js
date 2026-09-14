const express = require("express");

const router = express.Router();

const {
    getMemory,
    addMemory
} = require("../controllers/MemoryController");


router.get("/memory", getMemory);

router.post("/memory", addMemory);


module.exports = router;
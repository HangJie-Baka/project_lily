const express = require("express");
const router = express.Router();

const {speak} = require("../controllers/TtsController");

router.post("/tts", speak);

module.exports = router;
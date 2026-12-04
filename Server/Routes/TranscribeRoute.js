const express = require("express");
const router = express.Router();

const {transcribeAudio} = require("../controllers/TranscribeController");

router.post(
    "/transcribe",
    express.raw({ type: "audio/wav", limit: "25mb"}),
    transcribeAudio
);

module.exports = router;
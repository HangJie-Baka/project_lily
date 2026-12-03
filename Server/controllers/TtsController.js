const {synthesize} = require("../services/ttsService");

const speak = async (req, res) => {
    try {
        const {text, language} = req.body || {};

        if (!text || !text.trim()) {
            return res.status(400).json({
                message: "No text provided"
            })
        }

        const audio = await synthesize(text, {language});

        res.set({
            "Content-Type": "audio/wav",
            "Content-Length": audio.length,
            "Cache-Control": "no-store"
        });

        res.send(audio);
    } catch (error) {
        console.error("TTS error:", error.message);

        res.status(502).json({
            message: "TTS unavailable",
            detail: error.message
        });
    }
};

module.exports={speak};
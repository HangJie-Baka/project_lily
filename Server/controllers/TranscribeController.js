const { transcribe } = require("../services/sttService");

const transcribeAudio = async (req, res) => {
    try {
        if (!req.body || !req.body.length) {
            return res.status(400).json({
                message: "No audio provided"
            });
        }

        const text = await transcribe(req.body, {
            language: req.query.language
        });

        res.json({ text });
    } catch (error) {
        console.error("STT error:", error.message);

        res.status(502).json({
            message: "STT unavailable",
            detail: error.message
        });
    }
};

module.exports = {transcribeAudio};
const {LILY_VOICE} = require("../config/voice");
const { ensureVoicebox } = require("./voiceEngine");

async function transcribe(audioBuffer, {
    language = LILY_VOICE.sttLanguage,
    model = LILY_VOICE.sttModel
} = {}) {
    await ensureVoicebox();

    const form = new FormData();

    form.append("file", new Blob([audioBuffer], {type: "audio/wav"}), "speech.wav");
    form.append("language", language);
    form.append("model", model);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 60000);

    try {
        const res = await fetch(`${LILY_VOICE.baseUrl}/transcribe`, {
            method: "POST",
            body: form,
            signal: controller.signal
        });

        if (!res.ok) {
            const detail = await res.text().catch(() => "");
            throw new Error(`Voicebox ${res.status}: ${detail.slice(0, 200)}`);
        }

        const data = await res.json();

        return (data.text || "").trim();
    } finally {
        clearTimeout(timer);
    }
}

module.exports = {transcribe};
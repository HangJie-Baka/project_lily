const {LILY_VOICE} = require("../config/voice");
const {ensureVoicebox} = require("./voiceEngine");

let cachedProfileId = null

async function resolveProfileId() {
    if (cachedProfileId) return cachedProfileId;

    const res = await fetch(`${LILY_VOICE.baseUrl}/profiles`);

    if (!res.ok) {
        throw new Error(`Voicebox /profiles failed: ${res.status}`);
    }

    const profiles = await res.json();
    const match = profiles.find(p => p.name === LILY_VOICE.profileName);

    if (!match) {
        throw new Error(`Voicebox profile "${LILY_VOICE.profileName}" not found`);
    }

    cachedProfileId = match.id;
    return cachedProfileId;
}

const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu;

function cleanForTTS(text) {
    return text
        .replace(/\*[^*]*\*/g, " ")
        .replace(/\[[^\]]*\]/g, " ")
        .replace(/`[^`]*`/g, " ")
        .replace(/[*_#>~]/g, "")
        .replace(EMOJI, "")
        .replace(/\s+/g, " ")
        .trim();
}

async function synthesize(text, {language} = {}) {
    const clean = cleanForTTS(text);

    if (!clean) {
        throw new Error("Nothing left to speak after cleaning");
    }

    await ensureVoicebox();

    const profileId = await resolveProfileId();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 60000);

    try {
        const res = await fetch(`${LILY_VOICE.baseUrl}/generate/stream`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            }, 
            body: JSON.stringify({
                profile_id: profileId,
                text: clean,
                language: language || LILY_VOICE.language,
                engine: LILY_VOICE.engine,
                normalize: LILY_VOICE.normalize,
                personality: false
            }),
            signal: controller.signal
        })

        if (!res.ok) {
            const detail = await res.text().catch(() => "");
            throw new Error(`Voicebox ${res.status}: ${detail.slice(0, 200)}`);
        }

        const audio = Buffer.from(await res.arrayBuffer());

        if (audio.length === 0) {
            throw new Error("Voicebox returned empty audio");
        }

        return audio;
    } finally {
        clearTimeout(timer);
    }
}

module.exports = {
    synthesize,
    cleanForTTS,
    resolveProfileId
};
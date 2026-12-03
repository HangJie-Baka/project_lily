import {API_URL} from "./config";

export async function requestSpeech(text) {
    const res = await fetch(`${API_URL}/api/tts`, {
        method: "POST",
        headers: {
        "Content-type": "application/json"
        },
        body: JSON.stringify({text})
    });

    if (!res.ok) {
        throw new Error(`TTS request failed: ${res.status}`);
    }

    return await res.blob();
}
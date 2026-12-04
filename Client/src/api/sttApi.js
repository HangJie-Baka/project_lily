import {API_URL} from "./config";

export async function transcribeAudio(blob) {
    const res = await fetch(`${API_URL}/api/transcribe`, {
        method: "POST",
        headers: {
            "Content-Type": "audio/wav"
        },
        body: blob
    });

    if (!res.ok) {
        const detail = await res.json().catch(() => ({}));

        throw new Error(
            detail.detail || detail.message || `STT failed: ${res.status}`
        );
    }

    const data = await res.json();

    return (data.text || "").trim();
}
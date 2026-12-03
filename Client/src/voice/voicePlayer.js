import { requestSpeech } from "../api/ttsApi";

const MIN_CHUNK_CHAR = 12;
const MAX_CHUNK_CHAR = 220;

export function splitIntoChunks(text, minChars = MIN_CHUNK_CHAR, maxChars = MAX_CHUNK_CHAR) {
    const clean = String(text || "").replace(/\s+/g, " ").trim();

    if (!clean) return [];

    const parts = (clean.match(/[^.!?…。！？]+[.!?…。！？]*/g) || [clean])
        .map((part) => part.trim())
        .filter(Boolean);

    const merged = [];
    let buffer = "";

    for (const part of parts) {
        buffer = buffer ? `${buffer} ${part}`: part;

        if (buffer.length >= minChars) {
            merged.push(buffer);
            buffer = "";
        }
    }

    if (buffer) {
        if (merged.length) {
            merged[merged.length - 1] = `${merged[merged.length - 1]} ${buffer}`;
        } else {
            merged.push(buffer);
        }
    }

    const chunks = [];

    for (const block of merged) {
        if (block.length <= maxChars) {
            chunks.push(block);
            continue;
        }

        const pieces = block
            .split(/(?<=[,;:，；：、])\s*/)
            .map((piece) => piece.trim())
            .filter(Boolean);
        
        let line = "";

        for (const piece of pieces) {
            const candidate = line ? `${line} ${piece}`: piece;

            if (line && candidate.length > maxChars) {
                chunks.push(line);
                line = piece;
            } else {
                line = candidate;
            }
        }

        if (line) chunks.push(line);
    }

    return chunks.filter(Boolean);
}

export function createVoicePlayer() {
    let context = null;
    let generation = 0;
    let sources = [];
    let timers = [];
    let nextStart = 0;

    const getContext = () => {
        if (!context) {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            context = new AudioContextClass();
        }

        return context;
    };
    
    const stop = () => {
        generation += 1;

        for (const source of sources) {
            try {
                source.stop();
            } catch {
                // already stopped... huh?
            }
        }

        for (const timer of timers) {
            clearTimeout(timer);
        }

        timers = [];
        sources = [];
        nextStart = 0;
    };

    const speak = async(text, options = {}) => {
        const {onChunkStart} = options;

        stop();

        const chunks = splitIntoChunks(text);

        if (!chunks.length) return;

        const runId = generation;
        const audio = getContext();

        if (audio.state === "suspended") {
            try {
                await audio.resume();
            } catch (error) {
                console.error("Lily voice blocked:", error.message);
                throw error;
            }
        }


        nextStart = audio.currentTime + 0.06;

        // Ask for line 1 only; each next request starts the moment the previous audio arrive
        let pending  = requestSpeech(chunks[0]);

        for (let i = 0; i < chunks.length; i++ ) {
            let blob;

            try {
                blob = await pending;
            } catch (error) {
                console.error("Lily voice error:", error.message);
                throw error;
            }

            if (runId !== generation) return;

            if (i + 1 < chunks.length) {
                pending = requestSpeech(chunks[i + 1]);
            }

            let buffer;

            try {
                buffer = await audio.decodeAudioData(await blob.arrayBuffer());
            } catch (error) {
                console.error("Lily voice decode error:", error.message);
                continue;
            }

            if (runId !== generation) return;

            const source = audio.createBufferSource();

            source.buffer = buffer;
            source.connect(audio.destination);

            const startAt = Math.max(nextStart, audio.currentTime + 0.02);

            source.start(startAt);
            sources.push(source);

            if (onChunkStart) {
                const delay = Math.max(0, (startAt - audio.currentTime) * 1000);

                if (delay < 5) {
                    onChunkStart(i);
                } else {
                    timers.push(setTimeout(() => {
                        if (runId === generation) onChunkStart(i);
                    }, delay));
                }
            }

            nextStart = startAt + buffer.duration;

            source.onended = () => {
                sources = sources.filter((item) => item !== source);
            };
        }
    };

    return {speak, stop};
}
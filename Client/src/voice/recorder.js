const TARGET_SAMPLE_RATE = 16000;

function pickMimeType() {
    const types = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/ogg;codecs=opus",
        "audio/mp4" 
    ];

    for (const type of types) {
        if (window.MediaRecorder && MediaRecorder.isTypeSupported(type)) {
            return type;
        }
    }

    return "";
}

function writeString(view, offset, text) {
    for (let i = 0; i < text.length; i++) {
        view.setUint8(offset + i, text.charCodeAt(i));
    }
}

function encodeWav(samples, sampleRate) {
    const buffer = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(buffer);

    writeString(view, 0, "RIFF");
    view.setUint32(4, 36 + samples.length * 2, true);
    writeString(view, 8, "WAVE");
    writeString(view, 12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(view, 36, "data");
    view.setUint32(40, samples.length * 2, true);

    let offset = 44;

    for (let i = 0; i < samples.length; i++) {
        const sample = Math.max(-1, Math.min(1, samples[i]));

        view.setInt16(offset,sample < 0 ? sample * 0x8000: sample * 0x7fff, true);
        offset += 2;
    }

    return new Blob([buffer], {type: "audio/wav"});
}

async function toWav(blob) {
    const arrayBuffer = await blob.arrayBuffer();
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    const decodeContext = new AudioContextClass();

    let decoded;

    try {
        decoded = await decodeContext.decodeAudioData(arrayBuffer);
    } finally {
        await decodeContext.close();
    }

    const length = Math.max(1, Math.ceil(decoded.duration * TARGET_SAMPLE_RATE));
    const offline = new OfflineAudioContext(1, length, TARGET_SAMPLE_RATE);
    const source = offline.createBufferSource();

    source.buffer = decoded;
    source.connect(offline.destination);
    source.start();

    const rendered = await offline.startRendering();

    return encodeWav(rendered.getChannelData(0), TARGET_SAMPLE_RATE);
}

export function createRecorder() {
    let stream = null;
    let recorder = null;
    let chunks = [];
    let stopped = null;
    let mimeType = "";

    async function start() {
        if (recorder) return;

        stream = await navigator.mediaDevices.getUserMedia({
            audio: {
                channelCount: 1,
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: true
            }
        });

        mimeType = pickMimeType();
        chunks = [];

        recorder = new MediaRecorder(stream, mimeType ? {mimeType} : undefined);

        recorder.ondataavailable = (event) => {
            if (event.data && event.data.size > 0) {
                chunks.push(event.data);
            }
        };

        stopped = new Promise((resolve) => {
            recorder.onstop = () => resolve(new Blob(chunks, {type: mimeType || "audio/webm" }));
        });

        recorder.start(250);
    }

    async function stop() {
        const active = recorder;

        if (!active) return null;

        const done = stopped;

        active.stop();

        const blob = await done;
        
        cleanup();

        if (!blob.size) {
            throw new Error("No audio recorded");
        }

        return await toWav(blob);
    }

    function cancel() {
        if (recorder && recorder.state !== "inactive") {
            try {
                recorder.stop();
            } catch {
                // already stopped
            }
        }

        cleanup();
    }

    function cleanup() {
        if (stream) {
            stream.getTracks(). forEach((track) => track.stop());
        }

        stream = null;
        recorder = null;
        chunks = [];
        stopped = null;
    }

    return {start, stop, cancel};
}
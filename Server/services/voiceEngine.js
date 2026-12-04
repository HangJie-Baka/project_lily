const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const { LILY_VOICE } = require("../config/voice");

let startingPromise = null;
let child = null;

function findBackendExe() {
    if (fs.existsSync(LILY_VOICE.backendExe)) {
        return LILY_VOICE.backendExe;
    }

    // Fallback: pick whichever backend variant the app installed (cuda, rocm, cpu...)
    const backendsDir = path.join(LILY_VOICE.dataDir, "backends");

    if (!fs.existsSync(backendsDir)) return null;

    for (const variant of fs.readdirSync(backendsDir)) {
        const dir = path.join(backendsDir, variant);

        if (!fs.statSync(dir).isDirectory()) continue;

        const found = fs.readdirSync(dir).find((name) =>
            /^voicebox-server-.*\.exe$/i.test(name)
        );

        if (found) return path.join(dir, found);
    }

    return null;
}

async function isHealthy(timeoutMs = 1500) {
    try {
        const res = await fetch(`${LILY_VOICE.baseUrl}/health`, {
            signal: AbortSignal.timeout(timeoutMs)
        });

        return res.ok;
    }
    catch {
        return false;
    }
}

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function startEngine() {
    const exe = findBackendExe();

    if (!exe) {
        throw new Error("Voicebox engine not found. Open Voicebox once, then retry.");
    }

    console.log("[voice] starting engine:", exe);

    child = spawn(exe, [
        "--data-dir", LILY_VOICE.dataDir,
        "--port", String(LILY_VOICE.port)
    ], {
        stdio: "ignore",
        windowsHide: true
    });

    child.on("exit", (code) => {
        console.log(`[voice] engine exited (${code})`);
        child = null;
    });

    const deadline = Date.now() + LILY_VOICE.startupTimeoutMs;

    while (Date.now() < deadline) {
        await sleep(500);

        if (await isHealthy()) {
            console.log("[voice] engine ready");
            return;
        }
    }

    throw new Error("Voicebox engine did not become ready in time");
}

async function ensureVoicebox() {
    if (await isHealthy()) return;

    if (!startingPromise) {
        startingPromise = startEngine().finally(() => {
            startingPromise = null;
        });
    }

    await startingPromise;
}

async function loadModel(modelName) {
    const res = await fetch(`${LILY_VOICE.baseUrl}/models/load`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({model_name: modelName})
    });

    if (!res.ok) {
        const detail = await res.text().catch(()=> "");
        throw new Error(`load ${modelName} failed: ${res.status} ${detail.slice(0,120)}`);
    }
}

async function warmVoiceModels() {
    await ensureVoicebox();

    const res = await fetch(`${LILY_VOICE.baseUrl}/models/status`);
    const data = await res.json();
    const loaded = new Set(
        (data.models || [])
            .filter((model) => model.loaded)
            .map((model) => model.model_name)
    );

    for (const modelName of ["kokoro", "whisper-small"]) {
        if (loaded.has(modelName)) continue;

        const started = Date.now();

        await loadModel(modelName);

        console.log(`[voice] ${modelName} loaded in ${Date.now() - started}ms`);
    }
}

function stopEngine() {
    if (!child) return;

    try {
        child.kill();
    }
    catch {
        // already gone
    }

    child = null;
}

process.on("exit", stopEngine);
process.on("SIGINT", () => {
    stopEngine();
    process.exit(0);
});
process.on("SIGTERM", () => {
    stopEngine();
    process.exit(0);
});

module.exports = { ensureVoicebox, stopEngine, warmVoiceModels };
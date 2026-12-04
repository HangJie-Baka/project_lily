const path = require("path");
const os = require("os");

const appData = process.env.APPDATA || path.join(os.homedir(), "AppData", "Roaming");
const dataDir = path.join(appData, "sh.voicebox.app");

const LILY_VOICE = {
    baseUrl: "http://127.0.0.1:17493",
    port: 17493,
    profileName: "Lily",
    engine: "kokoro",
    language: "en",
    normalize: true,
    sttModel: "small",
    sttLanguage: "en",
    dataDir,
    backendExe: path.join(dataDir, "backends", "cuda", "voicebox-server-cuda.exe"),
    startupTimeoutMs: 30000,
};

module.exports = { LILY_VOICE };
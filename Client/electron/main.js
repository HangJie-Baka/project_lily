import { app, BrowserWindow} from 'electron';

function createWindow() {
    const win = new BrowserWindow({
        width: 400,
        height: 500,
        frame: false,
        transparent: true,
        alwaysOnTop: true,

        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true
        }
    });

    // win.setAlwaysOnTop(true);

    // Render only the pet mode
    win.loadURL("http://localhost:5173/?mode=pet");
}

app.whenReady().then(() => {
    createWindow();
});

app.on("window-all-closed", () => {
    if (process.platform !== "darwin") {
        app.quit();
    }
});
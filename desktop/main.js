const { app, BrowserWindow, ipcMain, nativeTheme, shell, globalShortcut } = require("electron");
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const http = require("node:http");
const net = require("node:net");
const path = require("node:path");

// Enable hardware video decoding, smooth scrolling, and dark native chrome across Windows/macOS/Linux
app.commandLine.appendSwitch("enable-gpu-rasterization");
app.commandLine.appendSwitch("enable-zero-copy");
app.commandLine.appendSwitch("autoplay-policy", "no-user-gesture-required");
nativeTheme.themeSource = "dark";

let mainWindow = null;
let serverProcess = null;

function parseCustomUrlArg() {
  for (const arg of process.argv) {
    if (arg.startsWith("--url=")) {
      return arg.slice("--url=".length).trim();
    }
  }
  return process.env.HEARTFLIX_REMOTE_URL || "";
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on("error", reject);
    srv.listen(0, "127.0.0.1", () => {
      const address = srv.address();
      const port = typeof address === "object" && address ? address.port : 3099;
      srv.close(() => resolve(port));
    });
  });
}

function resolveStandaloneRoot() {
  // Packaged location inside Electron extraResources
  const packagedRoot = path.join(process.resourcesPath || "", "app-bundle");
  if (fs.existsSync(path.join(packagedRoot, "server.js"))) {
    return packagedRoot;
  }
  // Dev/repo staged bundle
  const localBundle = path.join(__dirname, "app-bundle");
  if (fs.existsSync(path.join(localBundle, "server.js"))) {
    return localBundle;
  }
  // Direct Next.js standalone build output
  const directStandalone = path.resolve(__dirname, "..", ".next", "standalone");
  if (fs.existsSync(path.join(directStandalone, "server.js"))) {
    return directStandalone;
  }
  return null;
}

function waitForServer(url, timeoutMs = 25000) {
  const startedAt = Date.now();
  return new Promise((resolve, reject) => {
    const ping = () => {
      const req = http.get(url, (res) => {
        res.resume();
        if (res.statusCode && res.statusCode < 500) {
          resolve();
        } else {
          retry();
        }
      });
      req.on("error", retry);
      req.setTimeout(1500, () => {
        req.destroy();
        retry();
      });
    };

    const retry = () => {
      if (Date.now() - startedAt > timeoutMs) {
        reject(new Error(`Timed out waiting for Heartflix server at ${url}`));
        return;
      }
      setTimeout(ping, 180);
    };

    ping();
  });
}

async function startEmbeddedServer() {
  const root = resolveStandaloneRoot();
  if (!root) {
    throw new Error(
      "Missing Heartflix standalone build. Run `npm run build` in repo root and `npm run prepare-bundle` inside desktop/.",
    );
  }

  const port = await getFreePort();
  const serverEntry = path.join(root, "server.js");

  // Electron binary acts as self-contained Node runtime via ELECTRON_RUN_AS_NODE=1
  serverProcess = spawn(process.execPath, [serverEntry], {
    cwd: root,
    env: {
      ...process.env,
      ELECTRON_RUN_AS_NODE: "1",
      NODE_ENV: "production",
      PORT: String(port),
      HOSTNAME: "127.0.0.1",
    },
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
  });

  serverProcess.stdout?.on("data", (chunk) => {
    if (process.env.HEARTFLIX_DEBUG) process.stdout.write(chunk);
  });
  serverProcess.stderr?.on("data", (chunk) => {
    if (process.env.HEARTFLIX_DEBUG) process.stderr.write(chunk);
  });

  const baseUrl = `http://127.0.0.1:${port}`;
  await waitForServer(`${baseUrl}/watch`);
  return `${baseUrl}/watch`;
}

function createSplashHtml() {
  return `data:text/html;charset=utf-8,${encodeURIComponent(`<!doctype html>
<html>
<head><meta charset="utf-8"><title>Heartflix</title></head>
<body style="margin:0;height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#141414;color:#fff;font-family:Segoe UI,Helvetica Neue,Arial,sans-serif;user-select:none;">
  <div style="font-size:44px;font-weight:900;letter-spacing:4px;color:#e50914;">HEARTFLIX</div>
  <div style="margin-top:18px;width:32px;height:32px;border:3px solid rgba(255,255,255,0.15);border-top-color:#e50914;border-radius:50%;animation:spin .8s linear infinite;"></div>
  <style>@keyframes spin{to{transform:rotate(360deg)}}</style>
</body>
</html>`)}`;
}

function createWindow() {
  const iconPath = path.join(__dirname, "icon.png");

  mainWindow = new BrowserWindow({
    width: 1400,
    height: 860,
    minWidth: 380,
    minHeight: 620,
    title: "Heartflix",
    backgroundColor: "#141414",
    darkTheme: true,
    autoHideMenuBar: true,
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    show: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      autoplayPolicy: "no-user-gesture-required",
      backgroundThrottling: false,
    },
  });

  mainWindow.removeMenu();
  mainWindow.loadURL(createSplashHtml());

  // Open purely external target=_blank non-app links in OS default browser; keep Heartflix & YouTube embeds inside
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    try {
      const parsed = new URL(url);
      const isAppOrigin =
        parsed.hostname === "127.0.0.1" || parsed.hostname === "localhost";
      if (!isAppOrigin) {
        shell.openExternal(url);
        return { action: "deny" };
      }
    } catch {
      return { action: "deny" };
    }
    return { action: "allow" };
  });

  // Prevent right-click image save context menu matching anti-download web protection
  mainWindow.webContents.on("context-menu", (e, params) => {
    if (params.mediaType === "image") {
      e.preventDefault();
    }
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

ipcMain.on("hf:toggle-fullscreen", () => {
  if (!mainWindow) return;
  mainWindow.setFullScreen(!mainWindow.isFullScreen());
});

ipcMain.on("hf:set-fullscreen", (_event, flag) => {
  if (!mainWindow) return;
  mainWindow.setFullScreen(Boolean(flag));
});

const singleLock = app.requestSingleInstanceLock();
if (!singleLock) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(async () => {
    createWindow();
    try {
      const customUrl = parseCustomUrlArg();
      const targetUrl = customUrl
        ? `${customUrl.replace(/\/$/, "")}/watch`
        : await startEmbeddedServer();
      mainWindow?.loadURL(targetUrl);

      // Register hardware media play/pause & track keys for Desktop keyboards
      try {
        globalShortcut.register("MediaPlayPause", () => {
          mainWindow?.webContents.sendInputEvent({
            type: "keyDown",
            keyCode: "MediaPlayPause",
          });
        });
      } catch {
        // Ignore if another media app holds the global shortcut
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      mainWindow?.loadURL(
        `data:text/html;charset=utf-8,${encodeURIComponent(
          `<body style="background:#141414;color:#fff;font-family:Segoe UI,sans-serif;padding:40px;"><h2 style="color:#e50914;">Heartflix failed to start</h2><pre style="white-space:pre-wrap;color:#ccc;">${msg}</pre></body>`,
        )}`,
      );
    }
  });
}

function stopEmbeddedServer() {
  if (serverProcess && !serverProcess.killed) {
    try {
      serverProcess.kill();
    } catch {
      // Ignore cleanup errors
    }
    serverProcess = null;
  }
}

app.on("before-quit", () => {
  globalShortcut.unregisterAll();
  stopEmbeddedServer();
});

app.on("window-all-closed", () => {
  stopEmbeddedServer();
  if (process.platform !== "darwin") {
    app.quit();
  }
});

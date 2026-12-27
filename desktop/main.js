const { app, BrowserWindow, ipcMain, nativeTheme, shell, globalShortcut } = require("electron");
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const http = require("node:http");
const https = require("node:https");
const net = require("node:net");
const path = require("node:path");

// Ultra-lightweight Chromium flags tuned for older/low-RAM Windows laptops
app.commandLine.appendSwitch("enable-gpu-rasterization");
app.commandLine.appendSwitch("enable-zero-copy");
app.commandLine.appendSwitch("autoplay-policy", "no-user-gesture-required");
app.commandLine.appendSwitch("js-flags", "--max-old-space-size=256");
app.commandLine.appendSwitch("renderer-process-limit", "2");
app.commandLine.appendSwitch("disk-cache-size", String(40 * 1024 * 1024));
app.commandLine.appendSwitch(
  "disable-features",
  "CalculateNativeWinOcclusion,Translate,BackForwardCache,MediaRouter,OptimizationHints",
);
nativeTheme.themeSource = "dark";

const DEFAULT_CLOUD_URL = "https://h2hweb.vercel.app";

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

function wantsForceLocal() {
  return process.argv.includes("--local") || process.env.HEARTFLIX_LOCAL_SERVER === "1";
}

function checkUrlReachable(targetUrl, timeoutMs = 3500) {
  return new Promise((resolve) => {
    try {
      const parsed = new URL(targetUrl);
      const client = parsed.protocol === "https:" ? https : http;
      const req = client.request(
        {
          method: "HEAD",
          hostname: parsed.hostname,
          port: parsed.port || (parsed.protocol === "https:" ? 443 : 80),
          path: parsed.pathname,
          timeout: timeoutMs,
        },
        (res) => {
          res.resume();
          resolve(Boolean(res.statusCode && res.statusCode < 500));
        },
      );
      req.on("error", () => resolve(false));
      req.on("timeout", () => {
        req.destroy();
        resolve(false);
      });
      req.end();
    } catch {
      resolve(false);
    }
  });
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
  const packagedRoot = path.join(process.resourcesPath || "", "app-bundle");
  if (fs.existsSync(path.join(packagedRoot, "server.js"))) {
    return packagedRoot;
  }
  const localBundle = path.join(__dirname, "app-bundle");
  if (fs.existsSync(path.join(localBundle, "server.js"))) {
    return localBundle;
  }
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
      "Offline fallback server bundle not found. Connect to the internet to stream Heartflix.",
    );
  }

  const port = await getFreePort();
  const serverEntry = path.join(root, "server.js");

  // Cap embedded Node.js server heap to 192MB for older laptops
  serverProcess = spawn(process.execPath, [serverEntry], {
    cwd: root,
    env: {
      ...process.env,
      ELECTRON_RUN_AS_NODE: "1",
      NODE_OPTIONS: "--max-old-space-size=192",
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
    width: 1360,
    height: 840,
    minWidth: 380,
    minHeight: 600,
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
      spellcheck: false,
      enableWebSQL: false,
      autoplayPolicy: "no-user-gesture-required",
      backgroundThrottling: true,
    },
  });

  mainWindow.removeMenu();
  mainWindow.loadURL(createSplashHtml());

  // Open purely external target=_blank non-app links in OS browser; keep Heartflix & YouTube embeds inside
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    try {
      const parsed = new URL(url);
      const isAppOrigin =
        parsed.hostname === "127.0.0.1" ||
        parsed.hostname === "localhost" ||
        parsed.hostname === "h2hweb.vercel.app";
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

  // Reclaim stale HTTP cache cleanly when minimized on older laptops
  mainWindow.on("minimize", () => {
    try {
      mainWindow?.webContents.session.clearCache().catch(() => {});
    } catch {
      // ignore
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
      let targetUrl = "";

      if (customUrl) {
        targetUrl = `${customUrl.replace(/\/$/, "")}/watch`;
      } else if (!wantsForceLocal()) {
        // Cloud-first skips spawning the 250MB+ embedded Node.js server process when online!
        const cloudWatchUrl = `${DEFAULT_CLOUD_URL}/watch`;
        const online = await checkUrlReachable(cloudWatchUrl, 3500);
        if (online) {
          targetUrl = cloudWatchUrl;
        }
      }

      if (!targetUrl) {
        targetUrl = await startEmbeddedServer();
      }

      mainWindow?.loadURL(targetUrl);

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

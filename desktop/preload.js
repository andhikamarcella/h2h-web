const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("HeartflixDesktop", {
  isDesktopApp: true,
  platform: process.platform,
  toggleFullscreen: () => ipcRenderer.send("hf:toggle-fullscreen"),
  setFullscreen: (value) => ipcRenderer.send("hf:set-fullscreen", Boolean(value)),
});

// Preload script — runs in renderer context with access to Node APIs
// We keep this minimal: contextIsolation is on, so only explicitly
// exposed APIs are available to the web app.
import { contextBridge } from "electron";

// Expose a small API surface to the renderer if needed in future
contextBridge.exposeInMainWorld("electronAPI", {
  platform: process.platform,
  isElectron: true,
});

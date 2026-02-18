import { app, BrowserWindow, Menu, shell } from "electron";
import { fileURLToPath } from "url";
import path from "path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isDev = process.env.NODE_ENV === "development";

// Force GPU hardware acceleration
app.commandLine.appendSwitch("enable-gpu-rasterization");
app.commandLine.appendSwitch("enable-accelerated-2d-canvas");
app.commandLine.appendSwitch("ignore-gpu-blocklist");
// Disable unused Electron features for faster startup
app.commandLine.appendSwitch("disable-background-timer-throttling");
app.commandLine.appendSwitch("disable-renderer-backgrounding");

// ─── Native macOS menu ───────────────────────────────────────────────
function buildMenu() {
  const template = [
    {
      label: "Corn's World Builder",
      submenu: [
        { label: "About Corn's World Builder", role: "about" },
        { type: "separator" },
        { label: "Hide Corn's World Builder", role: "hide", accelerator: "Cmd+H" },
        { label: "Hide Others", role: "hideOthers", accelerator: "Cmd+Alt+H" },
        { label: "Show All", role: "unhide" },
        { type: "separator" },
        { label: "Quit Corn's World Builder", role: "quit", accelerator: "Cmd+Q" },
      ],
    },
    {
      label: "Edit",
      submenu: [
        { label: "Undo", role: "undo", accelerator: "Cmd+Z" },
        { label: "Redo", role: "redo", accelerator: "Cmd+Shift+Z" },
        { type: "separator" },
        { label: "Cut", role: "cut", accelerator: "Cmd+X" },
        { label: "Copy", role: "copy", accelerator: "Cmd+C" },
        { label: "Paste", role: "paste", accelerator: "Cmd+V" },
        { label: "Select All", role: "selectAll", accelerator: "Cmd+A" },
      ],
    },
    {
      label: "View",
      submenu: [
        { label: "Reload", role: "reload", accelerator: "Cmd+R" },
        { type: "separator" },
        { label: "Actual Size", role: "resetZoom", accelerator: "Cmd+0" },
        { label: "Zoom In", role: "zoomIn", accelerator: "Cmd+=" },
        { label: "Zoom Out", role: "zoomOut", accelerator: "Cmd+-" },
        { type: "separator" },
        { label: "Toggle Full Screen", role: "togglefullscreen", accelerator: "Ctrl+Cmd+F" },
        ...(isDev
          ? [{ type: "separator" }, { label: "Developer Tools", role: "toggleDevTools", accelerator: "Cmd+Alt+I" }]
          : []),
      ],
    },
    {
      label: "Window",
      submenu: [
        { label: "Minimize", role: "minimize", accelerator: "Cmd+M" },
        { label: "Zoom", role: "zoom" },
        { type: "separator" },
        { label: "Bring All to Front", role: "front" },
      ],
    },
    {
      label: "Help",
      submenu: [
        {
          label: "Corn's World Builder on GitHub",
          click: () => shell.openExternal("https://github.com"),
        },
        {
          label: "Puter AI Docs",
          click: () => shell.openExternal("https://developer.puter.com/tutorials/free-unlimited-openai-api/"),
        },
      ],
    },
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

// ─── Create main window ──────────────────────────────────────────────
function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    titleBarStyle: "hiddenInset",   // macOS traffic lights inset into app
    vibrancy: "under-window",       // frosted glass effect on macOS
    visualEffectState: "active",
    backgroundColor: "#0c0c14",    // StoryForge dark bg (shows before load)
    show: false,                    // don't flash before ready
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      // Allow loading the Puter SDK from external URL
      webSecurity: true,
    },
  });

  // Show window once fully loaded (no white flash)
  win.once("ready-to-show", () => {
    win.show();
    if (isDev) win.webContents.openDevTools({ mode: "detach" });
  });

  // Open external links in default browser, not in app
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });

  // Load app
  if (isDev) {
    win.loadURL("http://localhost:5173");
  } else {
    win.loadFile(path.join(__dirname, "../dist/index.html"));
  }

  return win;
}

// ─── App lifecycle ───────────────────────────────────────────────────
app.whenReady().then(() => {
  buildMenu();
  createWindow();

  // macOS: re-create window when clicking dock icon
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

// Quit when all windows closed (except macOS)
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

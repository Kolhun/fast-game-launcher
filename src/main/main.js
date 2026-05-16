const path = require('path');
const { app, BrowserWindow, ipcMain } = require('electron');
const { spawn } = require('child_process');
const channels = require('../shared/ipc-channels');
const { applyAppMenu } = require('./menu');

const WINDOW_WIDTH = 1200;
const WINDOW_HEIGHT = 720;

/** @type {BrowserWindow | null} */
let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: WINDOW_WIDTH,
    height: WINDOW_HEIGHT,
    minWidth: 800,
    minHeight: 600,
    resizable: true,
    frame: false,
    backgroundColor: '#1a1a1a',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, '../preload/preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function getTargetWindow(event) {
  return BrowserWindow.fromWebContents(event.sender) ?? mainWindow;
}

function registerIpcHandlers() {
  ipcMain.handle(channels.WINDOW_MINIMIZE, (event) => {
    getTargetWindow(event)?.minimize();
  });

  ipcMain.handle(channels.WINDOW_MAXIMIZE, (event) => {
    const win = getTargetWindow(event);
    if (!win) return { maximized: false };
    if (win.isMaximized()) {
      win.unmaximize();
    } else {
      win.maximize();
    }
    return { maximized: win.isMaximized() };
  });

  ipcMain.handle(channels.WINDOW_CLOSE, (event) => {
    getTargetWindow(event)?.close();
  });

  ipcMain.handle(channels.GAME_LAUNCH, async (_event, payload) => {
    const gamePath = process.env.GAME_EXECUTABLE || payload?.executablePath;

    if (!gamePath) {
      console.log('[launcher] Demo launch — set GAME_EXECUTABLE to spawn a real binary.');
      return { ok: true, demo: true, message: 'Демо-запуск (GAME_EXECUTABLE не задан)' };
    }

    try {
      const child = spawn(gamePath, payload?.args ?? [], {
        detached: true,
        stdio: 'ignore',
      });
      child.unref();
      return { ok: true, demo: false, message: 'Игра запущена' };
    } catch (err) {
      return { ok: false, demo: false, message: err.message };
    }
  });
}

app.whenReady().then(() => {
  applyAppMenu();
  registerIpcHandlers();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

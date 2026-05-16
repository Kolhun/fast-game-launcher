const { contextBridge, ipcRenderer } = require('electron');

const CHANNELS = {
  WINDOW_MINIMIZE: 'window:minimize',
  WINDOW_MAXIMIZE: 'window:maximize',
  WINDOW_CLOSE: 'window:close',
  GAME_LAUNCH: 'game:launch',
};

contextBridge.exposeInMainWorld('launcher', {
  minimize: () => ipcRenderer.invoke(CHANNELS.WINDOW_MINIMIZE),
  maximize: () => ipcRenderer.invoke(CHANNELS.WINDOW_MAXIMIZE),
  close: () => ipcRenderer.invoke(CHANNELS.WINDOW_CLOSE),
  launchGame: (options) => ipcRenderer.invoke(CHANNELS.GAME_LAUNCH, options),
});

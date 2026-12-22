const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronApi', {
  isElectron: true,
  printSheet: (options) => ipcRenderer.invoke('print-sheet', options ?? {}),
  openExternal: (url) => ipcRenderer.invoke('open-external', url),
});

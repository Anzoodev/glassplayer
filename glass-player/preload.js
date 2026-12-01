const { contextBridge, ipcRenderer: ipc } = require('electron');
contextBridge.exposeInMainWorld('api', {
  close: () => ipc.send('win', 'close'),
  minimize: () => ipc.send('win', 'min'),
  maximize: () => ipc.send('win', 'max'),
  getCfg: () => ipc.invoke('cfg:get'),
  setCfg: c => ipc.invoke('cfg:set', c),
  scSearch: q => ipc.invoke('sc:search', q),
  scStream: id => ipc.invoke('sc:stream', id)
});

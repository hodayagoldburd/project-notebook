
import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

const api = {
  createNotebook: (title) => {
    return ipcRenderer.invoke('notebook:create', title)
  },

  openNotebook: () => {
    return ipcRenderer.invoke('notebook:open')
  },

  saveNotebook: (notebook) => {
    return ipcRenderer.invoke('notebook:save', notebook)
  }
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  window.electron = electronAPI
  window.api = api
}

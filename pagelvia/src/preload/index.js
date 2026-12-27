import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

const api = {
  createNotebook: title =>
    ipcRenderer.invoke('notebook:create', title),

  openNotebook: () =>
    ipcRenderer.invoke('notebook:open'),

  saveNotebook: notebook =>
    ipcRenderer.invoke('notebook:save', notebook),

  getLibrary: () =>
    ipcRenderer.invoke('library:get')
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
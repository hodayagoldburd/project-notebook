import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

const api = {
  createNotebook: (title, color) =>
  ipcRenderer.invoke('notebook:create', title, color),

  openNotebook: () =>
    ipcRenderer.invoke('notebook:open'),

  saveNotebook: notebook =>
    ipcRenderer.invoke('notebook:save', notebook),

  getLibrary: () =>
    ipcRenderer.invoke('library:get'),

  openFromLibrary: entryId =>
    ipcRenderer.invoke('library:open', entryId),

  renameNotebook: (entryId, title) =>
  ipcRenderer.invoke('library:rename', entryId, title),

  getWindowContext: () =>
    ipcRenderer.invoke('window:get-context'),

  showLibrary: () =>
    ipcRenderer.invoke('window:show-library')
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
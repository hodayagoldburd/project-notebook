import { app, BrowserWindow, ipcMain, dialog } from 'electron'
import { join } from 'node:path'
import { realpath } from 'node:fs/promises'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'

import icon from '../../resources/icon.png?asset'

import { notebookService } from './services/notebook.service'
import { libraryService } from './services/library.service'
import { windowManager } from './managers/window.manager'


const openedNotebooks = new WeakMap()
const notebookWindows = new Map()

let libraryWindow = null


function createAppWindow(options = {}) {
  return windowManager.createWindow({
    preloadPath: join(__dirname, '../preload/index.js'),

    rendererPath: join(__dirname, '../renderer/index.html'),

    rendererUrl: is.dev
      ? process.env['ELECTRON_RENDERER_URL']
      : undefined,

    icon,

    ...options
  })
}


function focusWindow(window) {
  if (window.isMinimized()) {
    window.restore()
  }

  window.show()
  window.focus()
}


function createLibraryWindow() {
  if (libraryWindow && !libraryWindow.isDestroyed()) {
    focusWindow(libraryWindow)
    return libraryWindow
  }

  libraryWindow = createAppWindow({
    title: 'Pagelvia — My Library',
    width: 1100,
    height: 750
  })

  libraryWindow.on('closed', () => {
    libraryWindow = null
  })

  return libraryWindow
}


async function openNotebookWindow(result) {
  if (result.canceled) return

  const filePath = await realpath(result.filePath)

  const existingWindow = notebookWindows.get(filePath)

  if (existingWindow && !existingWindow.isDestroyed()) {
    focusWindow(existingWindow)
    return existingWindow
  }

  const notebookWindow = createAppWindow({
    title: `Pagelvia — ${result.notebook.title}`,
    width: 1100,
    height: 800
  })

  openedNotebooks.set(notebookWindow.webContents, {
    ...result,
    filePath
  })

  notebookWindows.set(filePath, notebookWindow)

  notebookWindow.on('closed', () => {
    notebookWindows.delete(filePath)
  })

  notebookWindow.webContents.on(
    'will-prevent-unload',
    event => {
      const choice = dialog.showMessageBoxSync(notebookWindow, {
        type: 'warning',
        title: 'Unsaved changes',
        message: 'This notebook has unsaved changes.',
        buttons: ['Keep editing', 'Discard changes'],
        defaultId: 0,
        cancelId: 0
      })

      if (choice === 1) {
        event.preventDefault()
      }
    }
  )

  return notebookWindow
}


app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.pagelvia.desktop')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })


  // Get window context

  ipcMain.handle('window:get-context', event => {
    const opened = openedNotebooks.get(event.sender)

    if (opened) {
      return {
        view: 'editor',
        ...opened
      }
    }

    if (
      libraryWindow &&
      !libraryWindow.isDestroyed() &&
      event.sender === libraryWindow.webContents
    ) {
      return {
        view: 'library'
      }
    }

    throw new Error('Unknown application window')
  })


  // Show library

  ipcMain.handle('window:show-library', () => {
    createLibraryWindow()
  })


  // Create notebook

  ipcMain.handle('notebook:create', async (event, title, color) => {
    const parentWindow = BrowserWindow.fromWebContents(event.sender)

    if (!parentWindow) {
      throw new Error('Application window not found')
    }

   const result = await notebookService.createNotebook(
  parentWindow,
  title,
  color
)

    if (result.canceled) {
      return { canceled: true }
    }

    try {
      await libraryService.rememberNotebook(
        result.notebook,
        result.filePath
      )
    } catch (error) {
      console.error('Library update failed:', error)
    }

    await openNotebookWindow(result)

    return { canceled: false }
  })


  // Open external notebook

  ipcMain.handle('notebook:open', async event => {
    const parentWindow = BrowserWindow.fromWebContents(event.sender)

    if (!parentWindow) {
      throw new Error('Application window not found')
    }

    const result = await notebookService.openNotebook(
      parentWindow
    )

    if (result.canceled) {
      return { canceled: true }
    }

    await openNotebookWindow(result)

    return { canceled: false }
  })


  // Open notebook from library

  ipcMain.handle('library:open', async (event, entryId) => {
    const library = await libraryService.getLibrary()

    const entry = library.find(item => item.id === entryId)

    if (!entry) {
      throw new Error('Notebook not found in library')
    }

    try {
      const result = await notebookService.readNotebook(
        entry.filePath
      )

      await openNotebookWindow(result)

      return { canceled: false }

    } catch (error) {
      if (error.code === 'ENOENT') {
        throw new Error(
          'Notebook file is missing or has been moved'
        )
      }

      throw error
    }
  })

  // Rename notebook

ipcMain.handle(
  'library:rename',
  async (event, entryId, title) => {
    if (
      !libraryWindow ||
      libraryWindow.isDestroyed() ||
      event.sender !== libraryWindow.webContents
    ) {
      throw new Error('Invalid library window')
    }

    const library = await libraryService.getLibrary()

    const entry = library.find(
      item => item.id === entryId
    )

    if (!entry) {
      throw new Error('Notebook not found in library')
    }

    const filePath = await realpath(entry.filePath)

    const existingWindow = notebookWindows.get(filePath)

    if (existingWindow && !existingWindow.isDestroyed()) {
      throw new Error(
        'Please close the notebook before renaming it'
      )
    }

    const updatedNotebook =
      await notebookService.renameNotebook(
        filePath,
        entry.notebookId,
        title
      )

    try {
      return await libraryService.updateNotebookTitle(
        entryId,
        updatedNotebook.title
      )
    } catch (error) {
      console.error('Library update failed:', error)

      throw new Error(
        'Notebook was renamed, but the library could not be updated. Please retry.'
      )
    }
  }
)

  // Save notebook

  ipcMain.handle('notebook:save', async (event, notebook) => {
    const opened = openedNotebooks.get(event.sender)

    if (!opened) {
      throw new Error('No notebook is currently open')
    }

    const savedNotebook = await notebookService.saveNotebook(
      opened.filePath,
      opened.notebook,
      notebook
    )

    openedNotebooks.set(event.sender, {
      ...opened,
      notebook: savedNotebook
    })

    return savedNotebook
  })


  // Get library

  ipcMain.handle('library:get', async () => {
    return libraryService.getLibrary()
  })


  createLibraryWindow()


  app.on('activate', () => {
    createLibraryWindow()
  })
})


app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
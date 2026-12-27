
import { app, shell, BrowserWindow, ipcMain } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { notebookService } from './services/notebook.service'
import { libraryService } from './services/library.service'

const openedNotebooks = new WeakMap()

function createWindow() {
  const mainWindow = new BrowserWindow({
    title: 'Pagelvia',
    width: 900,
    height: 670,
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.pagelvia.desktop')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // Create notebook
  ipcMain.handle('notebook:create', async (event, title) => {
    const parentWindow = BrowserWindow.fromWebContents(event.sender)

    if (!parentWindow) {
      throw new Error('Application window not found')
    }

    const result = await notebookService.createNotebook(
      parentWindow,
      title
    )

    if (!result.canceled) {
  openedNotebooks.set(event.sender, result)

  try {
    await libraryService.rememberNotebook(
      result.notebook,
      result.filePath
    )
  } catch (error) {
    console.error('Library update failed:', error)
  }
}

    return result
  })

  // Open notebook
  ipcMain.handle('notebook:open', async (event) => {
    const parentWindow = BrowserWindow.fromWebContents(event.sender)

    if (!parentWindow) {
      throw new Error('Application window not found')
    }

    const result = await notebookService.openNotebook(parentWindow)

    if (!result.canceled) {
  openedNotebooks.set(event.sender, result)

  try {
    await libraryService.rememberNotebook(
      result.notebook,
      result.filePath
    )
  } catch (error) {
    console.error('Library update failed:', error)
  }
}

    return result
  })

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

  // Temporary library test
  // libraryService.getLibrary()
  //   .then(library => console.log('Library:', library))
  //   .catch(error => console.error(error))

// Get library
ipcMain.handle('library:get', async () => {
  return libraryService.getLibrary()
})

  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

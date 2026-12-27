import { BrowserWindow, shell } from 'electron'

function createWindow({
  title = 'Pagelvia',
  width = 900,
  height = 670,
  preloadPath,
  rendererPath,
  rendererUrl,
  icon
}) {
  const window = new BrowserWindow({
    title,
    width,
    height,
    show: false,
    autoHideMenuBar: true,

    resizable: true,
    minimizable: true,
    maximizable: true,
    fullscreenable: true,

    ...(process.platform === 'linux' ? { icon } : {}),

    webPreferences: {
      preload: preloadPath,
      sandbox: false
    }
  })

  window.on('ready-to-show', () => {
    window.show()
  })

  window.webContents.setWindowOpenHandler(details => {
    shell.openExternal(details.url)

    return { action: 'deny' }
  })

  if (rendererUrl) {
    window.loadURL(rendererUrl)
  } else {
    window.loadFile(rendererPath)
  }

  return window
}

export const windowManager = {
  createWindow
}
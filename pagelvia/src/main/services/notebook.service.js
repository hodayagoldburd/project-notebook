
import { app, dialog } from 'electron'
import {
  writeFile,
  readFile,
  rename,
  unlink
} from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { join } from 'node:path'
import { DEFAULT_NOTEBOOK_COLOR } from '../../shared/notebook.constants'  

async function createNotebook(
  parentWindow,
  title,
  color = DEFAULT_NOTEBOOK_COLOR
) {
  if (typeof title !== 'string' || !title.trim()) {
    throw new Error('Notebook title is required')
  }

  title = title.trim()

  if (
  typeof color !== 'string' ||
  !/^#[0-9a-fA-F]{6}$/.test(color)
) {
  throw new Error('Invalid notebook color')
}

  const now = new Date().toISOString()

  const notebook = {
    format: 'pagelvia',
    version: 1,
    id: randomUUID(),
    title,
    color: color.toLowerCase(),
    createdAt: now,
    updatedAt: now,
    sections: [
      {
        id: randomUUID(),
        title: 'General',
        pages: [
          {
            id: randomUUID(),
            title: 'First page',
            content: ''
          }
        ]
      }
    ]
  }

  const safeTitle = title.replace(/[<>:"/\\|?*\x00-\x1F]/g, '_')

  const result = await dialog.showSaveDialog(parentWindow, {
    title: 'Create new notebook',
    defaultPath: join(
      app.getPath('documents'),
      `${safeTitle}.pglv`
    ),
    filters: [
      {
        name: 'Pagelvia Notebook',
        extensions: ['pglv']
      }
    ]
  })

  if (result.canceled || !result.filePath) {
    return { canceled: true }
  }

  const filePath = result.filePath.toLowerCase().endsWith('.pglv')
    ? result.filePath
    : `${result.filePath}.pglv`

  await writeFile(
    filePath,
    JSON.stringify(notebook, null, 2),
    { encoding: 'utf8', flag: 'wx' }
  )

  return {
    canceled: false,
    filePath,
    notebook
  }
}


async function openNotebook(parentWindow) {
  const result = await dialog.showOpenDialog(parentWindow, {
    title: 'Open notebook',
    properties: ['openFile'],
    filters: [
      {
        name: 'Pagelvia Notebook',
        extensions: ['pglv']
      }
    ]
  })

  if (result.canceled || !result.filePaths.length) {
    return { canceled: true }
  }

  return readNotebook(result.filePaths[0])
}


async function readNotebook(filePath) {
  const content = await readFile(filePath, 'utf8')

  const notebook = JSON.parse(content)

  if (
    notebook?.format !== 'pagelvia' ||
    notebook.version !== 1 ||
    typeof notebook.title !== 'string' ||
    !Array.isArray(notebook.sections)
  ) {
    throw new Error('Invalid Pagelvia notebook')
  }

  if (
    !notebook.sections.every(section =>
      section &&
      typeof section.id === 'string' &&
      typeof section.title === 'string' &&
      Array.isArray(section.pages) &&
      section.pages.every(page =>
        page &&
        typeof page.id === 'string' &&
        typeof page.title === 'string' &&
        typeof page.content === 'string'
      )
    )
  ) {
    throw new Error('Invalid notebook structure')
  }

  return {
    canceled: false,
    filePath,
    notebook
  }
}


async function saveNotebook(filePath, originalNotebook, notebook) {
  if (notebook?.id !== originalNotebook.id) {
    throw new Error('Notebook ID does not match')
  }

  const currentContent = await readFile(filePath, 'utf8')
  const currentNotebook = JSON.parse(currentContent)

  if (
    JSON.stringify(currentNotebook) !==
    JSON.stringify(originalNotebook)
  ) {
    throw new Error('The notebook was changed outside Pagelvia')
  }

  const updatedNotebook = {
    ...notebook,
    updatedAt: new Date().toISOString()
  }

  const tempPath = `${filePath}.${randomUUID()}.tmp`

  try {
    await writeFile(
      tempPath,
      JSON.stringify(updatedNotebook, null, 2),
      { encoding: 'utf8', flag: 'wx' }
    )

    await rename(tempPath, filePath)
  } finally {
    await unlink(tempPath).catch(() => {})
  }

  return updatedNotebook
}

async function renameNotebook(filePath, expectedNotebookId, title) {
  if (typeof title !== 'string' || !title.trim()) {
    throw new Error('Notebook title is required')
  }

  const result = await readNotebook(filePath)

  const notebook = result.notebook

  if (
    typeof expectedNotebookId !== 'string' ||
    notebook.id !== expectedNotebookId
  ) {
    throw new Error('Notebook ID does not match')
  }

  const newTitle = title.trim()

  if (notebook.title === newTitle) {
    return notebook
  }

  const updatedNotebook = {
    ...notebook,
    title: newTitle
  }

  return saveNotebook(
    filePath,
    notebook,
    updatedNotebook
  )
}

export const notebookService = {
  createNotebook,
  openNotebook,
  readNotebook,
  saveNotebook,
  renameNotebook
}

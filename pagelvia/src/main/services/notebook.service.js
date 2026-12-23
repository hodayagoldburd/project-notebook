
import { app, dialog } from 'electron'
import { writeFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { join } from 'node:path'

async function createNotebook(parentWindow, title) {
  if (typeof title !== 'string' || !title.trim()) {
    throw new Error('Notebook title is required')
  }

  title = title.trim()

  const now = new Date().toISOString()

  const notebook = {
    format: 'pagelvia',
    version: 1,
    id: randomUUID(),
    title,
    color: '#236e6a',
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

export const notebookService = {
  createNotebook
}

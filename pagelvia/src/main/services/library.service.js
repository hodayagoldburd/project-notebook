import { app } from 'electron'
import {
  readFile,
  writeFile,
  rename,
  unlink
} from 'node:fs/promises'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'

function getLibraryPath() {
  return join(app.getPath('userData'), 'library.json')
}

async function getLibrary() {
  try {
    const content = await readFile(
      getLibraryPath(),
      'utf8'
    )

    return JSON.parse(content)
  } catch (error) {
    if (error.code === 'ENOENT') {
      return []
    }

    throw error
  }
}

async function saveLibrary(library) {
  const filePath = getLibraryPath()
  const tempPath = `${filePath}.${randomUUID()}.tmp`

  try {
    await writeFile(
      tempPath,
      JSON.stringify(library, null, 2),
      'utf8'
    )

    await rename(tempPath, filePath)
  } finally {
    await unlink(tempPath).catch(() => {})
  }
}

async function rememberNotebook(notebook, filePath) {
  const library = await getLibrary()

  const existingIndex = library.findIndex(
    item => item.filePath === filePath
  )

  const entry = {
    id: randomUUID(),
    notebookId: notebook.id,
    title: notebook.title,
    category: notebook.category || 'Uncategorized',
    color: notebook.color || '#667849',
    filePath,
    lastOpenedAt: new Date().toISOString()
  }

  if (existingIndex === -1) {
    library.push(entry)
  } else {
    library[existingIndex] = {
      ...entry,
      id: library[existingIndex].id
    }
  }

  await saveLibrary(library)

  return library
}

async function updateNotebookTitle(entryId, title) {
  const library = await getLibrary()

  const entryIndex = library.findIndex(
    item => item.id === entryId
  )

  if (entryIndex === -1) {
    throw new Error('Notebook not found in library')
  }

  library[entryIndex] = {
    ...library[entryIndex],
    title
  }

  await saveLibrary(library)

  return library
}

export const libraryService = {
  getLibrary,
  saveLibrary,
  rememberNotebook,
  updateNotebookTitle
}
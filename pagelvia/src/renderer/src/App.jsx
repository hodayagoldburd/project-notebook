import { useState, useEffect } from 'react'
import AppHeader from './components/AppHeader'
import NotebookLibrary from './components/NotebookLibrary'
import NotebookEditor from './components/NotebookEditor'

function App() {
  const [title, setTitle] = useState('')
  const [notebook, setNotebook] = useState(null)
  const [filePath, setFilePath] = useState('')
  const [activePageId, setActivePageId] = useState(null)
  const [message, setMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isDirty, setIsDirty] = useState(false)
  const [view, setView] = useState(null)
  const [library, setLibrary] = useState([])


  const pages = notebook?.sections.flatMap(
    section => section.pages
  ) || []

  const activePage = pages.find(
    page => page.id === activePageId
  )
const [notebookColor, setNotebookColor] = useState(undefined)

  // Initialize current window

  useEffect(() => {
    let ignore = false

    async function initializeWindow() {
      try {
        const context = await window.api.getWindowContext()

        if (ignore) return

        if (context.view === 'library') {
          const result = await window.api.getLibrary()

          if (ignore) return

          setLibrary(result)
          document.title = 'Pagelvia — My Library'
        }

        if (context.view === 'editor') {
          setNotebook(context.notebook)
          setFilePath(context.filePath)

          const firstPage = context.notebook.sections
            .flatMap(section => section.pages)[0]

          setActivePageId(firstPage?.id || null)

          document.title =
            `Pagelvia — ${context.notebook.title}`
        }

        setView(context.view)

      } catch (error) {
        if (!ignore) {
          setMessage(error.message)
        }
      }
    }

    initializeWindow()

    return () => {
      ignore = true
    }
  }, [])


  // Prevent accidental closing

  useEffect(() => {
    function handleBeforeUnload(event) {
      if (isDirty) {
        event.preventDefault()
        event.returnValue = ''
      }
    }

    window.addEventListener(
      'beforeunload',
      handleBeforeUnload
    )

    return () => {
      window.removeEventListener(
        'beforeunload',
        handleBeforeUnload
      )
    }
  }, [isDirty])


  async function refreshLibrary() {
    const result = await window.api.getLibrary()

    setLibrary(result)
  }


  async function onCreateNotebook() {
    if (!title.trim() || isLoading) return

    setIsLoading(true)
    setMessage('')

    try {
     const result = await window.api.createNotebook(
  title,
  notebookColor
)

     if (!result.canceled) {
  setTitle('')
  setNotebookColor(undefined)
  await refreshLibrary()
}

    } catch (error) {
      setMessage(error.message)

    } finally {
      setIsLoading(false)
    }
  }


  async function onOpenNotebook() {
    if (isLoading) return

    setIsLoading(true)
    setMessage('')

    try {
      await window.api.openNotebook()

    } catch (error) {
      setMessage(error.message)

    } finally {
      setIsLoading(false)
    }
  }


  async function onOpenFromLibrary(entryId) {
    if (isLoading) return

    setIsLoading(true)
    setMessage('')

    try {
      await window.api.openFromLibrary(entryId)

    } catch (error) {
      setMessage(error.message)

    } finally {
      setIsLoading(false)
    }
  }

  async function onRenameNotebook(entryId, newTitle) {
  if (isLoading) {
    throw new Error('Another operation is in progress')
  }

  setIsLoading(true)
  setMessage('')

  try {
    const updatedLibrary =
      await window.api.renameNotebook(
        entryId,
        newTitle
      )

    setLibrary(updatedLibrary)
    setMessage('Notebook renamed successfully')

  } finally {
    setIsLoading(false)
  }
}

  async function onShowLibrary() {
    try {
      await window.api.showLibrary()

    } catch (error) {
      setMessage(error.message)
    }
  }


  function onUpdatePage(content) {
    if (isLoading) return

    setNotebook(prev => ({
      ...prev,
      sections: prev.sections.map(section => ({
        ...section,
        pages: section.pages.map(page =>
          page.id === activePageId
            ? { ...page, content }
            : page
        )
      }))
    }))

    setIsDirty(true)
    setMessage('')
  }


  async function onSaveNotebook() {
    if (!notebook || !isDirty || isLoading) return

    setIsLoading(true)
    setMessage('')

    try {
      const savedNotebook =
        await window.api.saveNotebook(notebook)

      setNotebook(savedNotebook)
      setIsDirty(false)
      setMessage('Notebook saved successfully')

    } catch (error) {
      setMessage(error.message)

    } finally {
      setIsLoading(false)
    }
  }


  if (!view) {
    return (
      <main className="app">
        <p className="status-message" role="status">
          {message || 'Loading Pagelvia...'}
        </p>
      </main>
    )
  }


  return (
    <main className="app">

      <AppHeader
        title={title}
        onTitleChange={setTitle}
        onCreate={onCreateNotebook}
        onOpen={onOpenNotebook}
        onSave={onSaveNotebook}
        onShowLibrary={onShowLibrary}
        isLoading={isLoading}
        isDirty={isDirty}
        hasNotebook={Boolean(notebook)}
        view={view}
        notebookColor={notebookColor}
onNotebookColorChange={setNotebookColor}
      />

      {isDirty && (
        <p className="unsaved-message">
          You have unsaved changes
        </p>
      )}

      {view === 'library' && (
        <NotebookLibrary
  library={library}
  onOpenNotebook={onOpenFromLibrary}
  onRenameNotebook={onRenameNotebook}
  isLoading={isLoading}
/>
      )}

      {view === 'editor' && notebook && (
        <NotebookEditor
          notebook={notebook}
          activePage={activePage}
          activePageId={activePageId}
          onSelectPage={setActivePageId}
          onUpdatePage={onUpdatePage}
          isLoading={isLoading}
        />
      )}

      {message && (
        <p className="status-message" role="status">
          {message}
        </p>
      )}

      <footer className="app-footer">
        <span>{filePath || 'Local library'}</span>

        {notebook && (
          <span>
            {isDirty ? 'Unsaved changes' : 'Saved'}
          </span>
        )}
      </footer>

    </main>
  )
}

export default App
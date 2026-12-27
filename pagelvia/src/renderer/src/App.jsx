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
  const [view, setView] = useState('library')
  const [library, setLibrary] = useState([])

  const pages = notebook?.sections.flatMap(
    section => section.pages
  ) || []

  const activePage = pages.find(
    page => page.id === activePageId
  )


useEffect(() => {
  if (view !== 'library') return

  let ignore = false

  window.api.getLibrary()
    .then(result => {
      if (!ignore) {
        setLibrary(result)
      }
    })
    .catch(error => {
      if (!ignore) {
        setMessage(error.message)
      }
    })

  return () => {
    ignore = true
  }
}, [view])

  function loadNotebook(result) {
    if (result.canceled) return

    setNotebook(result.notebook)
    setFilePath(result.filePath)
    setIsDirty(false)

    const firstPage = result.notebook.sections
      .flatMap(section => section.pages)[0]

    setActivePageId(firstPage?.id || null)
    setView('editor')
  }

  async function onCreateNotebook() {
    if (!title.trim() || isDirty || isLoading) return

    setIsLoading(true)
    setMessage('')

    try {
      const result = await window.api.createNotebook(title)

      loadNotebook(result)

      if (!result.canceled) {
        setTitle('')
      }
    } catch (error) {
      setMessage(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  async function onOpenNotebook() {
    if (isDirty || isLoading) return

    setIsLoading(true)
    setMessage('')

    try {
      const result = await window.api.openNotebook()

      loadNotebook(result)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  function onUpdatePage(content) {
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

  return (
    <main className="app">
      <AppHeader
        title={title}
        onTitleChange={setTitle}
        onCreate={onCreateNotebook}
        onOpen={onOpenNotebook}
        onSave={onSaveNotebook}
        onShowLibrary={() => setView('library')}
        isLoading={isLoading}
        isDirty={isDirty}
        hasNotebook={Boolean(notebook)}
        view={view}
      />

      {isDirty && (
        <p className="unsaved-message">
          You have unsaved changes
        </p>
      )}

      {view === 'library' && (
  <NotebookLibrary library={library} />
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

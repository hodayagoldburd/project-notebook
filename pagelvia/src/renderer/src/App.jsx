
import { useState } from 'react'

function App() {
  const [title, setTitle] = useState('')
  const [notebook, setNotebook] = useState(null)
  const [filePath, setFilePath] = useState('')
  const [activePageId, setActivePageId] = useState(null)
  const [message, setMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const pages = notebook?.sections.flatMap(
    section => section.pages
  ) || []

  const activePage = pages.find(
    page => page.id === activePageId
  )

  function loadNotebook(result) {
    if (result.canceled) return

    setNotebook(result.notebook)
    setFilePath(result.filePath)

    const firstPage = result.notebook.sections
      .flatMap(section => section.pages)[0]

    setActivePageId(firstPage?.id || null)
  }

  async function onCreateNotebook() {
    if (!title.trim()) return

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

  return (
    <main className="app">
      <header>
        <h1>Pagelvia</h1>

        <input
          type="text"
          placeholder="Notebook name"
          value={title}
          onChange={ev => setTitle(ev.target.value)}
        />

        <button
          onClick={onCreateNotebook}
          disabled={!title.trim() || isLoading}
        >
          Create Notebook
        </button>

        <button
          onClick={onOpenNotebook}
          disabled={isLoading}
        >
          Open Notebook
        </button>
      </header>

      {notebook && (
        <div className="notebook-layout">
          <aside className="notebook-sidebar">
            <h2>{notebook.title}</h2>

            {notebook.sections.map(section => (
              <div key={section.id}>
                <h3>{section.title}</h3>

                {section.pages.map(page => (
                  <button
                    key={page.id}
                    onClick={() => setActivePageId(page.id)}
                    className={
                      activePageId === page.id ? 'active' : ''
                    }
                  >
                    {page.title}
                  </button>
                ))}
              </div>
            ))}
          </aside>

          <section className="notebook-content">
            {activePage && (
              <>
                <h2>{activePage.title}</h2>
                <p>{activePage.content || 'Empty page'}</p>
              </>
            )}
          </section>
        </div>
      )}

      {message && <p>{message}</p>}

      {filePath && <footer>{filePath}</footer>}
    </main>
  )
}

export default App

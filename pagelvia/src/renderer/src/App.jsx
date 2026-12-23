
import { useState } from 'react'

function App() {
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [isCreating, setIsCreating] = useState(false)

  async function onCreateNotebook() {
    if (!title.trim()) return

    setIsCreating(true)
    setMessage('')

    try {
      const result = await window.api.createNotebook(title)

      if (result.canceled) {
        setMessage('Creation canceled')
        return
      }

      setMessage(`Notebook created: ${result.filePath}`)
      setTitle('')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <main className="app">
      <h1>Pagelvia</h1>

      <h2>Create a new notebook</h2>

      <input
        type="text"
        placeholder="Notebook name"
        value={title}
        onChange={(ev) => setTitle(ev.target.value)}
      />

      <button
        onClick={onCreateNotebook}
        disabled={!title.trim() || isCreating}
      >
        {isCreating ? 'Creating...' : 'Create Notebook'}
      </button>

      {message && <p>{message}</p>}
    </main>
  )
}

export default App

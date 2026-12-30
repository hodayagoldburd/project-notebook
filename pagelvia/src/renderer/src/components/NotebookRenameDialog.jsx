import { useEffect, useRef, useState } from 'react'

export default function NotebookRenameDialog({
  notebook,
  onRename,
  onClose,
  isLoading
}) {
  const [title, setTitle] = useState(notebook.title)
  const [error, setError] = useState('')

  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current

    dialog.showModal()

    return () => {
      dialog.close()
    }
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()

    if (!title.trim() || isLoading) return

    setError('')

    try {
      await onRename(notebook.id, title.trim())
      onClose()

    } catch (error) {
      setError(error.message)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="app-dialog"
      aria-labelledby="rename-dialog-title"
      onCancel={event => {
        event.preventDefault()

        if (!isLoading) {
          onClose()
        }
      }}
    >
      <form
        className="dialog-form"
        onSubmit={handleSubmit}
      >

        <h2 id="rename-dialog-title">
          Rename notebook
        </h2>

        <label htmlFor="rename-notebook-title">
          Notebook name
        </label>

        <input
          id="rename-notebook-title"
          type="text"
          value={title}
          onChange={event => {
            setTitle(event.target.value)
            setError('')
          }}
          disabled={isLoading}
          dir="auto"
          autoFocus
        />

        {error && (
          <p className="dialog-error" role="alert">
            {error}
          </p>
        )}

        <div className="dialog-actions">

          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="primary-btn"
            disabled={
              !title.trim() ||
              title.trim() === notebook.title ||
              isLoading
            }
          >
            {isLoading ? 'Saving...' : 'Save'}
          </button>

        </div>

      </form>
    </dialog>
  )
}
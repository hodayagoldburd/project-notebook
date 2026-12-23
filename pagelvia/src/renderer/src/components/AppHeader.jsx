
export default function AppHeader({
  title,
  onTitleChange,
  onCreate,
  onOpen,
  onSave,
  onShowLibrary,
  isLoading,
  isDirty,
  hasNotebook,
  view
}) {
  return (
    <header className="app-header">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true"></span>
        <h1>Pagelvia</h1>
      </div>

      <nav className="header-actions">
        <button
          onClick={onShowLibrary}
          aria-pressed={view === 'library'}
        >
          My Library
        </button>

        <input
          type="text"
          aria-label="Notebook name"
          placeholder="Notebook name"
          value={title}
          onChange={ev => onTitleChange(ev.target.value)}
        />

        <button
          className="primary-btn"
          onClick={onCreate}
          disabled={!title.trim() || isLoading || isDirty}
        >
          New Notebook
        </button>

        <button
          onClick={onOpen}
          disabled={isLoading || isDirty}
        >
          Open
        </button>

        <button
          onClick={onSave}
          disabled={!hasNotebook || !isDirty || isLoading}
        >
          Save
        </button>
      </nav>
    </header>
  )
}

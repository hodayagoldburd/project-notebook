import NotebookColorPicker from './NotebookColorPicker'

import {
  DEFAULT_NOTEBOOK_COLOR
} from '../../../shared/notebook.constants'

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
  notebookColor,
onNotebookColorChange,
  view
}) {
  return (
    <header className="app-header">

      <div className="brand">
        <span className="brand-mark" aria-hidden="true" />
        <h1>Pagelvia</h1>
      </div>

      <nav className="header-actions">

        {view === 'library' && (
          <>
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
              disabled={!title.trim() || isLoading}
            >
              New Notebook
            </button>

            <details className="header-color-picker">
  <summary className="header-color-trigger">
    <span
      className="selected-color-swatch"
      style={{
        '--selected-color':
          notebookColor ?? DEFAULT_NOTEBOOK_COLOR
      }}
      aria-hidden="true"
    />

    Cover color
  </summary>

  <div className="header-color-panel">
    <NotebookColorPicker
      value={notebookColor}
      onChange={onNotebookColorChange}
      allowDefault
      disabled={isLoading}
    />
  </div>
</details>

            <button
              onClick={onOpen}
              disabled={isLoading}
            >
              Open
            </button>
          </>
        )}

        {view === 'editor' && (
          <>
            <button onClick={onShowLibrary}>
              My Library
            </button>

            <button
              className="primary-btn"
              onClick={onSave}
              disabled={!hasNotebook || !isDirty || isLoading}
            >
              Save
            </button>
          </>
        )}

      </nav>
    </header>
  )
}
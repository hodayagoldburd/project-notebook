import NotebookContextMenu from './NotebookContextMenu'

export default function NotebookCover({
  notebook,
  isLoading,
  menuOpen,
  onOpen,
  onToggleMenu,
  onCloseMenu,
  onRename
}) {
  return (
    <div
      className="book-item"
      onBlur={event => {
        if (
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          onCloseMenu()
        }
      }}
      onKeyDown={event => {
        if (event.key === 'Escape') {
          onCloseMenu()
          event.currentTarget
            .querySelector('.book-menu-toggle')
            ?.focus()
        }
      }}
    >

      <button
        type="button"
        className="book-cover"
        style={{
          '--book-color': notebook.color || '#667849'
        }}
        onClick={onOpen}
        disabled={isLoading}
        title={`Open ${notebook.title}`}
      >
        <span className="book-title">
          {notebook.title}
        </span>
      </button>

      <button
        type="button"
        className="book-menu-toggle"
        aria-label={`Actions for ${notebook.title}`}
        aria-expanded={menuOpen}
        onClick={onToggleMenu}
        disabled={isLoading}
      >
        ⋮
      </button>

      {menuOpen && (
        <NotebookContextMenu
          onRename={onRename}
          isLoading={isLoading}
        />
      )}

    </div>
  )
}

export default function NotebookLibrary({
  notebook,
  onOpenNotebook
}) {
  return (
    <section className="library-view">
      <div className="library-heading">
        <h2>My Library</h2>

        <span className="notebook-count">
          {notebook ? '1 notebook' : '0 notebooks'}
        </span>
      </div>

      <section className="bookshelf">
        <h3>{notebook?.category || 'Uncategorized'}</h3>

        <div className="shelf-space">
          {notebook ? (
            <button
              className="book-cover"
              style={{
                '--book-color': notebook.color || '#667849'
              }}
              onClick={onOpenNotebook}
            >
              <span className="book-title">
                {notebook.title}
              </span>
            </button>
          ) : (
            <p className="empty-shelf">
              Create or open your first notebook.
            </p>
          )}
        </div>

        <div className="shelf-board"></div>
      </section>
    </section>
  )
}

function NotebookLibrary({ library }) {
  const shelves = library.reduce((acc, notebook) => {
    const category = notebook.category || 'Uncategorized'

    if (!acc[category]) {
      acc[category] = []
    }

    acc[category].push(notebook)

    return acc
  }, Object.create(null))

  return (
    <section className="library-view">
      <div className="library-heading">
        <h1>My Library</h1>

        <span className="notebook-count">
          {library.length} notebooks
        </span>
      </div>

      {library.length === 0 && (
        <div className="bookshelf">
          <h3>Uncategorized</h3>

          <div className="shelf-space">
            <p className="empty-shelf">
              Your library is waiting for its first notebook
            </p>
          </div>

          <div className="shelf-board" />
        </div>
      )}

      {Object.entries(shelves).map(([category, notebooks]) => (
        <div className="bookshelf" key={category}>
          <h3>{category}</h3>

          <div className="shelf-space">
            {notebooks.map(notebook => (
              <div
                key={notebook.id}
                className="book-cover"
                style={{
                  '--book-color': notebook.color || '#667849'
                }}
              >
                <span className="book-title">
                  {notebook.title}
                </span>
              </div>
            ))}
          </div>

          <div className="shelf-board" />
        </div>
      ))}
    </section>
  )
}

export default NotebookLibrary
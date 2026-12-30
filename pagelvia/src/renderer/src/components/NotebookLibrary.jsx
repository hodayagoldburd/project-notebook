import { useState } from 'react'

import NotebookCover from './NotebookCover'
import NotebookRenameDialog from './NotebookRenameDialog'

function NotebookLibrary({
  library,
  onOpenNotebook,
  onRenameNotebook,
  isLoading
}) {
  const [openMenuId, setOpenMenuId] = useState(null)
  const [renameTarget, setRenameTarget] = useState(null)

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

      {Object.entries(shelves).map(
        ([category, notebooks]) => (

          <div className="bookshelf" key={category}>
            <h3>{category}</h3>

            <div className="shelf-space">

              {notebooks.map(notebook => (
                <NotebookCover
                  key={notebook.id}
                  notebook={notebook}
                  isLoading={isLoading}

                  menuOpen={
                    openMenuId === notebook.id
                  }

                  onOpen={() => {
                    setOpenMenuId(null)
                    onOpenNotebook(notebook.id)
                  }}

                  onToggleMenu={() => {
                    setOpenMenuId(prev =>
                      prev === notebook.id
                        ? null
                        : notebook.id
                    )
                  }}

                  onCloseMenu={() => {
                    setOpenMenuId(prev =>
                      prev === notebook.id
                        ? null
                        : prev
                    )
                  }}

                  onRename={() => {
                    setOpenMenuId(null)
                    setRenameTarget(notebook)
                  }}
                />
              ))}

            </div>

            <div className="shelf-board" />
          </div>
        )
      )}

      {renameTarget && (
        <NotebookRenameDialog
          key={renameTarget.id}
          notebook={renameTarget}
          onRename={onRenameNotebook}
          onClose={() => setRenameTarget(null)}
          isLoading={isLoading}
        />
      )}

    </section>
  )
}

export default NotebookLibrary
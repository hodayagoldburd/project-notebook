
export default function NotebookEditor({
  notebook,
  activePage,
  activePageId,
  onSelectPage,
  onUpdatePage,
  isLoading
}) {
  return (
    <div className="notebook-layout">
      <aside className="notebook-sidebar">
        <h2>{notebook.title}</h2>

        {notebook.sections.map(section => (
          <div
            className="notebook-section"
            key={section.id}
          >
            <h3>{section.title}</h3>

            {section.pages.map(page => (
              <button
                key={page.id}
                onClick={() => onSelectPage(page.id)}
                className={
                  activePageId === page.id
                    ? 'page-btn active'
                    : 'page-btn'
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

            <textarea
              className="page-editor"
              aria-label="Page content"
              value={activePage.content}
              placeholder="Start writing..."
              onChange={ev => onUpdatePage(ev.target.value)}
              disabled={isLoading}
              dir="auto"
            />
          </>
        )}
      </section>
    </div>
  )
}

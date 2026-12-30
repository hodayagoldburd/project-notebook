export default function NotebookContextMenu({
  onRename,
  isLoading
}) {
  return (
    <div
      className="notebook-context-menu"
      role="group"
      aria-label="Notebook actions"
    >
      <button
        type="button"
        className="context-menu-item"
        onClick={onRename}
        disabled={isLoading}
      >
        Rename notebook
      </button>
    </div>
  )
}
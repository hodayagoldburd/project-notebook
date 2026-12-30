import {
  NOTEBOOK_COLORS
} from '../../../shared/notebook.constants'

export default function NotebookColorPicker({
  value,
  onChange,
  allowDefault = false,
  disabled = false
}) {
  return (
    <fieldset
      className="notebook-color-picker"
      disabled={disabled}
    >
      <legend>Cover color</legend>

      {allowDefault && (
        <button
          type="button"
          className="default-color-btn"
          aria-pressed={value == null}
          onClick={() => onChange(undefined)}
        >
          Use default color
        </button>
      )}

      <div className="color-options">
        {NOTEBOOK_COLORS.map(({ name, value: color }) => (
          <button
            key={color}
            type="button"
            className={
              value === color
                ? 'color-swatch selected'
                : 'color-swatch'
            }
            style={{
              '--swatch-color': color
            }}
            aria-label={name}
            aria-pressed={value === color}
            title={name}
            onClick={() => onChange(color)}
          />
        ))}
      </div>
    </fieldset>
  )
}
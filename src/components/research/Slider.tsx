/** A native range input, dressed for the page. Arrow keys come for free. */
export function Slider({
  label,
  value,
  min,
  max,
  valueText,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  valueText: string
  onChange: (value: number) => void
}) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-4 text-16">
        {label}
        <span aria-hidden className="font-display text-28 tabular-nums sm:text-40">
          {valueText}
        </span>
      </span>
      <input
        type="range"
        className="slider mt-3"
        min={min}
        max={max}
        value={value}
        aria-valuetext={valueText}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  )
}

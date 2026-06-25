import { format, addMonths, parseISO } from 'date-fns'
import { de } from 'date-fns/locale'

export default function MonthPicker({ value, onChange }) {
  const date = parseISO(value + '-01')

  function shift(n) {
    onChange(format(addMonths(date, n), 'yyyy-MM'))
  }

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => shift(-1)}
        className="p-1.5 rounded-md hover:bg-gray-100 text-gray-600 transition-colors"
        aria-label="Vorheriger Monat"
      >
        ←
      </button>
      <span className="text-sm font-medium text-gray-900 w-32 text-center">
        {format(date, 'MMMM yyyy', { locale: de })}
      </span>
      <button
        onClick={() => shift(1)}
        className="p-1.5 rounded-md hover:bg-gray-100 text-gray-600 transition-colors"
        aria-label="Nächster Monat"
      >
        →
      </button>
    </div>
  )
}

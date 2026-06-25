import { useState } from 'react'
import { format, parseISO } from 'date-fns'
import { de } from 'date-fns/locale'
import { api } from '../lib/api'

function formatAmount(amount, type) {
  const sign = type === 'income' ? '+' : '-'
  return `${sign}${Number(amount).toFixed(2)} €`
}

export default function RecurringModal({ items, month, onClose }) {
  const [selected, setSelected] = useState(new Set(items.map((i) => i.id)))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const monthLabel = (() => {
    const [y, m] = month.split('-')
    return format(new Date(Number(y), Number(m) - 1, 1), 'MMMM yyyy', { locale: de })
  })()

  function toggle(id) {
    setSelected((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  async function confirm() {
    if (selected.size === 0) return
    setLoading(true)
    setError(null)
    try {
      await api.recurring.confirm([...selected], month)
      onClose()
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Wiederkehrende Buchungen</h2>
          <p className="text-sm text-gray-500 mt-0.5">Fällig für {monthLabel}</p>
        </div>

        <ul className="divide-y divide-gray-100 max-h-72 overflow-y-auto">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-3 px-6 py-3">
              <input
                type="checkbox"
                checked={selected.has(item.id)}
                onChange={() => toggle(item.id)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                <p className="text-xs text-gray-400 capitalize">
                  {item.category} · {item.shared ? 'gemeinsam' : item.user} · {item.day_of_month}. des Monats
                </p>
              </div>
              <span
                className={`text-sm font-medium tabular-nums ${
                  item.type === 'income' ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {formatAmount(item.amount, item.type)}
              </span>
            </li>
          ))}
        </ul>

        {error && (
          <p className="px-6 py-2 text-sm text-red-600">{error}</p>
        )}

        <div className="p-6 border-t border-gray-100 flex gap-3 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
          >
            Später
          </button>
          <button
            onClick={confirm}
            disabled={loading || selected.size === 0}
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Wird gebucht…' : `${selected.size} Buchung${selected.size !== 1 ? 'en' : ''} bestätigen`}
          </button>
        </div>
      </div>
    </div>
  )
}

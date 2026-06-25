import { useState, useEffect } from 'react'
import { format } from 'date-fns'

const defaultValues = {
  date: format(new Date(), 'yyyy-MM-dd'),
  type: 'expense',
  amount: '',
  category: '',
  description: '',
  user: localStorage.getItem('user') ?? 'marius',
}

export default function TransactionForm({ initial, categories, onSubmit, onCancel, loading }) {
  const [form, setForm] = useState({ ...defaultValues, ...initial })

  useEffect(() => {
    if (initial) setForm({ ...defaultValues, ...initial })
  }, [initial])

  function set(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    onSubmit({ ...form, amount: parseFloat(form.amount) })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Datum</label>
          <input
            type="date"
            value={form.date}
            onChange={(e) => set('date', e.target.value)}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Betrag (€)</label>
          <input
            type="number"
            value={form.amount}
            onChange={(e) => set('amount', e.target.value)}
            placeholder="0.00"
            step="0.01"
            min="0.01"
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Art</label>
        <div className="flex rounded-lg border border-gray-300 overflow-hidden">
          {[
            { value: 'expense', label: 'Ausgabe' },
            { value: 'income', label: 'Einnahme' },
          ].map((o) => (
            <button
              key={o.value}
              type="button"
              onClick={() => set('type', o.value)}
              className={`flex-1 py-2 text-sm transition-colors ${
                form.type === o.value
                  ? o.value === 'expense'
                    ? 'bg-red-500 text-white font-medium'
                    : 'bg-green-500 text-white font-medium'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Kategorie</label>
        <select
          value={form.category}
          onChange={(e) => set('category', e.target.value)}
          required
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Bitte wählen…</option>
          {categories.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Beschreibung (optional)</label>
        <input
          type="text"
          value={form.description}
          onChange={(e) => set('description', e.target.value)}
          placeholder="z.B. Rewe, Tankstelle…"
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">User</label>
        <select
          value={form.user}
          onChange={(e) => set('user', e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="marius">Marius</option>
          <option value="nele">Nele</option>
        </select>
      </div>

      <div className="flex gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm hover:bg-gray-50 transition-colors"
          >
            Abbrechen
          </button>
        )}
        <button
          type="submit"
          disabled={loading}
          className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {loading ? 'Wird gespeichert…' : 'Speichern'}
        </button>
      </div>
    </form>
  )
}

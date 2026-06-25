import { useState } from 'react'
import { api } from '../lib/api'
import { useRecurring } from '../hooks/useRecurring'
import { useCategories } from '../hooks/useCategories'

const emptyForm = {
  name: '',
  amount: '',
  type: 'expense',
  category: '',
  day_of_month: 1,
  user: localStorage.getItem('user') ?? 'marius',
  shared: false,
}

function RecurringForm({ initial, categories, onSubmit, onCancel, loading }) {
  const [form, setForm] = useState(initial ?? emptyForm)
  function set(k, v) { setForm((p) => ({ ...p, [k]: v })) }

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); onSubmit({ ...form, amount: parseFloat(form.amount) }) }}
      className="grid grid-cols-2 gap-3"
    >
      <div className="col-span-2">
        <label className="block text-xs font-medium text-gray-700 mb-1">Name</label>
        <input
          value={form.name} onChange={(e) => set('name', e.target.value)}
          required placeholder="z.B. Miete"
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">Betrag (€)</label>
        <input
          type="number" value={form.amount} onChange={(e) => set('amount', e.target.value)}
          step="0.01" min="0.01" required
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">Tag im Monat</label>
        <input
          type="number" value={form.day_of_month} onChange={(e) => set('day_of_month', Number(e.target.value))}
          min="1" max="31" required
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">Art</label>
        <select value={form.type} onChange={(e) => set('type', e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="expense">Ausgabe</option>
          <option value="income">Einnahme</option>
        </select>
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">Kategorie</label>
        <select value={form.category} onChange={(e) => set('category', e.target.value)} required
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">Bitte wählen…</option>
          {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">User</label>
        <select value={form.user} onChange={(e) => set('user', e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="marius">Marius</option>
          <option value="nele">Nele</option>
        </select>
      </div>
      <div className="col-span-2 flex items-center gap-2">
        <input
          type="checkbox" id="shared" checked={form.shared}
          onChange={(e) => set('shared', e.target.checked)}
          className="rounded border-gray-300 text-blue-600"
        />
        <label htmlFor="shared" className="text-sm text-gray-700">Gemeinsam (wird dem bestätigenden User zugeordnet)</label>
      </div>
      <div className="col-span-2 flex gap-3">
        {onCancel && (
          <button type="button" onClick={onCancel}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm hover:bg-gray-50">
            Abbrechen
          </button>
        )}
        <button type="submit" disabled={loading}
          className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
          {loading ? 'Speichern…' : 'Speichern'}
        </button>
      </div>
    </form>
  )
}

export default function RecurringPage() {
  const { data: recurring, loading, refetch } = useRecurring()
  const { data: categories } = useCategories()
  const [showNew, setShowNew] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [saving, setSaving] = useState(false)

  async function handleCreate(data) {
    setSaving(true)
    try {
      await api.recurring.create(data)
      setShowNew(false)
      refetch()
    } finally { setSaving(false) }
  }

  async function handleUpdate(data) {
    setSaving(true)
    try {
      await api.recurring.update(editingId, data)
      setEditingId(null)
      refetch()
    } finally { setSaving(false) }
  }

  async function handleDelete(id) {
    if (!confirm('Wiederkehrende Buchung wirklich löschen?')) return
    await api.recurring.delete(id)
    refetch()
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Wiederkehrende Buchungen</h1>
        <button
          onClick={() => setShowNew(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
        >
          + Neu
        </button>
      </div>

      {showNew && (
        <div className="bg-white rounded-xl border border-blue-200 p-6">
          <h2 className="text-sm font-medium text-gray-700 mb-4">Neue wiederkehrende Buchung</h2>
          <RecurringForm
            categories={categories}
            onSubmit={handleCreate}
            onCancel={() => setShowNew(false)}
            loading={saving}
          />
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? (
          <p className="text-sm text-gray-400 p-6">Wird geladen…</p>
        ) : recurring.length === 0 ? (
          <p className="text-sm text-gray-400 p-6 text-center">Noch keine wiederkehrenden Buchungen</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="px-4 py-3 text-xs font-medium text-gray-500 text-left">Name</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 text-left">Kategorie</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 text-right">Betrag</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 text-left">Tag</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 text-left">User</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {recurring.map((r) => (
                <>
                  <tr key={r.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{r.name}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded-full text-xs">{r.category}</span>
                    </td>
                    <td className={`px-4 py-3 text-right font-medium tabular-nums ${r.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                      {r.type === 'income' ? '+' : '-'}{Number(r.amount).toFixed(2)} €
                    </td>
                    <td className="px-4 py-3 text-gray-600">{r.day_of_month}.</td>
                    <td className="px-4 py-3 text-gray-500 capitalize">
                      {r.shared ? 'gemeinsam' : r.user}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2 justify-end">
                        <button onClick={() => setEditingId(editingId === r.id ? null : r.id)}
                          className="text-xs text-blue-600 hover:text-blue-800">Bearbeiten</button>
                        <button onClick={() => handleDelete(r.id)}
                          className="text-xs text-red-500 hover:text-red-700">Löschen</button>
                      </div>
                    </td>
                  </tr>
                  {editingId === r.id && (
                    <tr key={`${r.id}-edit`}>
                      <td colSpan={6} className="px-4 py-4 bg-blue-50">
                        <RecurringForm
                          initial={r}
                          categories={categories}
                          onSubmit={handleUpdate}
                          onCancel={() => setEditingId(null)}
                          loading={saving}
                        />
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

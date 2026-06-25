import { useState } from 'react'
import { format } from 'date-fns'
import { de } from 'date-fns/locale'
import { api } from '../lib/api'
import { useTransactions } from '../hooks/useTransactions'
import { useCategories } from '../hooks/useCategories'
import MonthPicker from '../components/MonthPicker'
import UserToggle from '../components/UserToggle'
import TransactionForm from '../components/TransactionForm'

function formatEur(amount, type) {
  const sign = type === 'income' ? '+' : '-'
  return `${sign}${Number(amount).toLocaleString('de-DE', { minimumFractionDigits: 2 })} €`
}

export default function TransactionsPage() {
  const [month, setMonth] = useState(format(new Date(), 'yyyy-MM'))
  const [userFilter, setUserFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [saving, setSaving] = useState(false)

  const { data: transactions, loading, refetch } = useTransactions(month, userFilter)
  const { data: categories } = useCategories()

  const filtered = categoryFilter
    ? transactions.filter((t) => t.category === categoryFilter)
    : transactions

  async function handleDelete(id) {
    if (!confirm('Buchung wirklich löschen?')) return
    await api.transactions.delete(id)
    refetch()
  }

  async function handleUpdate(data) {
    setSaving(true)
    try {
      await api.transactions.update(editingId, data)
      setEditingId(null)
      refetch()
    } finally {
      setSaving(false)
    }
  }

  const editingTx = transactions.find((t) => t.id === editingId)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-xl font-semibold text-gray-900">Buchungen</h1>
        <div className="flex flex-wrap items-center gap-3">
          <MonthPicker value={month} onChange={setMonth} />
          <UserToggle value={userFilter} onChange={setUserFilter} />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Alle Kategorien</option>
            {categories.map((c) => (
              <option key={c.id} value={c.name}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {editingTx && (
        <div className="bg-white rounded-xl border border-blue-200 p-6">
          <h2 className="text-sm font-medium text-gray-700 mb-4">Buchung bearbeiten</h2>
          <TransactionForm
            initial={editingTx}
            categories={categories}
            onSubmit={handleUpdate}
            onCancel={() => setEditingId(null)}
            loading={saving}
          />
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? (
          <p className="text-sm text-gray-400 p-6">Wird geladen…</p>
        ) : filtered.length === 0 ? (
          <p className="text-sm text-gray-400 p-6 text-center">Keine Buchungen gefunden</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left">
                <th className="px-4 py-3 text-xs font-medium text-gray-500">Datum</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500">Beschreibung</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500">Kategorie</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 text-right">Betrag</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500">User</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((t) => (
                <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                    {format(new Date(t.date), 'dd.MM.', { locale: de })}
                  </td>
                  <td className="px-4 py-3 text-gray-900 max-w-xs truncate">
                    {t.description || '—'}
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded-full text-xs">
                      {t.category}
                    </span>
                  </td>
                  <td className={`px-4 py-3 text-right font-medium tabular-nums ${
                    t.type === 'income' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {formatEur(t.amount, t.type)}
                  </td>
                  <td className="px-4 py-3 text-gray-500 capitalize">{t.user}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => setEditingId(editingId === t.id ? null : t.id)}
                        className="text-xs text-blue-600 hover:text-blue-800"
                      >
                        Bearbeiten
                      </button>
                      <button
                        onClick={() => handleDelete(t.id)}
                        className="text-xs text-red-500 hover:text-red-700"
                      >
                        Löschen
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

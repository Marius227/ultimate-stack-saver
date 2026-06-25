import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api'

export default function OnboardingPage() {
  const [categories, setCategories] = useState([])
  const [newName, setNewName] = useState('')
  const [saving, setSaving] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    api.categories.list().then((cats) => {
      if (cats.length > 0) {
        navigate('/app/overview')
      }
    })
  }, [navigate])

  const defaults = [
    'Supermarkt', 'Restaurant', 'Käufe', 'Wohnen',
    'Transport', 'Freizeit', 'Gesundheit', 'Gehalt', 'Sonstiges',
  ]

  const [selected, setSelected] = useState(new Set(defaults))

  function toggleDefault(name) {
    setSelected((prev) => {
      const next = new Set(prev)
      next.has(name) ? next.delete(name) : next.add(name)
      return next
    })
  }

  function addCustom() {
    const trimmed = newName.trim()
    if (!trimmed) return
    setSelected((prev) => new Set([...prev, trimmed]))
    setNewName('')
  }

  async function finish() {
    setSaving(true)
    try {
      for (const name of selected) {
        await api.categories.create(name)
      }
      navigate('/app/overview')
    } finally {
      setSaving(false)
    }
  }

  const customNames = [...selected].filter((n) => !defaults.includes(n))

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm w-full max-w-md p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Kategorien einrichten</h1>
        <p className="text-sm text-gray-500 mb-6">Wähle die Kategorien für deine Buchungen</p>

        <div className="flex flex-wrap gap-2 mb-6">
          {defaults.map((name) => (
            <button
              key={name}
              onClick={() => toggleDefault(name)}
              className={`px-3 py-1.5 rounded-full text-sm transition-colors border ${
                selected.has(name)
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'text-gray-600 border-gray-300 hover:border-blue-400'
              }`}
            >
              {name}
            </button>
          ))}
          {customNames.map((name) => (
            <button
              key={name}
              onClick={() =>
                setSelected((prev) => {
                  const next = new Set(prev)
                  next.delete(name)
                  return next
                })
              }
              className="px-3 py-1.5 rounded-full text-sm bg-blue-600 text-white border border-blue-600"
            >
              {name} ×
            </button>
          ))}
        </div>

        <div className="flex gap-2 mb-8">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCustom())}
            placeholder="Eigene Kategorie…"
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={addCustom}
            className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm hover:bg-gray-200 transition-colors"
          >
            Hinzufügen
          </button>
        </div>

        <button
          onClick={finish}
          disabled={saving || selected.size === 0}
          className="w-full bg-blue-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {saving ? 'Wird gespeichert…' : 'Fertig & loslegen'}
        </button>
      </div>
    </div>
  )
}

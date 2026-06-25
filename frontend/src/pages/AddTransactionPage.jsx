import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { useCategories } from '../hooks/useCategories'
import TransactionForm from '../components/TransactionForm'

export default function AddTransactionPage() {
  const { data: categories } = useCategories()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  async function handleSubmit(data) {
    setLoading(true)
    setError(null)
    try {
      await api.transactions.create(data)
      navigate('/app/transactions')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-lg">
      <h1 className="text-xl font-semibold text-gray-900 mb-6">Buchung hinzufügen</h1>
      {error && (
        <p className="mb-4 text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>
      )}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <TransactionForm
          categories={categories}
          onSubmit={handleSubmit}
          loading={loading}
        />
      </div>
    </div>
  )
}

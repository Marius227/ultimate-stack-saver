import { useState, useEffect, useCallback } from 'react'
import { api } from '../lib/api'

export function useTransactions(month, user) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = useCallback(() => {
    if (!month) return
    setLoading(true)
    api.transactions
      .list(month, user)
      .then(setData)
      .catch(setError)
      .finally(() => setLoading(false))
  }, [month, user])

  useEffect(() => { load() }, [load])

  return { data, loading, error, refetch: load }
}

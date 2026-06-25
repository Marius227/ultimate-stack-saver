import { useState, useEffect, useMemo } from 'react'
import { api } from '../lib/api'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import UserToggle from '../components/UserToggle'
import SummaryCard from '../components/SummaryCard'

const MONTH_LABELS = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez']

function formatEur(n) {
  return Number(n).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })
}

export default function YearlyPage() {
  const currentYear = new Date().getFullYear()
  const [year, setYear] = useState(currentYear)
  const [userFilter, setUserFilter] = useState('all')
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    // Fetch the full year in one request by omitting month and using a broad date range
    // We fetch month by month as the API requires a month param
    Promise.all(
      Array.from({ length: 12 }, (_, i) => {
        const m = String(i + 1).padStart(2, '0')
        return api.transactions.list(`${year}-${m}`, userFilter)
      }),
    )
      .then((results) => setTransactions(results.flat()))
      .finally(() => setLoading(false))
  }, [year, userFilter])

  const { monthData, totalIncome, totalExpense } = useMemo(() => {
    const byMonth = Array.from({ length: 12 }, (_, i) => ({
      month: MONTH_LABELS[i],
      income: 0,
      expense: 0,
    }))

    for (const t of transactions) {
      const m = new Date(t.date).getMonth()
      if (t.type === 'income') byMonth[m].income += Number(t.amount)
      else byMonth[m].expense += Number(t.amount)
    }

    const totalIncome = byMonth.reduce((s, m) => s + m.income, 0)
    const totalExpense = byMonth.reduce((s, m) => s + m.expense, 0)

    return { monthData: byMonth, totalIncome, totalExpense }
  }, [transactions])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-xl font-semibold text-gray-900">Jahresansicht</h1>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setYear((y) => y - 1)}
              className="p-1.5 rounded-md hover:bg-gray-100 text-gray-600"
            >
              ←
            </button>
            <span className="text-sm font-medium text-gray-900 w-12 text-center">{year}</span>
            <button
              onClick={() => setYear((y) => y + 1)}
              disabled={year >= currentYear}
              className="p-1.5 rounded-md hover:bg-gray-100 text-gray-600 disabled:opacity-30"
            >
              →
            </button>
          </div>
          <UserToggle value={userFilter} onChange={setUserFilter} />
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-gray-400">Wird geladen…</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <SummaryCard label="Gesamteinnahmen" amount={totalIncome} color="green" />
            <SummaryCard label="Gesamtausgaben" amount={totalExpense} color="red" />
            <SummaryCard
              label="Jahrsbilanz"
              amount={totalIncome - totalExpense}
              color={totalIncome - totalExpense >= 0 ? 'blue' : 'red'}
            />
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-sm font-medium text-gray-700 mb-4">Monatsvergleich {year}</h2>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={monthData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${v}€`} />
                <Tooltip formatter={(v) => formatEur(v)} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="income" name="Einnahmen" fill="#10b981" radius={[3, 3, 0, 0]} />
                <Bar dataKey="expense" name="Ausgaben" fill="#ef4444" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="px-4 py-3 text-xs font-medium text-gray-500 text-left">Monat</th>
                  <th className="px-4 py-3 text-xs font-medium text-gray-500 text-right">Einnahmen</th>
                  <th className="px-4 py-3 text-xs font-medium text-gray-500 text-right">Ausgaben</th>
                  <th className="px-4 py-3 text-xs font-medium text-gray-500 text-right">Bilanz</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {monthData.map((m) => {
                  const balance = m.income - m.expense
                  return (
                    <tr key={m.month} className="hover:bg-gray-50">
                      <td className="px-4 py-2.5 font-medium text-gray-900">{m.month}</td>
                      <td className="px-4 py-2.5 text-right text-green-600 tabular-nums">
                        {m.income > 0 ? formatEur(m.income) : '—'}
                      </td>
                      <td className="px-4 py-2.5 text-right text-red-600 tabular-nums">
                        {m.expense > 0 ? formatEur(m.expense) : '—'}
                      </td>
                      <td className={`px-4 py-2.5 text-right font-medium tabular-nums ${balance >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                        {m.income > 0 || m.expense > 0 ? formatEur(balance) : '—'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}

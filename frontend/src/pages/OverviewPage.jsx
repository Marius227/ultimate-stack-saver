import { useState, useMemo } from 'react'
import { format } from 'date-fns'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts'
import { useTransactions } from '../hooks/useTransactions'
import MonthPicker from '../components/MonthPicker'
import UserToggle from '../components/UserToggle'
import SummaryCard from '../components/SummaryCard'

const COLORS = [
  '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6',
  '#06b6d4', '#f97316', '#84cc16', '#ec4899', '#6b7280',
]

function formatEur(n) {
  return Number(n).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })
}

export default function OverviewPage() {
  const [month, setMonth] = useState(format(new Date(), 'yyyy-MM'))
  const [userFilter, setUserFilter] = useState('all')

  const { data: transactions, loading } = useTransactions(month, userFilter)

  const { totalIncome, totalExpense, byCategory, expensePie } = useMemo(() => {
    let totalIncome = 0
    let totalExpense = 0
    const catMap = {}

    for (const t of transactions) {
      const amt = Number(t.amount)
      if (t.type === 'income') {
        totalIncome += amt
        catMap[t.category] = catMap[t.category] ?? { category: t.category, income: 0, expense: 0 }
        catMap[t.category].income += amt
      } else {
        totalExpense += amt
        catMap[t.category] = catMap[t.category] ?? { category: t.category, income: 0, expense: 0 }
        catMap[t.category].expense += amt
      }
    }

    const byCategory = Object.values(catMap).sort((a, b) => b.expense - a.expense)
    const expensePie = byCategory
      .filter((c) => c.expense > 0)
      .map((c) => ({ name: c.category, value: parseFloat(c.expense.toFixed(2)) }))

    return { totalIncome, totalExpense, byCategory, expensePie }
  }, [transactions])

  const balance = totalIncome - totalExpense

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-xl font-semibold text-gray-900">Monatsübersicht</h1>
        <div className="flex items-center gap-4">
          <MonthPicker value={month} onChange={setMonth} />
          <UserToggle value={userFilter} onChange={setUserFilter} />
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-gray-400">Wird geladen…</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <SummaryCard label="Einnahmen" amount={totalIncome} color="green" />
            <SummaryCard label="Ausgaben" amount={totalExpense} color="red" />
            <SummaryCard label="Bilanz" amount={balance} color={balance >= 0 ? 'blue' : 'red'} />
          </div>

          {byCategory.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <p className="text-gray-400 text-sm">Keine Buchungen in diesem Monat</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h2 className="text-sm font-medium text-gray-700 mb-4">Einnahmen & Ausgaben nach Kategorie</h2>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={byCategory} margin={{ top: 0, right: 0, left: 0, bottom: 40 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                    <XAxis
                      dataKey="category"
                      tick={{ fontSize: 11 }}
                      angle={-35}
                      textAnchor="end"
                      interval={0}
                    />
                    <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${v}€`} />
                    <Tooltip formatter={(v) => formatEur(v)} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="income" name="Einnahmen" fill="#10b981" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="expense" name="Ausgaben" fill="#ef4444" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {expensePie.length > 0 && (
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                  <h2 className="text-sm font-medium text-gray-700 mb-4">Ausgaben nach Kategorie</h2>
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie
                        data={expensePie}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        label={({ name, percent }) =>
                          `${name} ${(percent * 100).toFixed(0)}%`
                        }
                        labelLine={false}
                      >
                        {expensePie.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v) => formatEur(v)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}

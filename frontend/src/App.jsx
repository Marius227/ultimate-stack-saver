import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { api } from './lib/api'
import Layout from './components/Layout'
import RecurringModal from './components/RecurringModal'
import LoginPage from './pages/LoginPage'
import OnboardingPage from './pages/OnboardingPage'
import OverviewPage from './pages/OverviewPage'
import TransactionsPage from './pages/TransactionsPage'
import AddTransactionPage from './pages/AddTransactionPage'
import RecurringPage from './pages/RecurringPage'
import YearlyPage from './pages/YearlyPage'
import SettingsPage from './pages/SettingsPage'

function ProtectedRoutes({ user, onLogout }) {
  const [dueRecurring, setDueRecurring] = useState([])
  const [showModal, setShowModal] = useState(false)
  const currentMonth = format(new Date(), 'yyyy-MM')

  useEffect(() => {
    if (!user) return
    api.recurring.list().then((items) => {
      const today = new Date().getDate()
      const due = items.filter((r) => r.day_of_month <= today)
      if (due.length > 0) {
        setDueRecurring(due)
        setShowModal(true)
      }
    })
  }, [user])

  return (
    <>
      {showModal && (
        <RecurringModal
          items={dueRecurring}
          month={currentMonth}
          onClose={() => setShowModal(false)}
        />
      )}
      <Routes>
        <Route path="/" element={<Layout user={user} onLogout={onLogout} />}>
          <Route index element={<Navigate to="overview" />} />
          <Route path="overview" element={<OverviewPage />} />
          <Route path="transactions" element={<TransactionsPage />} />
          <Route path="add" element={<AddTransactionPage />} />
          <Route path="recurring" element={<RecurringPage />} />
          <Route path="yearly" element={<YearlyPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </>
  )
}

export default function App() {
  const [user, setUser] = useState(() => localStorage.getItem('user'))

  function handleLogin(u) {
    setUser(u)
  }

  function handleLogout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    )
  }

  return (
    <Routes>
      <Route path="/login" element={<Navigate to="/app/overview" />} />
      <Route path="/onboarding" element={<OnboardingPage />} />
      <Route
        path="/app/*"
        element={<ProtectedRoutes user={user} onLogout={handleLogout} />}
      />
      <Route path="*" element={<Navigate to="/app/overview" />} />
    </Routes>
  )
}

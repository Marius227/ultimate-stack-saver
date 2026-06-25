import { Outlet, NavLink, useNavigate } from 'react-router-dom'

const links = [
  { to: '/app/overview', label: 'Übersicht' },
  { to: '/app/transactions', label: 'Buchungen' },
  { to: '/app/add', label: '+ Hinzufügen' },
  { to: '/app/recurring', label: 'Wiederkehrend' },
  { to: '/app/yearly', label: 'Jahresansicht' },
  { to: '/app/settings', label: 'Einstellungen' },
]

export default function Layout({ user, onLogout }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 px-6 py-3">
        <div className="max-w-6xl mx-auto flex items-center gap-6">
          <span className="font-bold text-lg text-gray-900 shrink-0">Stack Saver</span>
          <div className="flex items-center gap-1 overflow-x-auto">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-md text-sm whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-medium'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </div>
          <div className="ml-auto flex items-center gap-3 shrink-0">
            <span className="text-sm text-gray-500 capitalize">{user}</span>
            <button
              onClick={onLogout}
              className="text-sm text-gray-400 hover:text-red-600 transition-colors"
            >
              Abmelden
            </button>
          </div>
        </div>
      </nav>
      <main className="max-w-6xl mx-auto px-6 py-8">
        <Outlet />
      </main>
    </div>
  )
}

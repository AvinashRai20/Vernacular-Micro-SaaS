import './i18n'
import { Navigate, Route, Routes } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import DashboardPage from './pages/DashboardPage'
import AdminPage from './pages/AdminPage'
import BillingPage from './pages/BillingPage'
import InventoryPage from './pages/InventoryPage'
import ReportsPage from './pages/ReportsPage'

import { useAuth } from './auth/useAuth'
import LanguageSwitcher from './components/LanguageSwitcher'

export default function App() {
  const { user, loading, logout } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-600">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="text-lg font-semibold text-gray-900">Vernacular Micro-SaaS</div>
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            {user ? (
              <button
                className="text-sm px-3 py-1.5 rounded border hover:bg-gray-50"
                onClick={logout}
              >
                Logout
              </button>
            ) : null}
          </div>
        </div>
      </header>

      <Routes>
        <Route path="/" element={user ? <Navigate to="/dashboard" /> : <Navigate to="/login" />} />
        <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <LoginPage />} />
        <Route path="/signup" element={user ? <Navigate to="/dashboard" /> : <SignupPage />} />

        <Route
          path="/dashboard"
          element={user ? <DashboardPage /> : <Navigate to="/login" />}
        />

        <Route
          path="/admin"
          element={user ? <AdminPage /> : <Navigate to="/login" />}
        />

        <Route
          path="/billing"
          element={user ? <BillingPage /> : <Navigate to="/login" />}
        />

        <Route
          path="/inventory"
          element={user ? <InventoryPage /> : <Navigate to="/login" />}
        />

        <Route
          path="/reports"
          element={user ? <ReportsPage /> : <Navigate to="/login" />}
        />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </div>
  )
}


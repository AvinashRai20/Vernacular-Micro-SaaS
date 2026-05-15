import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'

export default function SignupPage() {
  const { t } = useTranslation()
  const { login } = useAuth()
  const nav = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    // Demo signup = immediate login
    login(email.trim() || 'user@example.com')
    nav('/dashboard')
  }

  return (
    <div className="max-w-md mx-auto mt-10 bg-white border rounded p-6">
      <h1 className="text-xl font-semibold mb-1">{t('signup')}</h1>
      <p className="text-gray-600 mb-4">Demo signup only (stored in localStorage session).</p>

      <form onSubmit={submit} className="space-y-3">
        <div>
          <label className="text-sm text-gray-700">{t('email')}</label>
          <input
            className="w-full border rounded px-3 py-2 mt-1"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            required
          />
        </div>
        <div>
          <label className="text-sm text-gray-700">{t('password')}</label>
          <input
            className="w-full border rounded px-3 py-2 mt-1"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            required
          />
        </div>
        <button className="w-full bg-gray-900 text-white py-2 rounded hover:bg-gray-800" type="submit">
          {t('signup')}
        </button>
      </form>

      <div className="mt-4 text-sm text-gray-600">
        {"Already have an account? "}
        <Link className="text-gray-900 underline" to="/login">
          {t('login')}
        </Link>
      </div>
    </div>
  )
}


import { useEffect, useMemo, useState } from 'react'

type User = { email: string; role: 'admin' | 'user' }

type StoredUser = User | null

const KEY = 'vms_auth_user'

function readUser(): StoredUser {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    return JSON.parse(raw) as StoredUser
  } catch {
    return null
  }
}

function writeUser(user: StoredUser) {
  if (!user) localStorage.removeItem(KEY)
  else localStorage.setItem(KEY, JSON.stringify(user))
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setUser(readUser())
    setLoading(false)
  }, [])

  const logout = useMemo(
    () => () => {
      writeUser(null)
      setUser(null)
    },
    []
  )

  const login = (email: string) => {
    const u: User = { email, role: email.toLowerCase().includes('admin') ? 'admin' : 'user' }
    writeUser(u)
    setUser(u)
  }

  return { user, loading, login, logout }
}


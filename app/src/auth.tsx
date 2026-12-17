import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, clearToken, getToken, login as apiLogin, googleLogin, setToken, setUnauthorizedHandler } from './lib/api'
import { hasRoleName } from './lib/roles'
import type { User } from './lib/types'

type Ctx = {
  user: User | null
  loading: boolean
  signIn: (username: string, password: string, remember: boolean) => Promise<void>
  signInGoogle: (idToken: string, remember: boolean) => Promise<void>
  signOut: () => void
  hasRole: (...roles: string[]) => boolean
}
const AuthContext = createContext<Ctx | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(!!getToken())

  const signOut = useCallback(() => { clearToken(); setUser(null) }, [])
  useEffect(() => { setUnauthorizedHandler(() => setUser(null)) }, [])
  useEffect(() => {
    if (!getToken()) return
    api<User>('/auth/me').then(setUser).catch(() => setUser(null)).finally(() => setLoading(false))
  }, [])

  const signIn = useCallback(async (username: string, password: string, remember: boolean) => {
    setToken(await apiLogin(username, password), remember)
    setUser(await api<User>('/auth/me'))
  }, [])

  const signInGoogle = useCallback(async (idToken: string, remember: boolean) => {
    setToken(await googleLogin(idToken), remember)
    setUser(await api<User>('/auth/me'))
  }, [])

  const value = useMemo<Ctx>(() => ({
    user, loading, signIn, signInGoogle, signOut,
    hasRole: (...roles) => !!user && (hasRoleName(user.role, 'admin') || hasRoleName(user.role, ...roles) || (user.roles ?? []).some(r => roles.includes(r))),
  }), [user, loading, signIn, signInGoogle, signOut])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): Ctx {
  const c = useContext(AuthContext)
  if (!c) throw new Error('useAuth outside AuthProvider')
  return c
}

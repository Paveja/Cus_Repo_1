import { createContext, useContext, useState, type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { setToken } from './api'
import type { Auth, Role } from './types'

const storageKey = 'loanly-session'
function restore(): Auth | null {
  try {
    const value = sessionStorage.getItem(storageKey)
    if (!value) return null
    const parsed: Auth = JSON.parse(value)
    if (typeof parsed.token !== 'string' || !['APPLICANT', 'OFFICER', 'ADMIN'].includes(parsed.role)) return null
    setToken(parsed.token)
    return parsed
  } catch { return null }
}
type AuthContextValue = { user: Auth | null; signIn: (value: Auth) => void; signOut: () => void }
const AuthContext = createContext<AuthContextValue | null>(null)
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Auth | null>(restore)
  function signIn(value: Auth) { setToken(value.token); sessionStorage.setItem(storageKey, JSON.stringify(value)); setUser(value) }
  function signOut() { setToken(null); sessionStorage.removeItem(storageKey); setUser(null) }
  return <AuthContext.Provider value={{ user, signIn, signOut }}>{children}</AuthContext.Provider>
}
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('AuthProvider missing')
  return context
}
export function homeFor(role: Role) { return role === 'ADMIN' ? '/admin/products' : role === 'OFFICER' ? '/officer' : '/dashboard' }
export function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />
  if (user.role !== role) return <Navigate to={homeFor(user.role)} replace />
  return <>{children}</>
}

import { Link, NavLink } from 'react-router-dom'
import { useAuth, homeFor } from './auth'
import { errorMessage } from './api'

export const money = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(value)
export const date = (value?: string | null) => value ? new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—'
export function Status({ value }: { value: string }) { return <span className="badge">{value.replaceAll('_', ' ')}</span> }
export function ErrorNotice({ error, retry }: { error: unknown; retry?: () => void }) { return <div role="alert" className="notice">{errorMessage(error)} {retry && <button className="text-link ml-2" onClick={retry}>Try again</button>}</div> }
export function Loading() { return <div role="status" className="py-12 text-center text-muted">Loading…</div> }
export function FieldError({ message, id }: { message?: string; id: string }) { return message ? <p className="field-error" id={id} role="alert">{message}</p> : null }
export function Shell({ children }: { children: React.ReactNode }) {
  const { user, signOut } = useAuth()
  return <div className="min-h-screen flex flex-col"><header className="border-b border-line bg-white"><div className="container-main flex flex-wrap items-center justify-between gap-4 py-4">
    <Link to="/" className="text-2xl font-bold tracking-tight text-ink" aria-label="Loanly home">loanly<span className="text-sea">.</span></Link>
    <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-3 sm:gap-6 text-sm font-semibold">
      {!user ? <><NavLink to="/" end>Home</NavLink><NavLink to="/login">Log in</NavLink><Link className="button button-primary" to="/register">Get started</Link></> : <><NavLink to={homeFor(user.role)}>{user.role === 'ADMIN' ? 'Products' : user.role === 'OFFICER' ? 'Review queue' : 'My applications'}</NavLink>{user.role === 'ADMIN' && <NavLink to="/admin/users">Users</NavLink>}{user.role === 'APPLICANT' && <NavLink to="/apply">Apply</NavLink>}<span className="hidden sm:inline text-muted">Hi, {user.name}</span><button className="text-link" onClick={signOut}>Sign out</button></>}
    </nav></div></header><main className="flex-1">{children}</main><footer className="border-t border-line bg-white py-7 text-sm text-muted"><div className="container-main flex flex-wrap justify-between gap-3"><span>© {new Date().getFullYear()} Loanly</span><span>Borrow with a clearer picture.</span></div></footer></div>
}

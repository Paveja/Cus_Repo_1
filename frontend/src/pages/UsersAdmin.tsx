import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { api } from '../api'
import { ErrorNotice, FieldError, Loading, Status } from '../components'
import type { ManagedUser, Role } from '../types'

const schema = z.object({ name: z.string().trim().min(2, 'Enter a name').max(150), email: z.string().email('Enter a valid email'), role: z.enum(['APPLICANT', 'OFFICER', 'ADMIN']), password: z.string() })
type Fields = z.infer<typeof schema>
const defaults: Fields = { name: '', email: '', role: 'APPLICANT', password: '' }
export function UsersAdmin() {
  const [users, setUsers] = useState<ManagedUser[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<unknown>(null)
  const [saveError, setSaveError] = useState<unknown>(null)
  const [editing, setEditing] = useState<ManagedUser | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [retry, setRetry] = useState(0)
  const { register, handleSubmit, reset, setError: fieldError, formState: { errors, isSubmitting } } = useForm<Fields>({ resolver: zodResolver(schema), defaultValues: defaults })
  useEffect(() => { let active = true; setLoading(true); setError(null); api.users().then(data => { if (active) { setUsers(data); setLoading(false) } }).catch(e => { if (active) { setError(e); setLoading(false) } }); return () => { active = false } }, [retry])
  function open(user?: ManagedUser) { setEditing(user || null); reset(user ? { ...user, password: '' } : defaults); setSaveError(null); setFormOpen(true) }
  async function save(values: Fields) {
    if (values.password && (values.password.length < 8 || values.password.length > 72)) { fieldError('password', { message: 'Use 8–72 characters' }); return }
    if (!editing && !values.password) { fieldError('password', { message: 'A password is required' }); return }
    setSaveError(null)
    try {
      if (editing) await api.updateUser(editing.id, values)
      else await api.createUser({ ...values, password: values.password })
      setFormOpen(false); setRetry(v => v + 1)
    } catch (e) { setSaveError(e) }
  }
  return <div className="container-main py-12"><div className="mb-8 flex flex-wrap items-end justify-between gap-5"><div><p className="mb-2 text-sm font-bold uppercase tracking-widest text-sea">Admin workspace</p><h1>Users</h1><p className="mt-2 text-muted">Create accounts, update profiles and assign roles.</p></div><button className="button button-primary" onClick={() => open()}>Add user</button></div>
    {formOpen && <section className="card mb-8" aria-label={editing ? 'Edit user' : 'New user'}><h2>{editing ? 'Edit user' : 'New user'}</h2><form className="mt-6 space-y-5" onSubmit={handleSubmit(save)} noValidate><div className="grid gap-5 sm:grid-cols-2"><div><label className="label" htmlFor="user-name">Name</label><input className="input" id="user-name" {...register('name')} /><FieldError id="name-error" message={errors.name?.message} /></div><div><label className="label" htmlFor="user-email">Email</label><input className="input" id="user-email" type="email" {...register('email')} /><FieldError id="email-error" message={errors.email?.message} /></div><div><label className="label" htmlFor="user-role">Role</label><select className="input" id="user-role" {...register('role')}>{(['APPLICANT', 'OFFICER', 'ADMIN'] as Role[]).map(role => <option key={role} value={role}>{role}</option>)}</select></div><div><label className="label" htmlFor="user-password">{editing ? 'New password (leave blank to keep current)' : 'Password'}</label><input className="input" id="user-password" type="password" autoComplete="new-password" {...register('password')} /><FieldError id="password-error" message={errors.password?.message} /></div></div>{saveError != null && <ErrorNotice error={saveError} />}<div className="flex flex-wrap gap-3"><button className="button button-primary" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : 'Save user'}</button><button className="button button-secondary" type="button" onClick={() => setFormOpen(false)}>Cancel</button></div></form></section>}
    {loading ? <Loading /> : error ? <ErrorNotice error={error} retry={() => setRetry(v => v + 1)} /> : users.length === 0 ? <div className="card">No users found.</div> : <div className="card"><div className="table-wrap"><table className="data-table"><thead><tr><th scope="col">Name</th><th scope="col">Email</th><th scope="col">Role</th><th scope="col">Action</th></tr></thead><tbody>{users.map(user => <tr key={user.id}><td>{user.name}</td><td>{user.email}</td><td><Status value={user.role} /></td><td><button className="text-link" onClick={() => open(user)}>Edit</button></td></tr>)}</tbody></table></div></div>}
  </div>
}

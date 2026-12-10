import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { api } from '../api'
import { useAuth, homeFor } from '../auth'
import { ErrorNotice, FieldError } from '../components'

const schema = z.object({ name: z.string().trim().min(2, 'Enter your name'), email: z.string().email('Enter a valid email address'), password: z.string().min(8, 'Use at least 8 characters') })
type Fields = z.infer<typeof schema>
export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { user, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [error, setError] = useState<unknown>(null)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Fields>({ resolver: zodResolver(mode === 'register' ? schema : schema.omit({ name: true })), defaultValues: { name: '', email: '', password: '' } })
  if (user) return <Navigate to={homeFor(user.role)} replace />
  async function submit(values: Fields) {
    setError(null)
    try {
      const result = mode === 'login' ? await api.login({ email: values.email, password: values.password }) : await api.register(values)
      signIn(result)
      const requested = (location.state as { from?: string } | null)?.from
      navigate(requested && (result.role === 'APPLICANT' ? ['/dashboard', '/apply', '/applications/'].some(path => requested.startsWith(path)) : result.role === 'OFFICER' ? requested.startsWith('/officer') : requested.startsWith('/admin')) ? requested : homeFor(result.role), { replace: true })
    } catch (e) { setError(e) }
  }
  return <div className="container-main py-14 sm:py-20"><div className="card mx-auto max-w-md"><h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1><p className="mt-2 text-muted">{mode === 'login' ? 'Sign in to continue your journey.' : 'Let’s get you moving forward.'}</p>
    <form className="mt-8 space-y-5" onSubmit={handleSubmit(submit)} noValidate>
      {mode === 'register' && <div><label htmlFor="name" className="label">Full name</label><input id="name" className="input" autoComplete="name" aria-invalid={!!errors.name} aria-describedby={errors.name ? 'name-error' : undefined} {...register('name')} /><FieldError id="name-error" message={errors.name?.message} /></div>}
      <div><label htmlFor="email" className="label">Email address</label><input id="email" type="email" className="input" autoComplete="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? 'email-error' : undefined} {...register('email')} /><FieldError id="email-error" message={errors.email?.message} /></div>
      <div><label htmlFor="password" className="label">Password</label><input id="password" type="password" className="input" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} aria-invalid={!!errors.password} aria-describedby={errors.password ? 'password-error' : undefined} {...register('password')} /><FieldError id="password-error" message={errors.password?.message} /></div>
      {error != null && <ErrorNotice error={error} />}<button className="button button-primary w-full" disabled={isSubmitting}>{isSubmitting ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}</button>
    </form><p className="mt-6 text-center text-sm text-muted">{mode === 'login' ? 'New to Loanly?' : 'Already have an account?'} <Link className="text-link" to={mode === 'login' ? '/register' : '/login'}>{mode === 'login' ? 'Create an account' : 'Log in'}</Link></p>
  </div></div>
}

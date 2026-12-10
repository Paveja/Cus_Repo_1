import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api'
import { date, ErrorNotice, Loading, money, Status } from '../components'
import type { Application, ScheduleRow } from '../types'

export function Detail({ officer = false }: { officer?: boolean }) {
  const { id } = useParams()
  const numericId = Number(id)
  const [application, setApplication] = useState<Application | null>(null)
  const [schedule, setSchedule] = useState<ScheduleRow[]>([])
  const [scheduleLoading, setScheduleLoading] = useState(true)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<unknown>(null)
  const [scheduleError, setScheduleError] = useState<unknown>(null)
  const [actionError, setActionError] = useState<unknown>(null)
  const [comment, setComment] = useState('')
  const [busy, setBusy] = useState(false)
  const [retry, setRetry] = useState(0)
  const [scheduleRetry, setScheduleRetry] = useState(0)
  useEffect(() => {
    if (!Number.isInteger(numericId) || numericId <= 0) { setError(new Error('Invalid application ID')); setLoading(false); return }
    let active = true
    setLoading(true); setError(null)
    api.application(numericId).then(data => { if (active) { setApplication(data); setLoading(false) } }).catch(e => { if (active) { setError(e); setLoading(false) } })
    return () => { active = false }
  }, [numericId, retry])
  useEffect(() => {
    if (!application) return
    let active = true
    setScheduleLoading(true)
    setScheduleError(null)
    api.schedule(numericId).then(data => { if (active) { setSchedule(data); setScheduleLoading(false) } }).catch(e => { if (active) { setScheduleError(e); setScheduleLoading(false) } })
    return () => { active = false }
  }, [application, numericId, scheduleRetry])
  async function decide(action: 'review' | 'approve' | 'reject') {
    setBusy(true); setActionError(null)
    try { await api.decision(numericId, action, comment); setApplication(await api.application(numericId)); setComment('') }
    catch (e) { setActionError(e) } finally { setBusy(false) }
  }
  const history = application ? [
    { label: 'Application started', when: application.createdAt },
    ...(application.status !== 'DRAFT' ? [{ label: 'Submitted for review', when: null }] : []),
    ...(['UNDER_REVIEW', 'APPROVED', 'REJECTED'].includes(application.status) ? [{ label: 'Under review', when: null }] : []),
    ...(application.decidedAt ? [{ label: application.status === 'APPROVED' ? 'Approved' : 'Rejected', when: application.decidedAt }] : []),
  ] : []
  return <div className="container-main py-12"><Link className="text-link text-sm" to={officer ? '/officer' : '/dashboard'}>← {officer ? 'Review queue' : 'My applications'}</Link>
    {loading ? <Loading /> : error || !application ? <div className="mt-8"><ErrorNotice error={error || new Error('Not found')} retry={() => setRetry(v => v + 1)} /></div> : <><div className="my-8 flex flex-wrap items-start justify-between gap-4"><div><p className="mb-2 text-sm font-bold uppercase tracking-widest text-sea">Application #{application.id}</p><h1>{application.product.name}</h1><p className="mt-2 text-muted">Created {date(application.createdAt)}{officer && ` · ${application.applicant?.name} (${application.applicant?.email})`}</p></div><Status value={application.status} /></div>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]"><div className="space-y-6"><section className="card"><h2>Loan details</h2><dl className="mt-6 grid gap-5 sm:grid-cols-2">{[['Amount', money(application.amount)], ['Monthly payment', money(application.emi)], ['Annual interest', `${application.annualRate}%`], ['Term', `${application.tenureMonths} months`], ['Monthly income', money(application.monthlyIncome)], ['Employment type', application.employmentType.replaceAll('_', ' ')], ['Purpose', application.purpose]].map(([label, value]) => <div key={label} className="border-b border-line pb-3"><dt className="text-sm text-muted">{label}</dt><dd className="mt-1 font-semibold break-words">{value}</dd></div>)}</dl>{application.officerComment && <div className="mt-6 rounded-lg bg-pale p-4"><h3>Officer comment</h3><p className="mt-2 whitespace-pre-wrap break-words">{application.officerComment}</p></div>}{application.status === 'DRAFT' && !officer && <Link to={`/apply/${application.id}`} className="button button-primary mt-6">Continue draft</Link>}</section>
      {officer && ['SUBMITTED', 'UNDER_REVIEW'].includes(application.status) && <section className="card"><h2>Review this application</h2><p className="mt-2 text-muted">Add a note for the applicant, then choose an action.</p><label htmlFor="officer-comment" className="label mt-6">Comment</label><textarea id="officer-comment" className="input min-h-28" value={comment} onChange={e => setComment(e.target.value)} maxLength={1000} /><div className="mt-5 flex flex-wrap gap-3">{application.status === 'SUBMITTED' && <button className="button button-secondary" disabled={busy} onClick={() => decide('review')}>Mark under review</button>}{application.status === 'UNDER_REVIEW' && <><button className="button button-primary" disabled={busy || !comment.trim()} onClick={() => decide('approve')}>Approve</button><button className="button button-danger" disabled={busy || !comment.trim()} onClick={() => decide('reject')}>Reject</button></>}</div>{busy && <p role="status" className="mt-3 text-muted">Saving decision…</p>}{actionError != null && <div className="mt-4"><ErrorNotice error={actionError} /></div>}</section>}
      <section className="card"><h2>Repayment schedule</h2>{scheduleLoading ? <Loading /> : scheduleError ? <div className="mt-5"><ErrorNotice error={scheduleError} retry={() => setScheduleRetry(v => v + 1)} /></div> : schedule.length === 0 ? <p className="mt-4 text-muted">No repayment schedule is available yet.</p> : <div className="table-wrap mt-4"><table className="data-table"><thead><tr><th scope="col">Payment</th><th scope="col">Due</th><th scope="col">Payment</th><th scope="col">Principal</th><th scope="col">Interest</th><th scope="col">Balance</th><th scope="col">Status</th></tr></thead><tbody>{schedule.map((row, index) => <tr key={index}><td>{row.installmentNumber ?? row.month ?? index + 1}</td><td>{date(row.dueDate)}</td><td>{money(row.emi ?? row.amount ?? ((row.principal ?? 0) + (row.interest ?? 0)))}</td><td>{money(row.principal ?? 0)}</td><td>{money(row.interest ?? 0)}</td><td>{money(row.remainingBalance ?? row.balance ?? 0)}</td><td>{row.paid ? 'Paid' : 'Due'}</td></tr>)}</tbody></table></div>}</section></div>
      <aside className="card self-start"><h2>Progress</h2><ol className="mt-6 border-l-2 border-sea pl-6 space-y-7">{history.map(item => <li key={item.label} className="relative before:absolute before:-left-[31px] before:top-1 before:h-3 before:w-3 before:rounded-full before:bg-sea"><strong>{item.label}</strong><p className="mt-1 text-sm text-muted">{item.when ? date(item.when) : 'Date not available'}</p></li>)}</ol></aside></div></>}
  </div>
}

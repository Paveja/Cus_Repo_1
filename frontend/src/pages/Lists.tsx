import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { date, ErrorNotice, Loading, money, Status } from '../components'
import type { Application } from '../types'

function ApplicationsList({ officer }: { officer?: boolean }) {
  const [items, setItems] = useState<Application[]>([])
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<unknown>(null)
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    let active = true
    setLoading(true); setError(null)
    const request = officer ? api.queue(status) : api.myApplications()
    request.then(data => { if (active) { setItems(data); setLoading(false) } }).catch(e => { if (active) { setError(e); setLoading(false) } })
    return () => { active = false }
  }, [officer, status, retry])
  return <div className="container-main py-12"><div className="mb-8 flex flex-wrap items-end justify-between gap-5"><div><p className="mb-2 text-sm font-bold uppercase tracking-widest text-sea">{officer ? 'Officer workspace' : 'Your workspace'}</p><h1>{officer ? 'Review queue' : 'My applications'}</h1><p className="mt-2 text-muted">{officer ? 'Review applications and keep decisions moving.' : 'Follow every step of your loan journey.'}</p></div>{!officer && <Link className="button button-primary" to="/apply">New application</Link>}</div>
    {officer && <div className="mb-6 max-w-xs"><label className="label" htmlFor="queue-status">Filter by status</label><select className="input" id="queue-status" value={status} onChange={e => setStatus(e.target.value)}><option value="">All statuses</option>{['DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED'].map(s => <option value={s} key={s}>{s.replaceAll('_', ' ')}</option>)}</select></div>}
    {loading ? <Loading /> : error ? <ErrorNotice error={error} retry={() => setRetry(v => v + 1)} /> : items.length === 0 ? <div className="card text-center py-14"><h2>Nothing here yet</h2><p className="mt-2 text-muted">{officer ? 'No applications match this filter. Try another status.' : 'Start an application to see it here.'}</p>{!officer && <Link className="button button-primary mt-5" to="/apply">Start an application</Link>}</div> : <div className="card"><div className="table-wrap"><table className="data-table"><thead><tr><th scope="col">{officer ? 'Applicant' : 'Product'}</th><th scope="col">Amount</th><th scope="col">Status</th><th scope="col">Created</th><th scope="col">Action</th></tr></thead><tbody>{items.map(item => <tr key={item.id}><td><strong>{officer ? item.applicant?.name : item.product?.name}</strong><br/><span className="text-muted">#{item.id}</span></td><td>{money(item.amount)}</td><td><Status value={item.status} /></td><td>{date(item.createdAt)}</td><td><Link className="text-link" to={officer ? `/officer/${item.id}` : `/applications/${item.id}`}>View details</Link></td></tr>)}</tbody></table></div></div>}
  </div>
}
export function Dashboard() { return <ApplicationsList /> }
export function Queue() { return <ApplicationsList officer /> }

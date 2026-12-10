import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { api } from '../api'
import { ErrorNotice, FieldError, Loading, money, Status } from '../components'
import type { Product } from '../types'

const schema = z.object({ name: z.string().trim().min(2, 'Enter a product name'), minAmount: z.coerce.number().positive('Enter a positive minimum'), maxAmount: z.coerce.number().positive('Enter a positive maximum'), interestRate: z.coerce.number().min(0, 'Rate cannot be negative').max(100, 'Rate cannot exceed 100%'), minTenureMonths: z.coerce.number().int().positive('Enter a positive minimum term'), maxTenureMonths: z.coerce.number().int().positive('Enter a positive maximum term'), active: z.boolean() }).refine(v => v.maxAmount >= v.minAmount, { path: ['maxAmount'], message: 'Maximum must be at least the minimum' }).refine(v => v.maxTenureMonths >= v.minTenureMonths, { path: ['maxTenureMonths'], message: 'Maximum term must be at least the minimum' })
type Fields = z.infer<typeof schema>
const defaults: Fields = { name: '', minAmount: 0, maxAmount: 0, interestRate: 0, minTenureMonths: 0, maxTenureMonths: 0, active: true }
export function ProductsAdmin() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<unknown>(null)
  const [saveError, setSaveError] = useState<unknown>(null)
  const [editing, setEditing] = useState<Product | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [deactivating, setDeactivating] = useState<number | null>(null)
  const [retry, setRetry] = useState(0)
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<Fields>({ resolver: zodResolver(schema), defaultValues: defaults })
  useEffect(() => { let active = true; setLoading(true); setError(null); api.products().then(data => { if (active) { setProducts(data); setLoading(false) } }).catch(e => { if (active) { setError(e); setLoading(false) } }); return () => { active = false } }, [retry])
  function open(product?: Product) { setEditing(product || null); reset(product || defaults); setSaveError(null); setFormOpen(true) }
  async function save(values: Fields) { setSaveError(null); try { if (editing) await api.updateProduct(editing.id, values); else await api.createProduct(values); setFormOpen(false); setRetry(v => v + 1) } catch (e) { setSaveError(e) } }
  async function deactivate(product: Product) {
    if (!window.confirm(`Deactivate ${product.name}? It will no longer be available for new applications.`)) return
    setDeactivating(product.id); setSaveError(null)
    try { await api.deleteProduct(product.id); setRetry(v => v + 1) } catch (e) { setSaveError(e) } finally { setDeactivating(null) }
  }
  return <div className="container-main py-12"><div className="mb-8 flex flex-wrap items-end justify-between gap-5"><div><p className="mb-2 text-sm font-bold uppercase tracking-widest text-sea">Admin workspace</p><h1>Loan products</h1><p className="mt-2 text-muted">Manage the offers available to applicants.</p></div><button className="button button-primary" onClick={() => open()}>Add product</button></div>
    {saveError != null && !formOpen && <div className="mb-5"><ErrorNotice error={saveError} /></div>}
    {formOpen && <section className="card mb-8" aria-label={editing ? 'Edit product' : 'New product'}><h2>{editing ? 'Edit product' : 'New product'}</h2><form className="mt-6" onSubmit={handleSubmit(save)} noValidate><div className="grid gap-5 sm:grid-cols-2">{([['name', 'Product name'], ['minAmount', 'Minimum amount'], ['maxAmount', 'Maximum amount'], ['interestRate', 'Interest rate (%)'], ['minTenureMonths', 'Minimum term (months)'], ['maxTenureMonths', 'Maximum term (months)']] as const).map(([key, label]) => <div key={key}><label className="label" htmlFor={key}>{label}</label><input id={key} className="input" type={key === 'name' ? 'text' : 'number'} step={key === 'name' ? undefined : 'any'} aria-invalid={!!errors[key]} aria-describedby={errors[key] ? `${key}-error` : undefined} {...register(key)} /><FieldError id={`${key}-error`} message={errors[key]?.message} /></div>)}</div><label className="mt-6 flex items-center gap-3 font-semibold"><input type="checkbox" className="h-5 w-5 accent-sea" {...register('active')} />Active</label>{saveError != null && <div className="mt-5"><ErrorNotice error={saveError} /></div>}<div className="mt-6 flex gap-3"><button className="button button-primary" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : 'Save product'}</button><button type="button" className="button button-secondary" onClick={() => setFormOpen(false)}>Cancel</button></div></form></section>}
    {loading ? <Loading /> : error ? <ErrorNotice error={error} retry={() => setRetry(v => v + 1)} /> : products.length === 0 ? <div className="card text-center py-12"><h2>No products yet</h2><p className="mt-2 text-muted">Add a product to get started.</p></div> : <div className="card"><div className="table-wrap"><table className="data-table"><thead><tr><th scope="col">Product</th><th scope="col">Amount range</th><th scope="col">Interest</th><th scope="col">Term</th><th scope="col">Status</th><th scope="col">Actions</th></tr></thead><tbody>{products.map(p => <tr key={p.id}><td className="font-semibold">{p.name}</td><td>{money(p.minAmount)}–{money(p.maxAmount)}</td><td>{p.interestRate}%</td><td>{p.minTenureMonths}–{p.maxTenureMonths} mo.</td><td><Status value={p.active ? 'Active' : 'Inactive'} /></td><td><div className="flex gap-3"><button className="text-link" onClick={() => open(p)}>Edit</button>{p.active && <button className="text-link" disabled={deactivating === p.id} onClick={() => deactivate(p)}>{deactivating === p.id ? 'Deactivating…' : 'Deactivate'}</button>}</div></td></tr>)}</tbody></table></div></div>}
  </div>
}

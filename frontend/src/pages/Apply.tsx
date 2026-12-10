import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { api } from '../api'
import { Emi } from '../Emi'
import { ErrorNotice, FieldError, Loading, money } from '../components'
import type { Draft, Product } from '../types'

const schema = z.object({
  productId: z.coerce.number().int().positive('Choose a product'),
  amount: z.coerce.number().positive('Enter an amount greater than zero'),
  tenureMonths: z.coerce.number().int().positive('Enter a valid term'),
  monthlyIncome: z.coerce.number().positive('Enter your monthly income'),
  employmentType: z.string().min(1, 'Choose an employment type'),
  purpose: z.string().trim().min(5, 'Describe your purpose in at least 5 characters').max(500, 'Keep your purpose under 500 characters'),
})
export type ApplyFields = z.infer<typeof schema>
const defaults: ApplyFields = { productId: 0, amount: 0, tenureMonths: 0, monthlyIncome: 0, employmentType: '', purpose: '' }

export function Apply() {
  const { id } = useParams()
  const draftId = id ? Number(id) : null
  const navigate = useNavigate()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<unknown>(null)
  const [saveError, setSaveError] = useState<unknown>(null)
  const [step, setStep] = useState(0)
  const [saving, setSaving] = useState(false)
  const [retry, setRetry] = useState(0)
  const { register, watch, reset, trigger, getValues, formState: { errors } } = useForm<ApplyFields>({ resolver: zodResolver(schema), defaultValues: defaults, mode: 'onTouched' })
  useEffect(() => {
    let active = true
    setLoading(true); setLoadError(null)
    Promise.all([api.products(), draftId ? api.application(draftId) : Promise.resolve(null)]).then(([list, existing]) => {
      if (!active) return
      if (existing && existing.status !== 'DRAFT') { setLoadError(new Error('Only drafts can be edited.')); setLoading(false); return }
      setProducts(list.filter(p => p.active || p.id === existing?.product.id))
      if (existing) reset({ productId: existing.product.id, amount: existing.amount, tenureMonths: existing.tenureMonths, monthlyIncome: existing.monthlyIncome, employmentType: existing.employmentType, purpose: existing.purpose })
      setLoading(false)
    }).catch(e => { if (active) { setLoadError(e); setLoading(false) } })
    return () => { active = false }
  }, [draftId, retry, reset])
  const values = watch()
  const product = products.find(p => p.id === Number(values.productId))
  const rangeError = (values.amount > 0 && product && (values.amount < product.minAmount || values.amount > product.maxAmount)) ? `Amount must be between ${money(product.minAmount)} and ${money(product.maxAmount)}.` : null
  const tenureError = (values.tenureMonths > 0 && product && (values.tenureMonths < product.minTenureMonths || values.tenureMonths > product.maxTenureMonths)) ? `Term must be between ${product.minTenureMonths} and ${product.maxTenureMonths} months.` : null
  async function next() {
    const fields: (keyof ApplyFields)[][] = [['productId'], ['amount', 'tenureMonths'], ['monthlyIncome', 'employmentType', 'purpose']]
    const valid = await trigger(fields[step])
    if (!valid || (step === 1 && (rangeError || tenureError))) return
    setStep(v => Math.min(3, v + 1))
  }
  async function save(submit: boolean) {
    const valid = await trigger()
    if (!valid || rangeError || tenureError || !product) { setStep(0); return }
    setSaving(true); setSaveError(null)
    try {
      const data: Draft = getValues()
      const saved = draftId ? await api.updateApplication(draftId, data) : await api.createApplication(data)
      if (submit) await api.submit(saved.id)
      navigate(`/applications/${saved.id}`, { replace: true })
    } catch (e) { setSaveError(e) } finally { setSaving(false) }
  }
  return <div className="container-main py-12"><Link className="text-link text-sm" to="/dashboard">← My applications</Link><div className="mt-7 mb-8"><p className="mb-2 text-sm font-bold uppercase tracking-widest text-sea">Your application</p><h1>{draftId ? 'Continue your application' : 'Apply for a loan'}</h1><p className="mt-2 text-muted">Step {step + 1} of 4 · {['Choose a product', 'Amount & term', 'Your income', 'Review & submit'][step]}</p></div>
    <ol className="mb-8 flex gap-2" aria-label="Application progress">{['Product', 'Loan', 'Income', 'Review'].map((label, i) => <li key={label} className={`flex-1 rounded-lg px-2 py-3 text-center text-xs font-bold sm:text-sm ${i === step ? 'bg-sea text-white' : i < step ? 'bg-pale text-ink' : 'bg-white text-muted'}`} aria-current={i === step ? 'step' : undefined}>{label}</li>)}</ol>
    {loading ? <Loading /> : loadError ? <ErrorNotice error={loadError} retry={() => setRetry(v => v + 1)} /> : products.length === 0 ? <div className="card">No products are available right now. Please check back later.</div> : <div className="grid gap-6 lg:grid-cols-[1fr_320px]"><div className="card"><form onSubmit={e => e.preventDefault()} noValidate>
      {step === 0 && <><h2>Choose your loan</h2><p className="mt-2 mb-6 text-muted">Pick the option that fits your plans.</p><label htmlFor="productId" className="label">Loan product</label><select id="productId" className="input" aria-invalid={!!errors.productId} aria-describedby={errors.productId ? 'product-error' : undefined} {...register('productId')}><option value="0">Select a product</option>{products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select><FieldError id="product-error" message={errors.productId?.message} />{product && <p className="mt-4 text-sm text-muted">{money(product.minAmount)}–{money(product.maxAmount)} · {product.interestRate}% interest · {product.minTenureMonths}–{product.maxTenureMonths} months</p>}</>}
      {step === 1 && <><h2>Set your amount and term</h2><p className="mt-2 mb-6 text-muted">See an estimate as you go.</p><div className="grid gap-5 sm:grid-cols-2"><div><label htmlFor="amount" className="label">Loan amount</label><input id="amount" type="number" min={product?.minAmount} max={product?.maxAmount} className="input" aria-invalid={!!errors.amount || !!rangeError} aria-describedby={errors.amount || rangeError ? 'amount-error' : undefined} {...register('amount')} /><FieldError id="amount-error" message={errors.amount?.message || rangeError || undefined} /></div><div><label htmlFor="tenureMonths" className="label">Term (months)</label><input id="tenureMonths" type="number" min={product?.minTenureMonths} max={product?.maxTenureMonths} className="input" aria-invalid={!!errors.tenureMonths || !!tenureError} aria-describedby={errors.tenureMonths || tenureError ? 'term-error' : undefined} {...register('tenureMonths')} /><FieldError id="term-error" message={errors.tenureMonths?.message || tenureError || undefined} /></div></div></>}
      {step === 2 && <><h2>Tell us about yourself</h2><p className="mt-2 mb-6 text-muted">A little more about your finances and plans.</p><div className="space-y-5"><div><label className="label" htmlFor="monthlyIncome">Monthly income</label><input className="input" id="monthlyIncome" type="number" min="0" aria-invalid={!!errors.monthlyIncome} aria-describedby={errors.monthlyIncome ? 'income-error' : undefined} {...register('monthlyIncome')} /><FieldError id="income-error" message={errors.monthlyIncome?.message} /></div><div><label className="label" htmlFor="employmentType">Employment type</label><select className="input" id="employmentType" aria-invalid={!!errors.employmentType} aria-describedby={errors.employmentType ? 'employment-error' : undefined} {...register('employmentType')}><option value="">Select employment type</option><option value="SALARIED">Salaried</option><option value="SELF_EMPLOYED">Self-employed</option><option value="OTHER">Other</option></select><FieldError id="employment-error" message={errors.employmentType?.message} /></div><div><label className="label" htmlFor="purpose">Purpose of loan</label><textarea className="input min-h-28" id="purpose" maxLength={500} aria-invalid={!!errors.purpose} aria-describedby={errors.purpose ? 'purpose-error' : undefined} {...register('purpose')} /><FieldError id="purpose-error" message={errors.purpose?.message} /></div></div></>}
      {step === 3 && <><h2>Review your application</h2><p className="mt-2 mb-6 text-muted">Take one last look before you submit.</p><dl className="grid gap-5 sm:grid-cols-2">{[['Product', product?.name], ['Amount', money(Number(values.amount))], ['Term', `${values.tenureMonths} months`], ['Monthly income', money(Number(values.monthlyIncome))], ['Employment', values.employmentType.replaceAll('_', ' ')], ['Purpose', values.purpose]].map(([label, value]) => <div key={label} className="border-b border-line pb-3"><dt className="text-sm text-muted">{label}</dt><dd className="mt-1 font-semibold break-words">{value}</dd></div>)}</dl><p className="mt-6 text-sm text-muted">Submitting sends your application to the review team. You can save a draft instead.</p></>}
      {saveError != null && <div className="mt-6"><ErrorNotice error={saveError} /></div>}
      <div className="mt-9 flex flex-wrap gap-3">{step > 0 && <button type="button" className="button button-secondary" onClick={() => setStep(v => v - 1)} disabled={saving}>Back</button>}{step < 3 ? <button type="button" className="button button-primary" onClick={next}>Continue</button> : <button type="button" className="button button-primary" onClick={() => save(true)} disabled={saving}>{saving ? 'Submitting…' : 'Submit application'}</button>}{step === 3 && <button type="button" className="button button-secondary" onClick={() => save(false)} disabled={saving}>Save draft</button>}</div>
    </form></div><aside className="lg:sticky lg:top-6 lg:self-start"><Emi productId={product?.id} amount={!rangeError ? Number(values.amount) : undefined} tenureMonths={!tenureError ? Number(values.tenureMonths) : undefined} /></aside></div>}
  </div>
}

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { ErrorNotice, Loading, money } from '../components'
import { Emi } from '../Emi'
import type { Product } from '../types'

export function Landing() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<unknown>(null)
  const [refresh, setRefresh] = useState(0)
  const [productId, setProductId] = useState(0)
  const [amount, setAmount] = useState(0)
  const [tenureMonths, setTenureMonths] = useState(0)
  useEffect(() => {
    let active = true
    setLoading(true)
    api.products().then(items => { if (active) { setProducts(items.filter(p => p.active)); setError(null); setLoading(false) } }).catch(e => { if (active) { setError(e); setLoading(false) } })
    return () => { active = false }
  }, [refresh])
  const selected = products.find(p => p.id === productId)
  return <><section className="bg-ink text-white"><div className="container-main grid items-center gap-12 py-16 md:grid-cols-2 md:py-24">
    <div><span className="rounded-full border border-teal-300/50 px-4 py-2 text-sm text-teal-100">Money moves, made simpler</span><h1 className="mt-7 text-4xl leading-tight sm:text-6xl">Your next step starts with clarity.</h1><p className="mt-6 max-w-lg text-lg text-slate-200">Explore flexible loans, understand your monthly payments, and keep every application in one place.</p><Link to="/register" className="button mt-9 bg-white text-ink hover:bg-pale">Start your application →</Link></div>
    <div className="rounded-3xl bg-white p-6 text-ink shadow-xl sm:p-8"><h2>Plan your payment</h2><p className="mt-2 text-sm text-muted">Try the calculator before you apply.</p>
      {loading ? <Loading /> : error ? <div className="mt-5"><ErrorNotice error={error} retry={() => setRefresh(v => v + 1)} /></div> : products.length === 0 ? <p className="mt-6 text-muted">No loan products are available right now. Check back soon.</p> : <div className="mt-7 space-y-5">
        <div><label className="label" htmlFor="calculator-product">Loan product</label><select id="calculator-product" className="input" value={productId} onChange={e => { setProductId(Number(e.target.value)); setAmount(0); setTenureMonths(0) }}><option value={0}>Choose a product</option>{products.map(p => <option value={p.id} key={p.id}>{p.name}</option>)}</select></div>
        {selected && <p className="text-sm text-muted">{money(selected.minAmount)}–{money(selected.maxAmount)} · {selected.minTenureMonths}–{selected.maxTenureMonths} months · {selected.interestRate}% interest</p>}
        <div className="grid gap-4 sm:grid-cols-2"><div><label className="label" htmlFor="calculator-amount">Amount</label><input className="input" id="calculator-amount" type="number" min={selected?.minAmount ?? 1} max={selected?.maxAmount} value={amount || ''} onChange={e => setAmount(Number(e.target.value))} placeholder="e.g. 10000" /></div><div><label className="label" htmlFor="calculator-term">Term (months)</label><input className="input" id="calculator-term" type="number" min={selected?.minTenureMonths ?? 1} max={selected?.maxTenureMonths} value={tenureMonths || ''} onChange={e => setTenureMonths(Number(e.target.value))} placeholder="e.g. 24" /></div></div>
        {selected && amount > 0 && (amount < selected.minAmount || amount > selected.maxAmount || tenureMonths < selected.minTenureMonths || tenureMonths > selected.maxTenureMonths) && <p className="field-error" role="alert">Enter an amount and term within this product's ranges.</p>}
        <Emi productId={selected?.id} amount={selected && amount >= selected.minAmount && amount <= selected.maxAmount ? amount : undefined} tenureMonths={selected && tenureMonths >= selected.minTenureMonths && tenureMonths <= selected.maxTenureMonths ? tenureMonths : undefined} />
      </div>}
    </div>
  </div></section><section className="container-main grid gap-6 py-16 md:grid-cols-3"><div className="card"><span className="text-sea font-bold">01 / Explore</span><h3 className="mt-4">Find your fit</h3><p className="mt-2 text-muted">See available products and estimate payments in seconds.</p></div><div className="card"><span className="text-sea font-bold">02 / Apply</span><h3 className="mt-4">At your pace</h3><p className="mt-2 text-muted">A guided application with a chance to review before sending.</p></div><div className="card"><span className="text-sea font-bold">03 / Track</span><h3 className="mt-4">Stay in the know</h3><p className="mt-2 text-muted">Follow your application from submission to decision.</p></div></section></>
}

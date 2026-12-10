import { useEffect, useState } from 'react'
import { api } from './api'
import { money } from './components'
import type { Preview } from './types'

export function Emi({ productId, amount, tenureMonths }: { productId?: number; amount?: number; tenureMonths?: number }) {
  const [preview, setPreview] = useState<Preview | null>(null)
  const [state, setState] = useState<'idle' | 'loading' | 'error' | 'ready'>('idle')
  const [refresh, setRefresh] = useState(0)
  useEffect(() => {
    setPreview(null)
    if (!productId || !amount || !tenureMonths || amount <= 0 || tenureMonths <= 0) { setState('idle'); return }
    let current = true
    setState('loading')
    const timer = window.setTimeout(() => {
      api.preview({ productId, amount, tenureMonths }).then(data => {
        if (current) { setPreview(data); setState('ready') }
      }).catch(() => { if (current) setState('error') })
    }, 350)
    return () => { current = false; window.clearTimeout(timer) }
  }, [productId, amount, tenureMonths, refresh])
  return <div className="rounded-2xl bg-ink p-6 text-white" aria-live="polite">
    <p className="text-sm font-semibold text-teal-100">Estimated monthly payment</p>
    <p className="mt-3 text-3xl font-bold" data-testid="emi-value">{state === 'ready' && preview ? money(preview.emi) : '—'}</p>
    <p className="mt-3 text-sm text-slate-200">{state === 'idle' ? 'Select a product, amount and term to see your estimate.' : state === 'loading' ? 'Calculating your estimate…' : state === 'error' ? 'Estimate unavailable right now.' : 'An estimate, not a lending decision.'}</p>
    {state === 'error' && <button className="mt-3 text-sm font-semibold underline" onClick={() => setRefresh(v => v + 1)}>Retry estimate</button>}
  </div>
}

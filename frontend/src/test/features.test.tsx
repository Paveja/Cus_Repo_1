import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider, RequireRole } from '../auth'
import { api } from '../api'
import { Emi } from '../Emi'
import { Apply } from '../pages/Apply'
import type { Product } from '../types'

const product: Product = { id: 1, name: 'Personal loan', minAmount: 1000, maxAmount: 50000, interestRate: 8, minTenureMonths: 6, maxTenureMonths: 60, active: true }
afterEach(() => { cleanup(); vi.restoreAllMocks(); sessionStorage.clear() })
beforeEach(() => { sessionStorage.clear() })

describe('EMI calculator', () => {
  it('requests a public preview and shows the returned monthly payment', async () => {
    const preview = vi.spyOn(api, 'preview').mockResolvedValue({ emi: 452.35 })
    const { rerender } = render(<Emi productId={1} amount={10000} tenureMonths={24} />)
    expect(screen.getByText('Calculating your estimate…')).toBeInTheDocument()
    await waitFor(() => expect(preview).toHaveBeenCalledWith({ productId: 1, amount: 10000, tenureMonths: 24 }))
    expect(await screen.findByTestId('emi-value')).toHaveTextContent('$452.35')
    rerender(<Emi productId={1} amount={0} tenureMonths={24} />)
    expect(screen.getByTestId('emi-value')).toHaveTextContent('—')
  })
})

describe('application wizard', () => {
  it('requires a product and enforces its amount and term ranges before income step', async () => {
    vi.spyOn(api, 'products').mockResolvedValue([product])
    const create = vi.spyOn(api, 'createApplication').mockResolvedValue({} as never)
    render(<MemoryRouter initialEntries={['/apply']}><Routes><Route path="/apply" element={<Apply />} /></Routes></MemoryRouter>)
    expect(await screen.findByRole('heading', { name: 'Choose your loan' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(await screen.findByText('Choose a product')).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Loan product'), { target: { value: '1' } })
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(await screen.findByRole('heading', { name: 'Set your amount and term' })).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Loan amount'), { target: { value: '100' } })
    fireEvent.change(screen.getByLabelText('Term (months)'), { target: { value: '3' } })
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(await screen.findByText(/Amount must be between/)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Set your amount and term' })).toBeInTheDocument()
    expect(create).not.toHaveBeenCalled()
  })
})

describe('role route guards', () => {
  function guards() { return <MemoryRouter initialEntries={['/officer']}><AuthProvider><Routes><Route path="/officer" element={<RequireRole role="OFFICER"><div>Officer content</div></RequireRole>} /><Route path="/login" element={<div>Sign in first</div>} /><Route path="/dashboard" element={<div>Applicant home</div>} /></Routes></AuthProvider></MemoryRouter> }
  it('redirects unauthenticated visitors to login', () => { render(guards()); expect(screen.getByText('Sign in first')).toBeInTheDocument() })
  it('redirects a different role to its own home', () => {
    sessionStorage.setItem('loanly-session', JSON.stringify({ token: 'test', role: 'APPLICANT', name: 'A', email: 'a@example.com' }))
    render(guards()); expect(screen.getByText('Applicant home')).toBeInTheDocument()
  })
  it('allows the correct role', () => {
    sessionStorage.setItem('loanly-session', JSON.stringify({ token: 'test', role: 'OFFICER', name: 'O', email: 'o@example.com' }))
    render(guards()); expect(screen.getByText('Officer content')).toBeInTheDocument()
  })
})

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App.jsx'

describe('Counter', () => {
  it('increments, decrements, and resets the count', async () => {
    const user = userEvent.setup()
    render(<App />)

    const getCount = () => screen.getByRole('status', { name: /current count/i })

    await user.click(screen.getByRole('button', { name: /increment/i }))
    expect(getCount()).toHaveTextContent('1')

    await user.click(screen.getByRole('button', { name: /decrement/i }))
    expect(getCount()).toHaveTextContent('0')

    await user.click(screen.getByRole('button', { name: /increment/i }))
    await user.click(screen.getByRole('button', { name: /reset/i }))
    expect(getCount()).toHaveTextContent('0')
  })
})

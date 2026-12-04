import { useState } from 'react'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <main className="app-shell">
      <section className="counter-card" aria-labelledby="counter-title">
        <div className="eyebrow">Simple utility</div>
        <h1 id="counter-title">Counter</h1>
        <p className="subtitle">Keep track of your count with a few simple actions.</p>

        <div className="count-display" aria-live="polite" aria-atomic="true">
          <span className="count-label">Current count</span>
          <span className="count-value">{count}</span>
        </div>

        <div className="actions" aria-label="Counter actions">
          <button type="button" className="action-button secondary" onClick={() => setCount((value) => value - 1)}>
            <span aria-hidden="true">−</span>
            Decrement
          </button>
          <button type="button" className="action-button primary" onClick={() => setCount((value) => value + 1)}>
            <span aria-hidden="true">＋</span>
            Increment
          </button>
          <button type="button" className="action-button tertiary" onClick={() => setCount(0)}>
            Reset
          </button>
        </div>

        <p className="hint">Tip: the count can go below zero.</p>
      </section>
    </main>
  )
}

export default App

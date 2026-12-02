import { useState } from 'react'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <main className="app-shell">
      <section className="counter-card" aria-labelledby="counter-title">
        <p className="eyebrow">Simple controls</p>
        <h1 id="counter-title">Counter</h1>
        <p className="description">Use the buttons to change the current count.</p>

        <output className="count-display" aria-live="polite" aria-label={`Current count: ${count}`}>
          {count}
        </output>

        <div className="actions" aria-label="Counter actions">
          <button type="button" onClick={() => setCount((value) => value - 1)}>
            Decrement
          </button>
          <button type="button" className="primary" onClick={() => setCount((value) => value + 1)}>
            Increment
          </button>
          <button type="button" className="subtle" onClick={() => setCount(0)}>
            Reset
          </button>
        </div>
      </section>
    </main>
  )
}

export default App

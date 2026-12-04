import { useState } from 'react'

function App() {
  const [count, setCount] = useState(0)
  const [animationDirection, setAnimationDirection] = useState('idle')

  const changeCount = (amount) => {
    setCount((value) => value + amount)
    setAnimationDirection(amount > 0 ? 'up' : 'down')
  }

  const resetCount = () => {
    if (count !== 0) {
      setAnimationDirection(count > 0 ? 'down' : 'up')
    }
    setCount(0)
  }

  return (
    <main className="app-shell">
      <section className="counter-card" aria-labelledby="counter-title">
        <div className="eyebrow">A little arithmetic</div>
        <h1 id="counter-title">Counter</h1>
        <p className="intro">Use the controls to change the number.</p>

        <output
          key={`${count}-${animationDirection}`}
          className={`count-display count-display--${animationDirection}`}
          aria-live="polite"
          aria-label={`Current count: ${count}`}
        >
          {count}
        </output>

        <div className="actions" aria-label="Counter controls">
          <button type="button" onClick={() => changeCount(-1)}>
            <span aria-hidden="true">−</span>
            Decrement
          </button>
          <button type="button" className="reset-button" onClick={resetCount}>
            Reset
          </button>
          <button type="button" onClick={() => changeCount(1)}>
            <span aria-hidden="true">+</span>
            Increment
          </button>
        </div>
      </section>
    </main>
  )
}

export default App

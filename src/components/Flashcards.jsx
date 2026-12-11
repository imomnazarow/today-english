import { useEffect, useState } from 'react'
import { speak } from '../lib/storage'

export default function Flashcards({ cards }) {
  const [order, setOrder] = useState(() => cards.map((_, i) => i))
  const [i, setI] = useState(0)
  const [flip, setFlip] = useState(false)

  const go = (d) => {
    setFlip(false)
    setI((x) => (x + d + order.length) % order.length)
  }
  const shuffle = () => {
    setFlip(false)
    setI(0)
    setOrder((o) => [...o].sort(() => Math.random() - 0.5))
  }

  useEffect(() => {
    const h = (e) => {
      if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
      else if (e.key === ' ') {
        e.preventDefault()
        setFlip((f) => !f)
      }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  if (!cards.length) return <p className="muted">Bu bölimda sözlar yöq.</p>
  const c = cards[order[i]]

  return (
    <div className="fc">
      <div className="muted center">{i + 1} / {order.length} · Kun {c.day}</div>
      <div className={`card ${flip ? 'back' : ''}`} onClick={() => setFlip((f) => !f)}>
        {!flip ? (
          <>
            <div className="big">{c.en}</div>
            <div className="muted">Javobni körış uçun bosing</div>
          </>
        ) : (
          <div className="ans">
            <div className="big sm">{c.uz}</div>
            <div><span className="tag">Collocations</span> {c.col}</div>
            <div><span className="tag">Example</span> {c.ex}</div>
            <div className="muted">{c.exUz}</div>
          </div>
        )}
      </div>
      <div className="row center">
        <button onClick={() => go(-1)}>←</button>
        <button onClick={() => speak(c.en)}>🔊</button>
        <button onClick={shuffle}>Aralaştir</button>
        <button onClick={() => go(1)}>→</button>
      </div>
    </div>
  )
}

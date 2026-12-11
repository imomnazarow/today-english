import { useEffect, useRef, useState } from 'react'
import { FiChevronLeft, FiChevronRight, FiVolume2, FiShuffle, FiCheck, FiX, FiRotateCcw, FiRepeat, FiCheckCircle, FiXCircle } from 'react-icons/fi'
import { speak } from '../lib/storage'

const FILTERS = [['all', 'Hammasi'], ['new', 'Belgilanmagan'], ['weak', 'Bilmaganlar']]

export default function Flashcards({ cards, progress, onMark }) {
  const [filter, setFilter] = useState('all')
  const [deck, setDeck] = useState(cards)
  const [i, setI] = useState(0)
  const [flip, setFlip] = useState(false)
  const [session, setSession] = useState({}) // key -> true (bildim) | false (bilmadim)
  const [finished, setFinished] = useState(false)
  const [dx, setDx] = useState(0) // sürilgan masofa
  const [dragging, setDragging] = useState(false)
  const [fly, setFly] = useState(null) // 'l' | 'r'
  const drag = useRef({ x: 0, moved: false })

  const pick = (f) => cards.filter((c) => (f === 'all' ? true : f === 'new' ? !progress[c.key] : progress[c.key]?.s === 'u'))
  const start = (list) => { setDeck(list); setI(0); setFlip(false); setSession({}); setFinished(false); setDx(0); setFly(null) }
  const changeFilter = (f) => { setFilter(f); start(pick(f)) }
  const go = (d) => { setFlip(false); setI((x) => (x + d + deck.length) % deck.length) }
  const shuffle = () => { setDeck((dk) => [...dk].sort(() => Math.random() - 0.5)); setI(0); setFlip(false) }

  const card = deck[i]
  const answer = (known) => {
    if (!card) return
    onMark(card.key, known)
    setSession((s) => ({ ...s, [card.key]: known }))
    setFlip(false)
    setDx(0)
    setFly(null)
    if (i + 1 < deck.length) setI(i + 1)
    else setFinished(true)
  }

  // Kartani uçirib yuborish animatsiyasi, so'ng javobni saqlaş
  const swipe = (known) => {
    if (fly || !card) return
    setFly(known ? 'r' : 'l')
    setTimeout(() => answer(known), 180)
  }

  const onDown = (e) => {
    if (fly) return
    drag.current = { x: e.clientX, moved: false }
    setDragging(true)
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onMove = (e) => {
    if (!dragging) return
    const d = e.clientX - drag.current.x
    if (Math.abs(d) > 8) drag.current.moved = true
    setDx(d)
  }
  const onUp = () => {
    if (!dragging) return
    setDragging(false)
    if (dx > 100) swipe(true)
    else if (dx < -100) swipe(false)
    else setDx(0)
  }

  useEffect(() => {
    const h = (e) => {
      if (finished || !deck.length) return
      if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
      else if (e.key === ' ') { e.preventDefault(); setFlip((f) => !f) }
      else if (e.key === '1') swipe(false)
      else if (e.key === '2') swipe(true)
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  const chips = (
    <div className="row wrap-s">
      {FILTERS.map(([v, t]) => (
        <button key={v} className={`chip ${filter === v ? 'on' : ''}`} onClick={() => changeFilter(v)}>
          {t} <small>{pick(v).length}</small>
        </button>
      ))}
    </div>
  )

  if (!deck.length) return <div className="fc">{chips}<p className="muted center">Bu filtrda sözlar yöq.</p></div>

  if (finished) {
    const known = deck.filter((c) => session[c.key] === true)
    const weak = deck.filter((c) => session[c.key] === false)
    return (
      <div className="fc">
        {chips}
        <div className="panel center">
          <h2>Tugadi</h2>
          <div className="row center">
            <span className="ok"><FiCheckCircle /> Bildim: <b>{known.length}</b></span>
            <span className="bad"><FiXCircle /> Bilmadim: <b>{weak.length}</b></span>
          </div>
          <div className="row center wrap-s" style={{ marginTop: 14 }}>
            {weak.length > 0 && <button className="on" onClick={() => start(weak)}><FiRepeat /> Bilmaganlarni qayta işlaş ({weak.length})</button>}
            <button onClick={() => start(pick(filter))}><FiRotateCcw /> Boştan boşlaş</button>
          </div>
        </div>
      </div>
    )
  }

  const st = progress[card.key]?.s
  return (
    <div className="fc">
      {chips}
      <div className="muted center">{i + 1} / {deck.length} · Kun {card.day}</div>
      <div
        className={`card ${flip ? 'back' : ''} ${dx > 40 ? 'go-ok' : dx < -40 ? 'go-bad' : ''}`}
        style={{
          transform: fly
            ? `translateX(${fly === 'r' ? 130 : -130}%) rotate(${fly === 'r' ? 18 : -18}deg)`
            : `translateX(${dx}px) rotate(${dx / 20}deg)`,
          transition: dragging ? 'none' : 'transform .18s ease',
        }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onClick={() => { if (!drag.current.moved) setFlip((f) => !f) }}
      >
        <span className="stamp bad" style={{ opacity: Math.min(Math.max(-dx, 0) / 100, 1) }}>Bilmadim</span>
        <span className="stamp ok" style={{ opacity: Math.min(Math.max(dx, 0) / 100, 1) }}>Bildim</span>
        {st === 'k' && <FiCheckCircle className="corner ok" />}
        {st === 'u' && <FiXCircle className="corner bad" />}
        {!flip ? (
          <>
            <div className="big">{card.en}</div>
            <div className="muted">Javobni körış uçun bosing</div>
          </>
        ) : (
          <div className="ans">
            <div className="big sm">{card.uz}</div>
            <div><span className="tag">Collocations</span> {card.col}</div>
            <div><span className="tag">Example</span> {card.ex}</div>
            <div className="muted">{card.exUz}</div>
          </div>
        )}
      </div>
      <div className="muted center">← chapga: bilmadim · ö'ngga: bildim →</div>
      <div className="row center">
        <button className="answer bad" onClick={() => swipe(false)}><FiX /> Bilmadim</button>
        <button className="answer ok" onClick={() => swipe(true)}><FiCheck /> Bildim</button>
      </div>
      <div className="row center">
        <button onClick={() => go(-1)} aria-label="Oldingi"><FiChevronLeft /></button>
        <button onClick={() => speak(card.en)} aria-label="Eşitiş"><FiVolume2 /></button>
        <button onClick={shuffle} aria-label="Aralaştir"><FiShuffle /></button>
        <button onClick={() => go(1)} aria-label="Keyingi"><FiChevronRight /></button>
      </div>
    </div>
  )
}

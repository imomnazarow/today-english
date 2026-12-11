import { useEffect, useState } from 'react'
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

  const pick = (f) => cards.filter((c) => (f === 'all' ? true : f === 'new' ? !progress[c.key] : progress[c.key]?.s === 'u'))
  const start = (list) => { setDeck(list); setI(0); setFlip(false); setSession({}); setFinished(false) }
  const changeFilter = (f) => { setFilter(f); start(pick(f)) }
  const go = (d) => { setFlip(false); setI((x) => (x + d + deck.length) % deck.length) }
  const shuffle = () => { setDeck((dk) => [...dk].sort(() => Math.random() - 0.5)); setI(0); setFlip(false) }

  const card = deck[i]
  const answer = (known) => {
    if (!card) return
    onMark(card.key, known)
    setSession((s) => ({ ...s, [card.key]: known }))
    setFlip(false)
    if (i + 1 < deck.length) setI(i + 1)
    else setFinished(true)
  }

  useEffect(() => {
    const h = (e) => {
      if (finished || !deck.length) return
      if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
      else if (e.key === ' ') { e.preventDefault(); setFlip((f) => !f) }
      else if (e.key === '1') answer(false)
      else if (e.key === '2') answer(true)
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
      <div className={`card ${flip ? 'back' : ''}`} onClick={() => setFlip((f) => !f)}>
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
      <div className="row center">
        <button className="answer bad" onClick={() => answer(false)}><FiX /> Bilmadim</button>
        <button className="answer ok" onClick={() => answer(true)}><FiCheck /> Bildim</button>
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

import { useState } from 'react'
import { FiChevronLeft, FiChevronRight, FiCheck } from 'react-icons/fi'
import { MONTH_NAMES, keyOf, numberOf, TOTAL_LESSONS } from '../lib/schedule'

export default function MonthView({ date, done, onPick }) {
  const [view, setView] = useState({ y: date.getFullYear(), m: date.getMonth() })
  const first = new Date(view.y, view.m, 1)
  const offset = (first.getDay() + 6) % 7 // duşanba birinçi
  const count = new Date(view.y, view.m + 1, 0).getDate()
  const today = keyOf(new Date())
  const shift = (k) => {
    const d = new Date(view.y, view.m + k, 1)
    setView({ y: d.getFullYear(), m: d.getMonth() })
  }
  const cells = [...Array(offset).fill(null), ...Array.from({ length: count }, (_, i) => i + 1)]

  return (
    <div>
      <div className="row between">
        <button onClick={() => shift(-1)} aria-label="Oldingi oy"><FiChevronLeft /></button>
        <b>{MONTH_NAMES[view.m]} {view.y}</b>
        <button onClick={() => shift(1)} aria-label="Keyingi oy"><FiChevronRight /></button>
      </div>
      <div className="cal">
        {['Du', 'Se', 'Ço', 'Pa', 'Ju', 'Şa', 'Ya'].map((d) => <div key={d} className="muted center">{d}</div>)}
        {cells.map((d, i) => {
          if (!d) return <div key={i} />
          const dt = new Date(view.y, view.m, d)
          const n = numberOf(dt)
          const k = keyOf(dt)
          const has = n >= 1 && n <= TOTAL_LESSONS
          return (
            <button key={i} className={`cell ${k === today ? 'today' : ''} ${keyOf(date) === k ? 'sel' : ''}`} onClick={() => onPick(dt)}>
              <span>{d}</span>
              <small className={has ? '' : 'muted'}>{n >= 1 ? `K${n}` : ''}</small>
              {done[k] && <i><FiCheck /></i>}
            </button>
          )
        })}
      </div>
    </div>
  )
}

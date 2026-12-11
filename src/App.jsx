import { useState } from 'react'
import { DAY_NAMES, MONTH_NAMES, TOTAL_LESSONS, keyOf, numberOf, planFor, tagLabel } from './lib/schedule'
import { useStored } from './lib/storage'
import WordList from './components/WordList'
import Flashcards from './components/Flashcards'
import MonthView from './components/MonthView'

const shift = (d, k) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + k)

export default function App() {
  const [date, setDate] = useState(() => new Date())
  const [tab, setTab] = useState('day') // day | month
  const [mode, setMode] = useState('list') // list | cards
  const [scope, setScope] = useState('all') // all | new | review
  const [done, setDone] = useStored('today-english:done', {})

  const n = numberOf(date)
  const plan = planFor(n)
  const key = keyOf(date)

  const groups = [
    ...(plan.newLesson ? [{ kind: 'new', label: 'Yangi sözlar', lesson: plan.newLesson }] : []),
    ...plan.review.map((r) => ({ kind: 'review', label: tagLabel(r.tag, plan.wd), lesson: r.lesson })),
  ]
  const shown = groups.filter((g) => scope === 'all' || g.kind === scope)
  const cards = shown.flatMap((g) => g.lesson.words.map((w) => ({ ...w, day: g.lesson.day })))
  const reviewCount = plan.review.reduce((s, r) => s + r.lesson.words.length, 0)

  return (
    <div className="app">
      <header>
        <div className="row between">
          <button onClick={() => setDate(shift(date, -1))}>←</button>
          <div className="center">
            <h1>{n >= 1 ? `Kun ${n} · ${plan.week}-hafta` : 'Boşlanmagan'}</h1>
            <div className="muted">
              {DAY_NAMES[date.getDay()]}, {date.getDate()}-{MONTH_NAMES[date.getMonth()]} {date.getFullYear()}
            </div>
          </div>
          <button onClick={() => setDate(shift(date, 1))}>→</button>
        </div>
        <div className="row center">
          <button className={tab === 'day' ? 'on' : ''} onClick={() => setTab('day')}>Kun</button>
          <button className={tab === 'month' ? 'on' : ''} onClick={() => setTab('month')}>Oy</button>
          <button onClick={() => setDate(new Date())}>Bugun</button>
        </div>
      </header>

      {tab === 'month' ? (
        <MonthView date={date} done={done} onPick={(d) => { setDate(d); setTab('day') }} />
      ) : (
        <main>
          <section className="panel">
            <h2>Bugungi vazifa</h2>
            {n < 1 && <p className="muted">Dastur 2026-yil 11-dekabrdan boşlanadi.</p>}
            {n > TOTAL_LESSONS && !reviewCount && (
              <p className="muted">Yangi sözlar tugadi. src/data/words.js ga yangi kun qöşing.</p>
            )}
            <ol className="tasks">
              {plan.newLesson && (
                <li><b>Yangi:</b> Kun {n} — {plan.newLesson.title} ({plan.newLesson.words.length} söz)</li>
              )}
              {reviewCount > 0 && (
                <li>
                  <b>{plan.wd === 0 ? 'Haftalik takrorlaş' : 'Takrorlaş'}:</b>{' '}
                  Kun {plan.review.map((r) => r.lesson.day).join(', ')} ({reviewCount} söz)
                </li>
              )}
            </ol>
            <label className="check">
              <input type="checkbox" checked={!!done[key]} onChange={(e) => setDone({ ...done, [key]: e.target.checked })} />
              Vazifa bajarildi
            </label>
          </section>

          {groups.length > 0 && (
            <>
              <div className="row between wrap">
                <div className="row">
                  <button className={mode === 'list' ? 'on' : ''} onClick={() => setMode('list')}>Röyxat</button>
                  <button className={mode === 'cards' ? 'on' : ''} onClick={() => setMode('cards')}>Fleşkartalar</button>
                </div>
                <div className="row">
                  {[['all', 'Hammasi'], ['new', 'Yangi'], ['review', 'Takror']].map(([v, t]) => (
                    <button key={v} className={scope === v ? 'on' : ''} onClick={() => setScope(v)}>{t}</button>
                  ))}
                </div>
              </div>
              {mode === 'list' ? (
                <WordList groups={shown} />
              ) : (
                <Flashcards key={key + scope} cards={cards} />
              )}
            </>
          )}
        </main>
      )}
    </div>
  )
}

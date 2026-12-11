import { useState } from 'react'
import {
  FiBookOpen, FiCalendar, FiAlertCircle, FiBarChart2, FiChevronLeft, FiChevronRight,
  FiTarget, FiList, FiLayers, FiCheckSquare, FiSquare,
} from 'react-icons/fi'
import LESSONS from './data/words'
import { DAY_NAMES, MONTH_NAMES, TOTAL_LESSONS, keyOf, numberOf, planFor, tagLabel } from './lib/schedule'
import { markProgress, wordKey } from './lib/progress'
import { useStored } from './lib/storage'
import WordList from './components/WordList'
import Flashcards from './components/Flashcards'
import MonthView from './components/MonthView'
import Progress from './components/Progress'

const shift = (d, k) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + k)
const TABS = [['day', 'Kun', FiBookOpen], ['month', 'Oy', FiCalendar], ['weak', 'Bilmaganlar', FiAlertCircle], ['stats', 'Progress', FiBarChart2]]
const withKeys = (lesson) => lesson.words.map((w) => ({ ...w, day: lesson.day, key: wordKey(lesson.day, w.en) }))

export default function App() {
  const [date, setDate] = useState(() => new Date())
  const [tab, setTab] = useState('day') // day | month | weak | stats
  const [mode, setMode] = useState('list') // list | cards
  const [scope, setScope] = useState('all') // all | new | review
  const [visit, setVisit] = useState(0) // "Bilmaganlar" bölimiga har kirişda yangi fleşkart seansı
  const [done, setDone] = useStored('today-english:done', {})
  const [progress, setProgress] = useStored('today-english:progress', {})

  const onMark = (key, known) => setProgress((p) => markProgress(p, key, known))

  const n = numberOf(date)
  const plan = planFor(n)
  const key = keyOf(date)
  const isToday = key === keyOf(new Date())

  const groups = [
    ...(plan.newLesson ? [{ kind: 'new', label: 'Yangi sözlar', lesson: plan.newLesson }] : []),
    ...plan.review.map((r) => ({ kind: 'review', label: tagLabel(r.tag, plan.wd), lesson: r.lesson })),
  ]
  const shown = groups.filter((g) => scope === 'all' || g.kind === scope)
  const cards = shown.flatMap((g) => withKeys(g.lesson))
  const reviewCount = plan.review.reduce((s, r) => s + r.lesson.words.length, 0)

  // Barça kunlardagi "bilmadim" belgilangan sözlar
  const weakGroups = LESSONS.map((l) => ({
    kind: 'review',
    label: 'Bilmagan',
    lesson: { ...l, words: l.words.filter((w) => progress[wordKey(l.day, w.en)]?.s === 'u') },
  })).filter((g) => g.lesson.words.length)
  const weakCards = weakGroups.flatMap((g) => withKeys(g.lesson))

  const modeButtons = (
    <div className="row">
      <button className={mode === 'list' ? 'on' : ''} onClick={() => setMode('list')}><FiList /> Röyxat</button>
      <button className={mode === 'cards' ? 'on' : ''} onClick={() => setMode('cards')}><FiLayers /> Fleşkart</button>
    </div>
  )

  return (
    <div className="app">
      {tab === 'day' && (
        <>
          <header>
            <div className="row between">
              <button onClick={() => setDate(shift(date, -1))} aria-label="Oldingi kun"><FiChevronLeft /></button>
              <div className="center">
                <h1>{n >= 1 ? `Kun ${n} · ${plan.week}-hafta` : 'Boşlanmagan'}</h1>
                <div className="muted">
                  {DAY_NAMES[date.getDay()]}, {date.getDate()}-{MONTH_NAMES[date.getMonth()]} {date.getFullYear()}
                </div>
              </div>
              <button onClick={() => setDate(shift(date, 1))} aria-label="Keyingi kun"><FiChevronRight /></button>
            </div>
            {!isToday && (
              <div className="row center"><button onClick={() => setDate(new Date())}><FiTarget /> Bugunga qaytiş</button></div>
            )}
          </header>

          <main>
            <section className="panel">
              <h2>{isToday ? 'Bugungi vazifa' : 'Kun vazifasi'}</h2>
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
              <button className={`donebtn ${done[key] ? 'on' : ''}`} onClick={() => setDone({ ...done, [key]: !done[key] })}>
                {done[key] ? <FiCheckSquare /> : <FiSquare />} Vazifa bajarildi
              </button>
            </section>

            {groups.length > 0 && (
              <>
                <div className="row between wrap">
                  {modeButtons}
                  <div className="row">
                    {[['all', 'Hammasi'], ['new', 'Yangi'], ['review', 'Takror']].map(([v, t]) => (
                      <button key={v} className={scope === v ? 'on' : ''} onClick={() => setScope(v)}>{t}</button>
                    ))}
                  </div>
                </div>
                {mode === 'list' ? (
                  <WordList groups={shown} progress={progress} />
                ) : (
                  <Flashcards key={key + scope} cards={cards} progress={progress} onMark={onMark} />
                )}
              </>
            )}
          </main>
        </>
      )}

      {tab === 'month' && (
        <MonthView date={date} done={done} onPick={(d) => { setDate(d); setTab('day') }} />
      )}

      {tab === 'weak' && (
        <main>
          <h1 className="h">Bilmaganlarim <span className="muted">({weakCards.length})</span></h1>
          {weakCards.length === 0 ? (
            <p className="muted">Hali bilmagan sözlar yöq. Fleşkartada "Bilmadim" ni bossangiz, sözlar şu yerda yiğiladi.</p>
          ) : (
            <>
              <div className="row between wrap">{modeButtons}</div>
              {mode === 'list' ? (
                <WordList groups={weakGroups} progress={progress} />
              ) : (
                <Flashcards key={`weak-${visit}-${mode}`} cards={weakCards} progress={progress} onMark={onMark} />
              )}
            </>
          )}
        </main>
      )}

      {tab === 'stats' && (
        <Progress
          progress={progress}
          done={done}
          onWeak={() => { setMode('cards'); setVisit((v) => v + 1); setTab('weak') }}
          onReset={() => setProgress({})}
        />
      )}

      <nav className="nav">
        {TABS.map(([id, label, Icon]) => (
          <button
            key={id}
            className={tab === id ? 'on' : ''}
            onClick={() => { setTab(id); if (id === 'weak') setVisit((v) => v + 1) }}
          >
            <Icon />
            <span>{label}</span>
            {id === 'weak' && weakCards.length > 0 && <b className="count">{weakCards.length}</b>}
          </button>
        ))}
      </nav>
    </div>
  )
}

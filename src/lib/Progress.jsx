import { FiCheckCircle, FiXCircle, FiHelpCircle, FiZap, FiAward, FiRepeat, FiTrash2 } from 'react-icons/fi'
import LESSONS from '../data/words'
import { keyOf } from '../lib/schedule'
import { wordKey } from '../lib/progress'

const pct = (a, b) => (b ? `${(a / b) * 100}%` : '0%')
const Bar = ({ k, u, t }) => (
  <div className="bar"><i className="k" style={{ width: pct(k, t) }} /><i className="u" style={{ width: pct(u, t) }} /></div>
)

export default function Progress({ progress, done, onWeak, onReset }) {
  const rows = LESSONS.map((l) => {
    let k = 0, u = 0
    l.words.forEach((w) => {
      const s = progress[wordKey(l.day, w.en)]?.s
      if (s === 'k') k++
      else if (s === 'u') u++
    })
    return { l, k, u, t: l.words.length }
  })
  const T = rows.reduce((s, r) => s + r.t, 0)
  const K = rows.reduce((s, r) => s + r.k, 0)
  const U = rows.reduce((s, r) => s + r.u, 0)

  let d = new Date()
  if (!done[keyOf(d)]) d = new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1)
  let streak = 0
  while (done[keyOf(d)]) { streak++; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1) }
  const doneDays = Object.values(done).filter(Boolean).length

  return (
    <div>
      <h1 className="h">Progress</h1>
      <div className="panel">
        <div className="row between"><b>Jami {T} söz</b><span className="muted">{Math.round((K / T) * 100) || 0}% öğrenildi</span></div>
        <Bar k={K} u={U} t={T} />
        <div className="stats">
          <span className="ok"><FiCheckCircle /> Bildim <b>{K}</b></span>
          <span className="bad"><FiXCircle /> Bilmadim <b>{U}</b></span>
          <span className="muted"><FiHelpCircle /> Ködrilmagan <b>{T - K - U}</b></span>
        </div>
        <div className="stats">
          <span><FiZap /> Ketma-ket kun <b>{streak}</b></span>
          <span><FiAward /> Bajarilgan kun <b>{doneDays}</b></span>
        </div>
        {U > 0 && <button className="on" onClick={onWeak}><FiRepeat /> Bilmaganlarni qayta işlaş ({U})</button>}
      </div>

      <h2 style={{ margin: '16px 0 8px' }}>Kunlar bö'yiça</h2>
      {rows.map(({ l, k, u, t }) => (
        <div className="lrow" key={l.day}>
          <div className="row between"><span><b>Kun {l.day}</b> · {l.title}</span><span className="muted">{k}/{t}</span></div>
          <Bar k={k} u={u} t={t} />
        </div>
      ))}

      <button className="danger" onClick={() => window.confirm('Barça progress öçirilsinmi?') && onReset()}>
        <FiTrash2 /> Progressni tozalaş
      </button>
    </div>
  )
}

import { useEffect, useState } from 'react'

const KEY = 'planner-timer'
const PRESETS = [5, 15, 25, 45, 60]
const IDLE = { status: 'idle', total: 25 * 60000, endAt: 0, remaining: 25 * 60000 }

const load = () => {
  try { return { ...IDLE, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { return IDLE }
}
const fmt = ms => {
  const s = Math.ceil(ms / 1000)
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60
  const p = n => String(n).padStart(2, '0')
  return h ? `${h}:${p(m)}:${p(sec)}` : `${p(m)}:${p(sec)}`
}
function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const osc = ctx.createOscillator()
    osc.connect(ctx.destination)
    osc.frequency.value = 880
    osc.start(); osc.stop(ctx.currentTime + 0.6)
  } catch {}
}

export default function Timer() {
  const [t, setT] = useState(load)
  const [now, setNow] = useState(Date.now())
  const [minutes, setMinutes] = useState(Math.round(load().total / 60000))

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(t)) } catch {} }, [t])

  useEffect(() => {
    const id = setInterval(() => {
      const n = Date.now()
      setNow(n)
      setT(cur => {
        if (cur.status === 'running' && cur.endAt <= n) {
          beep()
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('Timer finished', { body: "Time's up!" })
          }
          return { ...cur, status: 'done', remaining: 0 }
        }
        return cur
      })
    }, 250)
    return () => clearInterval(id)
  }, [])

  const left = t.status === 'running' ? Math.max(0, t.endAt - now) : t.remaining

  useEffect(() => {
    document.title = t.status === 'running' ? `${fmt(left)} · Planner` : 'Personal Planner'
    return () => { document.title = 'Personal Planner' }
  }, [left, t.status])

  function start() {
    const total = Math.max(1, Number(minutes) || 1) * 60000
    setT({ status: 'running', total, endAt: Date.now() + total, remaining: total })
  }
  const pause = () => setT({ ...t, status: 'paused', remaining: Math.max(0, t.endAt - Date.now()) })
  const resume = () => setT({ ...t, status: 'running', endAt: Date.now() + t.remaining })
  const reset = () => setT({ ...IDLE, total: t.total, remaining: t.total })
  const idle = t.status === 'idle' || t.status === 'done'
  const progress = t.total ? Math.min(100, ((t.total - left) / t.total) * 100) : 0

  return (
    <main>
      <h2>Timer</h2>
      <div className="timer">
        <div className="time" role="timer" aria-live="off">{fmt(idle && t.status === 'idle' ? Math.max(1, Number(minutes) || 1) * 60000 : left)}</div>
        <div className="bar"><div style={{ width: `${idle && t.status === 'idle' ? 0 : progress}%` }} /></div>
        {t.status === 'done' && <p className="notice">Time's up! 🎉</p>}
        {idle && (
          <>
            <div className="row center-row">
              {PRESETS.map(p => (
                <button key={p} className={Number(minutes) === p ? '' : 'ghost'} onClick={() => setMinutes(p)}>{p} min</button>
              ))}
              <label className="muted">Custom <input type="number" min="1" max="600" value={minutes}
                onChange={e => setMinutes(e.target.value)} style={{ width: '5rem' }} /> min</label>
            </div>
            <button onClick={start}>Start</button>
          </>
        )}
        {t.status === 'running' && <div className="row center-row"><button onClick={pause}>Pause</button><button className="ghost" onClick={reset}>Reset</button></div>}
        {t.status === 'paused' && <div className="row center-row"><button onClick={resume}>Resume</button><button className="ghost" onClick={reset}>Reset</button></div>}
        {t.status === 'done' && <button className="ghost" onClick={reset}>Reset</button>}
      </div>
      <p className="muted">Great for studying, working or exercising. The timer keeps counting if you switch tabs or refresh.</p>
    </main>
  )
}

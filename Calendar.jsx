import { useEffect, useState } from 'react'
import { supabase } from './supabase'

const pad = n => String(n).padStart(2, '0')
const key = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x }
const toLocalInput = iso => {
  const d = new Date(iso)
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}
const timeStr = iso => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

function rangeFor(cursor, view) {
  if (view === 'week') return { start: addDays(cursor, -cursor.getDay()), days: 7 }
  const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1)
  const last = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0)
  return {
    start: addDays(first, -first.getDay()),
    days: Math.ceil((first.getDay() + last.getDate()) / 7) * 7
  }
}

export default function Calendar() {
  const [view, setView] = useState('month')
  const [cursor, setCursor] = useState(new Date())
  const [selected, setSelected] = useState(new Date())
  const [events, setEvents] = useState([])
  const [form, setForm] = useState(null)
  const [error, setError] = useState('')

  const { start, days } = rangeFor(cursor, view)
  const cells = Array.from({ length: days }, (_, i) => addDays(start, i))

  async function load() {
    const end = addDays(start, days)
    const { data, error } = await supabase.from('events').select('*')
      .gte('start_at', start.toISOString()).lt('start_at', end.toISOString())
      .order('start_at')
    if (error) setError(error.message)
    else setEvents(data)
  }
  useEffect(() => { load() }, [view, cursor])

  const byDay = {}
  events.forEach(e => {
    const k = key(new Date(e.start_at))
    ;(byDay[k] ||= []).push(e)
  })

  function move(dir) {
    if (view === 'week') setCursor(addDays(cursor, dir * 7))
    else setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + dir, 1))
  }

  function openNew() {
    const k = key(selected)
    setForm({ title: '', start: `${k}T09:00`, end: `${k}T10:00`, important: false, notes: '' })
  }
  function openEdit(ev) {
    setForm({
      id: ev.id, title: ev.title, start: toLocalInput(ev.start_at),
      end: ev.end_at ? toLocalInput(ev.end_at) : '',
      important: ev.is_important, notes: ev.notes || ''
    })
  }

  async function save(e) {
    e.preventDefault()
    setError('')
    if (form.end && new Date(form.end) < new Date(form.start)) {
      return setError('The end time must be after the start time.')
    }
    const payload = {
      title: form.title,
      start_at: new Date(form.start).toISOString(),
      end_at: form.end ? new Date(form.end).toISOString() : null,
      is_important: form.important,
      notes: form.notes || null
    }
    const { error } = form.id
      ? await supabase.from('events').update(payload).eq('id', form.id)
      : await supabase.from('events').insert(payload)
    if (error) return setError(error.message)
    setForm(null); load()
  }

  async function remove(id) {
    await supabase.from('events').delete().eq('id', id)
    load()
  }

  const title = view === 'month'
    ? cursor.toLocaleDateString([], { month: 'long', year: 'numeric' })
    : `Week of ${start.toLocaleDateString([], { month: 'short', day: 'numeric' })}`
  const todayKey = key(new Date())
  const dayEvents = byDay[key(selected)] || []

  return (
    <main>
      <div className="cal-bar">
        <h2>{title}</h2>
        <div className="cal-controls">
          <button className="ghost" onClick={() => move(-1)} aria-label="Previous">‹</button>
          <button className="ghost" onClick={() => { setCursor(new Date()); setSelected(new Date()) }}>Today</button>
          <button className="ghost" onClick={() => move(1)} aria-label="Next">›</button>
          <select value={view} onChange={e => setView(e.target.value)}>
            <option value="month">Month</option>
            <option value="week">Week</option>
          </select>
        </div>
      </div>

      <div className="grid">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
          <div key={d} className="dow">{d}</div>
        ))}
        {cells.map(d => {
          const k = key(d)
          const list = byDay[k] || []
          const cls = ['cell', view,
            view === 'month' && d.getMonth() !== cursor.getMonth() ? 'other' : '',
            k === todayKey ? 'today' : '', k === key(selected) ? 'sel' : ''].join(' ')
          return (
            <button key={k} className={cls} onClick={() => setSelected(d)}>
              <span className="num">{d.getDate()}</span>
              {list.slice(0, view === 'week' ? 20 : 2).map(ev => (
                <span key={ev.id} className={`chip ${ev.is_important ? 'imp' : ''}`}>
                  {ev.is_important && '★ '}{view === 'week' && timeStr(ev.start_at) + ' '}{ev.title}
                </span>
              ))}
              {view === 'month' && list.length > 2 && <span className="muted">+{list.length - 2} more</span>}
            </button>
          )
        })}
      </div>

      <section className="day">
        <div className="cal-bar">
          <h3>{selected.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}</h3>
          <button onClick={openNew}>Add event</button>
        </div>
        {error && <p className="notice">{error}</p>}
        {dayEvents.length === 0 && <p className="muted">Nothing scheduled. Add an event for this day.</p>}
        <ul className="list">
          {dayEvents.map(ev => (
            <li key={ev.id}>
              <span className="title">
                {ev.is_important && '★ '}{ev.title}
                <span className="muted"> {timeStr(ev.start_at)}{ev.end_at && `–${timeStr(ev.end_at)}`}</span>
                {ev.notes && <span className="muted block">{ev.notes}</span>}
              </span>
              <button className="ghost" onClick={() => openEdit(ev)}>Edit</button>
              <button className="ghost" onClick={() => remove(ev.id)}>Delete</button>
            </li>
          ))}
        </ul>

        {form && (
          <form className="eventform" onSubmit={save}>
            <input placeholder="Event title" value={form.title} required
              onChange={e => setForm({ ...form, title: e.target.value })} />
            <label>Starts <input type="datetime-local" value={form.start} required
              onChange={e => setForm({ ...form, start: e.target.value })} /></label>
            <label>Ends <input type="datetime-local" value={form.end}
              onChange={e => setForm({ ...form, end: e.target.value })} /></label>
            <input placeholder="Notes (optional)" value={form.notes}
              onChange={e => setForm({ ...form, notes: e.target.value })} />
            <label className="check"><input type="checkbox" checked={form.important}
              onChange={e => setForm({ ...form, important: e.target.checked })} /> Mark as important</label>
            <div className="row">
              <button type="submit">{form.id ? 'Save changes' : 'Add event'}</button>
              <button type="button" className="ghost" onClick={() => setForm(null)}>Cancel</button>
            </div>
          </form>
        )}
      </section>
    </main>
  )
}

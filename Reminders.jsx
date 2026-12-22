import { useEffect, useRef, useState } from 'react'
import { supabase } from './supabase'

const toLocalInput = d => {
  const x = new Date(d)
  x.setMinutes(x.getMinutes() - x.getTimezoneOffset())
  return x.toISOString().slice(0, 16)
}
const fmt = iso => new Date(iso).toLocaleString([], {
  weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
})
const NOTIFIED_KEY = 'planner-notified'
const readNotified = () => {
  try { return JSON.parse(localStorage.getItem(NOTIFIED_KEY) || '[]') } catch { return [] }
}
const saveNotified = ids => {
  try { localStorage.setItem(NOTIFIED_KEY, JSON.stringify(ids.slice(-200))) } catch {}
}

export default function Reminders() {
  const [items, setItems] = useState([])
  const [form, setForm] = useState({ title: '', when: toLocalInput(Date.now() + 3600000) })
  const [editId, setEditId] = useState(null)
  const [error, setError] = useState('')
  const [perm, setPerm] = useState('Notification' in window ? Notification.permission : 'unsupported')
  const itemsRef = useRef([])

  async function load() {
    const { data, error } = await supabase.from('reminders').select('*')
      .order('is_completed').order('remind_at')
    if (error) setError(error.message)
    else { setItems(data); itemsRef.current = data }
  }
  useEffect(() => { load() }, [])

  // Check every 15 seconds for reminders that just became due
  useEffect(() => {
    const timer = setInterval(() => {
      if (!('Notification' in window) || Notification.permission !== 'granted') return
      const done = readNotified()
      const now = Date.now()
      itemsRef.current.forEach(r => {
        const due = new Date(r.remind_at).getTime()
        const recent = now - due < 10 * 60 * 1000
        if (!r.is_completed && due <= now && recent && !done.includes(r.id)) {
          new Notification('Reminder', { body: r.title })
          done.push(r.id)
          saveNotified(done)
        }
      })
      setItems(i => [...i]) // refresh "overdue" labels
    }, 15000)
    return () => clearInterval(timer)
  }, [])

  async function enableNotifications() {
    setPerm(await Notification.requestPermission())
  }

  async function save(e) {
    e.preventDefault()
    setError('')
    const payload = { title: form.title, remind_at: new Date(form.when).toISOString() }
    const { error } = editId
      ? await supabase.from('reminders').update(payload).eq('id', editId)
      : await supabase.from('reminders').insert(payload)
    if (error) return setError(error.message)
    setEditId(null)
    setForm({ title: '', when: toLocalInput(Date.now() + 3600000) })
    load()
  }

  function startEdit(r) {
    setEditId(r.id)
    setForm({ title: r.title, when: toLocalInput(r.remind_at) })
  }

  async function toggle(r) {
    await supabase.from('reminders').update({ is_completed: !r.is_completed }).eq('id', r.id)
    load()
  }

  async function remove(id) {
    await supabase.from('reminders').delete().eq('id', id)
    load()
  }

  const now = Date.now()

  return (
    <main>
      <h2>Reminders</h2>
      {perm === 'default' && (
        <p className="notice">
          Turn on notifications to get alerted when a reminder is due.{' '}
          <button className="link" onClick={enableNotifications}>Enable notifications</button>
        </p>
      )}
      {perm === 'denied' && (
        <p className="notice">Notifications are blocked. Allow them in your browser's site settings to get alerts.</p>
      )}
      <form className="row" onSubmit={save}>
        <input placeholder="Remind me to…" value={form.title} required
          onChange={e => setForm({ ...form, title: e.target.value })} />
        <input type="datetime-local" value={form.when} required
          onChange={e => setForm({ ...form, when: e.target.value })} />
        <button type="submit">{editId ? 'Save' : 'Add reminder'}</button>
        {editId && <button type="button" className="ghost" onClick={() => {
          setEditId(null); setForm({ title: '', when: toLocalInput(Date.now() + 3600000) })
        }}>Cancel</button>}
      </form>
      {error && <p className="notice">{error}</p>}
      {items.length === 0 && <p className="muted">No reminders yet. Add one above.</p>}
      <ul className="list">
        {items.map(r => {
          const overdue = !r.is_completed && new Date(r.remind_at).getTime() < now
          return (
            <li key={r.id} className={r.is_completed ? 'done' : ''}>
              <input type="checkbox" checked={r.is_completed} onChange={() => toggle(r)} />
              <span className="title">{r.title}</span>
              <span className={overdue ? 'tag high' : 'muted'}>{overdue ? 'Overdue · ' : ''}{fmt(r.remind_at)}</span>
              <button className="ghost" onClick={() => startEdit(r)}>Edit</button>
              <button className="ghost" onClick={() => remove(r.id)}>Delete</button>
            </li>
          )
        })}
      </ul>
      <p className="muted">Notifications appear while Planner is open in a browser tab. Alerts when the app is closed will come with the mobile version.</p>
    </main>
  )
}

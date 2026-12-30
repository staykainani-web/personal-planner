import { useEffect, useState } from 'react'
import { supabase } from './supabase'

export default function Tasks() {
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState('medium')
  const [dueDate, setDueDate] = useState('')
  const [error, setError] = useState('')

  async function load() {
    const { data, error } = await supabase
      .from('tasks').select('*')
      .order('is_completed').order('due_date', { nullsFirst: false })
    if (error) setError(error.message)
    else setTasks(data)
  }

  useEffect(() => { load() }, [])

  async function addTask(e) {
    e.preventDefault()
    const { error } = await supabase.from('tasks').insert({
      title, priority, due_date: dueDate || null
    })
    if (error) return setError(error.message)
    setTitle(''); setDueDate(''); load()
  }

  async function toggle(task) {
    await supabase.from('tasks').update({ is_completed: !task.is_completed }).eq('id', task.id)
    load()
  }

  async function remove(id) {
    await supabase.from('tasks').delete().eq('id', id)
    load()
  }

  async function rename(task) {
    const next = prompt('Edit task', task.title)
    if (next && next.trim()) {
      await supabase.from('tasks').update({ title: next.trim() }).eq('id', task.id)
      load()
    }
  }

  return (
    <main>
      <h2>Tasks</h2>
      <form className="row" onSubmit={addTask}>
        <input placeholder="What needs doing?" value={title} onChange={e => setTitle(e.target.value)} required />
        <select value={priority} onChange={e => setPriority(e.target.value)}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
        <button type="submit">Add task</button>
      </form>
      {error && <p className="notice">{error}</p>}
      {tasks.length === 0 && <p className="muted">No tasks yet. Add your first one above.</p>}
      <ul className="list">
        {tasks.map(t => (
          <li key={t.id} className={t.is_completed ? 'done' : ''}>
            <input type="checkbox" checked={t.is_completed} onChange={() => toggle(t)} />
            <span className="title">{t.title}</span>
            <span className={`tag ${t.priority}`}>{t.priority}</span>
            {t.due_date && <span className="muted">{t.due_date}</span>}
            <button className="ghost" onClick={() => rename(t)}>Edit</button>
            <button className="ghost" onClick={() => remove(t.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </main>
  )
}

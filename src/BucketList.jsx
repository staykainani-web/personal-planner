import { useEffect, useState } from 'react'
import { supabase } from './supabase'

export default function BucketList() {
  const [items, setItems] = useState([])
  const [title, setTitle] = useState('')
  const [target, setTarget] = useState('')
  const [error, setError] = useState('')

  async function load() {
    const { data, error } = await supabase.from('bucket_items').select('*')
      .order('is_completed').order('target_date', { nullsFirst: false })
    if (error) setError(error.message)
    else setItems(data)
  }
  useEffect(() => { load() }, [])

  async function add(e) {
    e.preventDefault()
    const { error } = await supabase.from('bucket_items').insert({ title, target_date: target || null })
    if (error) return setError(error.message)
    setTitle(''); setTarget(''); load()
  }
  async function toggle(i) {
    await supabase.from('bucket_items').update({ is_completed: !i.is_completed }).eq('id', i.id)
    load()
  }
  async function remove(id) {
    await supabase.from('bucket_items').delete().eq('id', id)
    load()
  }
  async function rename(i) {
    const next = prompt('Edit goal', i.title)
    if (next && next.trim()) {
      await supabase.from('bucket_items').update({ title: next.trim() }).eq('id', i.id)
      load()
    }
  }

  const done = items.filter(i => i.is_completed).length

  return (
    <main>
      <h2>Bucket list</h2>
      {items.length > 0 && <p className="muted">{done} of {items.length} completed</p>}
      <form className="row" onSubmit={add}>
        <input placeholder="Something I want to do…" value={title} required onChange={e => setTitle(e.target.value)} />
        <input type="date" value={target} onChange={e => setTarget(e.target.value)} aria-label="Target date (optional)" />
        <button type="submit">Add goal</button>
      </form>
      {error && <p className="notice">{error}</p>}
      {items.length === 0 && <p className="muted">Your list is empty. What do you want to accomplish someday?</p>}
      <ul className="list">
        {items.map(i => (
          <li key={i.id} className={i.is_completed ? 'done' : ''}>
            <input type="checkbox" checked={i.is_completed} onChange={() => toggle(i)} />
            <span className="title">{i.title}</span>
            {i.target_date && <span className="muted">by {i.target_date}</span>}
            <button className="ghost" onClick={() => rename(i)}>Edit</button>
            <button className="ghost" onClick={() => remove(i.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </main>
  )
}

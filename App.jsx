import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import Auth from './Auth.jsx'
import Tasks from './Tasks.jsx'
import Calendar from './Calendar.jsx'
import Reminders from './Reminders.jsx'

export default function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('calendar')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  if (loading) return <p className="center">Loading…</p>
  if (!session) return <Auth />

  return (
    <div className="shell">
      <header className="top">
        <h1>Planner</h1>
        <div>
          <span className="muted">{session.user.email}</span>
          <button className="ghost" onClick={() => supabase.auth.signOut()}>Log out</button>
        </div>
      </header>
      <nav className="tabs">
        <button className={tab === 'calendar' ? 'on' : ''} onClick={() => setTab('calendar')}>Calendar</button>
        <button className={tab === 'reminders' ? 'on' : ''} onClick={() => setTab('reminders')}>Reminders</button>
        <button className={tab === 'tasks' ? 'on' : ''} onClick={() => setTab('tasks')}>Tasks</button>
      </nav>
      {tab === 'calendar' && <Calendar />}
      {tab === 'reminders' && <Reminders />}
      {tab === 'tasks' && <Tasks />}
    </div>
  )
}

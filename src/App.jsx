import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import Auth from './Auth.jsx'
import Calendar from './Calendar.jsx'
import Reminders from './Reminders.jsx'
import Tasks from './Tasks.jsx'
import Timer from './Timer.jsx'
import BucketList from './BucketList.jsx'

const TABS = [
  ['calendar', 'Calendar', Calendar],
  ['reminders', 'Reminders', Reminders],
  ['tasks', 'Tasks', Tasks],
  ['timer', 'Timer', Timer],
  ['bucket', 'Bucket list', BucketList]
]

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
        {TABS.map(([id, label]) => (
          <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{label}</button>
        ))}
      </nav>
      {/* All tabs stay mounted (just hidden) so reminders and the timer keep running in the background */}
      {TABS.map(([id, , Page]) => (
        <div key={id} hidden={tab !== id}><Page /></div>
      ))}
    </div>
  )
}

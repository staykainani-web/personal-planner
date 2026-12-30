import { useState } from 'react'
import { supabase } from './supabase'

export default function Auth() {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')

  async function submit(e) {
    e.preventDefault()
    setMessage('')
    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setMessage(error.message)
    } else {
      const { error } = await supabase.auth.signUp({
        email, password, options: { data: { name } }
      })
      if (error) setMessage(error.message)
      else setMessage('Account created. Check your email to confirm, then log in.')
    }
  }

  return (
    <div className="auth">
      <h1>Planner</h1>
      <p className="muted">Your calendar, tasks and goals in one place.</p>
      <form onSubmit={submit}>
        {mode === 'register' && (
          <input placeholder="Your name" value={name} onChange={e => setName(e.target.value)} required />
        )}
        <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
        <input type="password" placeholder="Password (6+ characters)" minLength={6}
          value={password} onChange={e => setPassword(e.target.value)} required />
        <button type="submit">{mode === 'login' ? 'Log in' : 'Create account'}</button>
      </form>
      {message && <p className="notice">{message}</p>}
      <button className="link" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
        {mode === 'login' ? 'New here? Create an account' : 'Have an account? Log in'}
      </button>
    </div>
  )
}

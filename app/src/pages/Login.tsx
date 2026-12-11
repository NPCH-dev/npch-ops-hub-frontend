import { useState, type FormEvent } from 'react'
import { useAuth } from '../auth'

export default function Login() {
  const { signIn } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true); setError('')
    try { await signIn(username.trim(), password, remember) }
    catch (err) { setError(err instanceof Error ? err.message : 'Sign-in failed') }
    finally { setBusy(false) }
  }

  return (
    <div className="center">
      <form className="card login" onSubmit={submit}>
        <h1>NPCH Ops Hub</h1>
        <label>Username<input value={username} onChange={e => setUsername(e.target.value)} autoFocus /></label>
        <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} /></label>
        <label className="row"><input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} /> Stay signed in</label>
        {error && <div className="error">{error}</div>}
        <button disabled={busy || !username || !password}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </div>
  )
}

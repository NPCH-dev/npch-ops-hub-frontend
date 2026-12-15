import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useAuth } from '../auth'

export default function Login() {
  const { signIn, signInGoogle } = useAuth()
  const gbtn = useRef<HTMLDivElement>(null)
  const rememberRef = useRef(true)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => { rememberRef.current = remember }, [remember])
  useEffect(() => {
    const init = () => {
      const g = (window as any).google?.accounts?.id
      if (!g || !gbtn.current) return false
      g.initialize({
        client_id: '308405283442-nnmmuatv3bbfo3op6l4apq5utsvanapv.apps.googleusercontent.com',
        callback: async (r: { credential?: string }) => {
          if (!r.credential) return
          try { await signInGoogle(r.credential, rememberRef.current) }
          catch (err) { setError('Google sign-in failed: ' + (err instanceof Error ? err.message : String(err))) }
        },
        auto_select: false,
      })
      g.renderButton(gbtn.current, { theme: 'outline', size: 'large', text: 'signin_with', width: 280 })
      return true
    }
    if (init()) return
    let s = document.querySelector<HTMLScriptElement>('script[data-gsi]')
    if (!s) {
      s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.dataset.gsi = '1'
      document.head.appendChild(s)
    }
    const t = setInterval(() => { if (init()) clearInterval(t) }, 300)
    return () => clearInterval(t)
  }, [signInGoogle])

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
        <label>Username<input name="username" autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} autoFocus /></label>
        <label>Password<input type="password" name="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} /></label>
        <label className="row"><input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} /> Stay signed in</label>
        {error && <div className="error">{error}</div>}
        <button disabled={busy || !username || !password}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <div className="divider">or</div>
        <div ref={gbtn} style={{ display: 'flex', justifyContent: 'center' }} />
      </form>
    </div>
  )
}

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useAuth } from '../auth'
import { Btn, Field, Input } from '../ui'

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
    <div className="min-h-screen flex items-center justify-center p-3">
      <form className="w-full max-w-[340px] flex flex-col gap-3 bg-surface border border-line rounded-lg p-5 shadow-card" onSubmit={submit}>
        <h1 className="m-0 text-xl font-bold">NPCH Ops Hub</h1>
        <Field label="Username"><Input name="username" autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} autoFocus /></Field>
        <Field label="Password"><Input type="password" name="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} /></Field>
        <label className="flex flex-row items-center gap-1.5 text-xs text-fg2"><input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} /> Stay signed in</label>
        {error && <div className="text-bad text-xs">{error}</div>}
        <Btn disabled={busy || !username || !password}>{busy ? 'Signing in…' : 'Sign in'}</Btn>
        <div className="text-center text-xs text-fg3">or</div>
        <div ref={gbtn} className="flex justify-center" />
      </form>
    </div>
  )
}

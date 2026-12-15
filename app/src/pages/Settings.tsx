import { useState } from 'react'
import { api, apiBase } from '../lib/api'
import { useAuth } from '../auth'

export default function Settings() {
  const { user } = useAuth()
  const [name, setName] = useState(user?.full_name ?? '')
  const [pw, setPw] = useState('')
  const [msg, setMsg] = useState('')
  const [url, setUrl] = useState(() => { try { return localStorage.getItem('npch_api_url') ?? '' } catch { return '' } })
  const [health, setHealth] = useState('')

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault(); setMsg('')
    try {
      await api('/auth/me', { method: 'PATCH', body: JSON.stringify(pw ? { full_name: name, password: pw } : { full_name: name }) })
      setPw(''); setMsg('Profile saved.')
    } catch (er) { setMsg((er as Error).message) }
  }
  function saveUrl() { try { url.trim() ? localStorage.setItem('npch_api_url', url.trim()) : localStorage.removeItem('npch_api_url') } catch { /* storage unavailable */ } setHealth('Saved. Reload to apply.') }
  async function test() {
    setHealth('Testing…')
    try { const r = await fetch(apiBase().replace('/api/v1', '') + '/health'); setHealth(r.ok ? 'Connection OK' : `HTTP ${r.status}`) } catch (er) { setHealth((er as Error).message) }
  }

  return (
    <div className="narrow">
      <div className="toolbar"><h2>Settings</h2></div>
      <form className="card stack" onSubmit={saveProfile}>
        <h3>Profile</h3>
        <label>Email<input autoComplete="off" value={user?.email ?? ''} disabled /></label>
        <label>Name<input autoComplete="off" value={name} onChange={e => setName(e.target.value)} /></label>
        <label>New password (leave empty to keep)<input type="password" autoComplete="new-password" value={pw} onChange={e => setPw(e.target.value)} /></label>
        <div className="row"><button>Save profile</button><span className="muted">{msg}</span></div>
      </form>
      <div className="card stack">
        <h3>API connection</h3>
        <label>API base URL (empty = default)<input autoComplete="off" value={url} placeholder={apiBase()} onChange={e => setUrl(e.target.value)} /></label>
        <div className="row"><button onClick={saveUrl}>Save</button><button className="ghost" onClick={test}>Test connection</button><span className="muted">{health}</span></div>
      </div>
    </div>
  )
}

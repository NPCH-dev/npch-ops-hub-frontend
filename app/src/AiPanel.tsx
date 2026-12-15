import { useRef, useState } from 'react'
import { api } from './lib/api'

type Msg = { role: 'user' | 'assistant'; content: string }

export default function AiPanel({ onClose }: { onClose: () => void }) {
  const [msgs, setMsgs] = useState<Msg[]>([{ role: 'assistant', content: "Hi! I'm your NPCH Ops AI assistant. I have context about the current page, orders and sprint. Just ask!" }])
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const end = useRef<HTMLDivElement>(null)
  async function send() {
    const t = text.trim(); if (!t || busy) return
    const hist = [...msgs, { role: 'user' as const, content: t }]
    setMsgs(hist); setText(''); setBusy(true)
    try {
      const res = await api<{ reply?: string; message?: string }>('/ai/chat', { method: 'POST', body: JSON.stringify({ message: t, context: { page: location.hash.replace('#', '') || 'today' }, history: hist.slice(-10) }) })
      setMsgs(m => [...m, { role: 'assistant', content: res.reply || res.message || '(no answer from backend)' }])
    } catch (e) { setMsgs(m => [...m, { role: 'assistant', content: 'Error: ' + (e instanceof Error ? e.message : String(e)) }]) }
    finally { setBusy(false); setTimeout(() => end.current?.scrollIntoView({ behavior: 'smooth' }), 50) }
  }
  return (
    <aside className="aipanel">
      <div className="aihead"><b>✦ AI Assistant</b><button className="ghost" onClick={onClose} aria-label="Close">✕</button></div>
      <div className="aimsgs">{msgs.map((m, i) => <div key={i} className={'aimsg ' + m.role}>{m.content}</div>)}{busy && <div className="aimsg assistant muted">…</div>}<div ref={end} /></div>
      <div className="aiinput"><input autoComplete="off" value={text} placeholder="Ask me anything…" onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} /><button onClick={send} disabled={busy}>↑</button></div>
    </aside>
  )
}

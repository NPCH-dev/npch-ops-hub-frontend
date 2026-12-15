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
    <aside className="fixed inset-x-0 bottom-0 top-[var(--header-h)] z-[95] flex flex-col border-l border-line bg-surface lg:static lg:z-auto lg:h-full lg:w-[var(--ai-w,340px)] lg:shrink-0 lg:inset-auto">
      <div className="flex items-center justify-between border-b border-line px-3.5 py-3">
        <b className="text-sm">✦ AI Assistant</b>
        <button type="button" onClick={onClose} aria-label="Close" className="flex size-8 items-center justify-center rounded-md border-0 bg-transparent p-0 text-fg3 hover:bg-surface3 hover:text-fg">✕</button>
      </div>
      <div className="flex flex-1 flex-col gap-2 overflow-auto p-3">
        {msgs.map((m, i) => (
          <div key={i} className={'max-w-[92%] whitespace-pre-wrap rounded-[10px] px-3 py-[9px] text-[13px] ' + (m.role === 'user' ? 'self-end bg-accent text-white' : 'bg-surface3 text-fg')}>{m.content}</div>
        ))}
        {busy && <div className="max-w-[92%] rounded-[10px] bg-surface3 px-3 py-[9px] text-fg3">…</div>}
        <div ref={end} />
      </div>
      <div className="flex gap-1.5 border-t border-line p-2.5">
        <input autoComplete="off" value={text} placeholder="Ask me anything…" onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()}
          className="min-h-9 min-w-0 flex-1 rounded-md border border-line bg-page px-2.5 text-[13px] text-fg outline-none focus:border-accent" />
        <button type="button" onClick={send} disabled={busy} className="min-h-9 rounded-md bg-accent px-3.5 font-semibold text-accent-fg disabled:opacity-50">↑</button>
      </div>
    </aside>
  )
}

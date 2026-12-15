import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import { useAuth } from '../auth'
import { SP_GROUPS } from '../lib/sp'
import type { Order } from '../lib/types'

type Comment = { id: string; author: string; authorEmail?: string; role?: string; text: string; createdAt: string }
type Note = { id: string; type: string; text: string; author: string; at: string }
const TABS = ['Overview', 'Activities', 'Comments'] as const
const MASTER_EXTRA = ['entity', 'region', 'contact', 'sales', 'coordinator', 'delivery', 'location', 'days', 'participants', 'maxParticipants', 'addPaxPrice', 'amountNum', 'paymentTerms'] as const
const NUMERIC: string[] = ['days', 'participants', 'maxParticipants', 'addPaxPrice', 'amountNum']
const MASTER_LABELS: Record<string, string> = { customer_name: 'Customer', training_title: 'Training', entity: 'Entity', region: 'Region', contact: 'Key contact', sales: 'Sales owner', coordinator: 'Coordinator', delivery: 'Delivery', location: 'Location', days: 'Days', participants: 'Participants', maxParticipants: 'Max participants', addPaxPrice: 'Add. participant price', amountNum: 'Value (EUR)', paymentTerms: 'Payment terms' }

function fmt(v: unknown) { return v === null || v === undefined || v === '' ? '—' : String(v) }

export default function OrderDetail() {
  const { id = '' } = useParams()
  const qc = useQueryClient()
  const { user } = useAuth()
  const [tab, setTab] = useState<(typeof TABS)[number]>('Overview')
  const [text, setText] = useState('')
  const [noteType, setNoteType] = useState('note')
  const { data: o, isLoading, error } = useQuery({ queryKey: ['order', id], queryFn: () => api<Order>('/orders/' + encodeURIComponent(id)) })

  const nav = useNavigate()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState<Record<string, string>>({})
  const refresh = () => { qc.invalidateQueries({ queryKey: ['order', id] }); qc.invalidateQueries({ queryKey: ['orders'] }) }
  const save = useMutation({
    mutationFn: (patch: Record<string, unknown>) => api<Order>('/orders/' + encodeURIComponent(id), { method: 'PATCH', body: JSON.stringify({ extra: { ...(o?.extra ?? {}), ...patch } }) }),
    onSuccess: refresh,
  })
  const saveMaster = useMutation({
    mutationFn: (f: Record<string, string>) => {
      const extra: Record<string, unknown> = { ...(o?.extra ?? {}) }
      for (const k of MASTER_EXTRA) if (k in f) extra[k] = NUMERIC.includes(k) ? (f[k] === '' ? null : Number(f[k])) : f[k]
      return api<Order>('/orders/' + encodeURIComponent(id), { method: 'PATCH', body: JSON.stringify({ customer_name: f.customer_name, training_title: f.training_title, extra }) })
    },
    onSuccess: () => { setEditing(false); refresh() },
  })
  const transition = useMutation({
    mutationFn: (to: string) => api('/orders/' + encodeURIComponent(id) + '/transition', { method: 'POST', body: JSON.stringify({ to_status: to, actor_role: user?.role ?? 'management' }) }),
    onSuccess: refresh,
  })
  const archive = useMutation({
    mutationFn: (archived: boolean) => api<Order>('/orders/' + encodeURIComponent(id), { method: 'PATCH', body: JSON.stringify({ extra: { ...(o?.extra ?? {}), archived } }) }),
    onSuccess: (_r, archived) => { refresh(); if (archived) nav('/orders') },
  })

  if (isLoading) return <div className="muted">Loading…</div>
  if (error || !o) return <div className="error">{(error as Error)?.message ?? 'Order not found'}</div>
  const x = o.extra ?? {}
  const comments: Comment[] = x.comments ?? []
  const activities: Note[] = x.activities ?? []
  const who = user?.full_name || user?.email || 'unknown'
  const curGroup = SP_GROUPS.findIndex(g => g.statuses.some(s => s.key === o.status))
  const me = (arr: unknown[], item: unknown) => [...arr, item]
  const rid = () => Math.random().toString(36).slice(2, 10)

  const fields: [string, unknown][] = [
    ['Customer', o.customer_name], ['Entity', x.entity], ['Region', x.region], ['Key contact', x.contact],
    ['Contact email', x.bookingContact?.email ?? x.contactEmail ?? o.customer_email], ['Contact phone', x.bookingContact?.phone ?? x.contactPhone],
    ['Trainer', o.trainer_name], ['Sales owner', x.sales], ['Coordinator', x.coordinator],
    ['Delivery', x.delivery], ['Location', x.location], ['Days', x.days],
    ['Participants', x.participants], ['Max participants', x.maxParticipants], ['Add. participant price', x.addPaxPrice],
    ['Value', x.amountNum ? Number(x.amountNum).toLocaleString('de-DE') + ' €' : null], ['Payment terms', x.paymentTerms], ['PO', x.po ? 'yes' : 'no'],
  ]

  return (
    <div>
      <div className="toolbar">
        <Link to="/orders">← Orders</Link>
        <h2>{x.seq ?? ''} {o.customer_name}</h2>
        <span className="pill">{o.status.replace(/_/g, ' ')}</span>
        <button className="ghost" onClick={() => archive.mutate(!x.archived)} disabled={archive.isPending}>{x.archived ? 'Unarchive' : 'Archive'}</button>
      </div>
      <div className="row" style={{ marginBottom: 8 }}>
        <span className="muted">Move to status</span>
        <select value="" disabled={transition.isPending} onChange={e => { if (e.target.value) transition.mutate(e.target.value) }}>
          <option value="">Choose…</option>
          {SP_GROUPS.map(g => <optgroup key={g.id} label={g.id + ' ' + g.label}>{g.statuses.map(st => <option key={st.key} value={st.key} disabled={st.key === o.status}>{st.label}</option>)}</optgroup>)}
        </select>
        {transition.error && <span className="error">{(transition.error as Error).message}</span>}
      </div>
      <div className="muted" style={{ marginBottom: 8 }}>{o.training_title}</div>

      <div className="stepper">
        {SP_GROUPS.map((g, i) => (
          <div key={g.id} className={'step' + (i === curGroup ? ' current' : i < curGroup ? ' done' : '')}>
            <b>{g.id}</b> {g.label}
            {i === curGroup && <div className="muted">{g.statuses.map(s => (s.key === o.status ? '● ' : '○ ') + s.label).join('  ')}</div>}
          </div>
        ))}
      </div>

      <div className="tabs">{TABS.map(t => <button key={t} className={t === tab ? 'active' : ''} onClick={() => setTab(t)}>{t}{t === 'Comments' ? ` (${comments.length})` : t === 'Activities' ? ` (${activities.length})` : ''}</button>)}</div>

      {tab === 'Overview' && (
        <div>
          <div className="row end">
            {!editing && <button className="ghost" onClick={() => { setForm({ customer_name: o.customer_name ?? '', training_title: o.training_title ?? '', ...Object.fromEntries(MASTER_EXTRA.map(k => [k, x[k] == null ? '' : String(x[k])])) }); setEditing(true) }}>Edit master data</button>}
            {editing && <><button className="ghost" onClick={() => setEditing(false)}>Cancel</button><button disabled={saveMaster.isPending || !form.customer_name?.trim()} onClick={() => saveMaster.mutate(form)}>Save</button></>}
          </div>
          {saveMaster.error && <div className="error">{(saveMaster.error as Error).message}</div>}
          {editing
            ? <div className="grid">{Object.keys(form).map(k => <label key={k} className="card">{MASTER_LABELS[k] ?? k}<input autoComplete="off" type={NUMERIC.includes(k) ? 'number' : 'text'} value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} /></label>)}</div>
            : <div className="grid">{fields.map(([k, v]) => <div key={k} className="card"><div className="muted">{k}</div><div>{fmt(v)}</div></div>)}</div>}
        </div>
      )}

      {tab === 'Activities' && (
        <div>
          <div className="row">
            <select value={noteType} onChange={e => setNoteType(e.target.value)}>{['note', 'call', 'task', 'meeting'].map(t => <option key={t}>{t}</option>)}</select>
            <input autoComplete="off" style={{ flex: 1 }} value={text} onChange={e => setText(e.target.value)} placeholder="Add a note, call, task or meeting…" />
            <button disabled={!text.trim() || save.isPending} onClick={() => { save.mutate({ activities: me(activities, { id: rid(), type: noteType, text: text.trim(), author: who, at: new Date().toISOString() }) }); setText('') }}>Save</button>
          </div>
          {[...activities].reverse().map(a => <div key={a.id} className="card"><b>{a.type}</b> · {a.author} · {new Date(a.at).toLocaleString('de-DE')}<div>{a.text}</div></div>)}
          {activities.length === 0 && <div className="muted">No activities yet. Email conversations are not ported yet.</div>}
        </div>
      )}

      {tab === 'Comments' && (
        <div>
          <div className="row">
            <input autoComplete="off" style={{ flex: 1 }} value={text} onChange={e => setText(e.target.value)} placeholder="Write a comment…" />
            <button disabled={!text.trim() || save.isPending} onClick={() => { save.mutate({ comments: me(comments, { id: rid(), author: who, authorEmail: user?.email, role: user?.role, text: text.trim(), createdAt: new Date().toISOString() }) }); setText('') }}>Post</button>
          </div>
          {[...comments].reverse().map(c => (
            <div key={c.id} className="card"><b>{c.author}</b> {c.role && <span className="muted">({c.role})</span>} · {new Date(c.createdAt).toLocaleString('de-DE')}
              <div>{c.text}</div>
              {(c.authorEmail === user?.email || user?.role === 'admin') && <a href="#" onClick={e => { e.preventDefault(); save.mutate({ comments: comments.filter(k => k.id !== c.id) }) }}>delete</a>}
            </div>
          ))}
          {comments.length === 0 && <div className="muted">No comments yet.</div>}
        </div>
      )}
      {save.error && <div className="error">{(save.error as Error).message}</div>}
    </div>
  )
}

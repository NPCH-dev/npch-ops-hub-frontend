import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'

type Row = Record<string, any>
const HIDE = new Set(['id', 'extra', 'created_at', 'updated_at', 'password', 'hashed_password', 'description', 'body', 'raw'])

export function rowsOf(d: any): Row[] {
  if (Array.isArray(d)) return d
  if (d && Array.isArray(d.items)) return d.items
  if (d && Array.isArray(d.data)) return d.data
  if (d && Array.isArray(d.results)) return d.results
  return d && typeof d === 'object' ? [d] : []
}

function cell(v: any): string {
  if (v === null || v === undefined || v === '') return '—'
  if (Array.isArray(v)) return v.map(x => (typeof x === 'object' ? x?.name ?? x?.role ?? JSON.stringify(x) : String(x))).join(', ')
  if (typeof v === 'object') return JSON.stringify(v).slice(0, 80)
  if (typeof v === 'boolean') return v ? 'yes' : 'no'
  if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(v)) return new Date(v).toLocaleString('de-DE')
  return String(v)
}

export default function DataPage({ title, path, columns, note }: { title: string; path: string; columns?: string[]; note?: string }) {
  const [q, setQ] = useState('')
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ['data', path], queryFn: () => api<any>(path) })
  const rows = useMemo(() => rowsOf(data), [data])
  const cols = useMemo(() => {
    if (columns) return columns
    const first = rows[0] ?? {}
    return Object.keys(first).filter(k => !HIDE.has(k) && (typeof first[k] !== 'object' || Array.isArray(first[k]) || first[k] === null)).slice(0, 8)
  }, [rows, columns])
  const shown = rows.filter(r => !q.trim() || JSON.stringify(r).toLowerCase().includes(q.trim().toLowerCase()))
  return (
    <div>
      <div className="toolbar">
        <h2>{title}</h2>
        <input type="search" name="data-filter" autoComplete="off" placeholder="Search…" value={q} onChange={e => setQ(e.target.value)} />
        <button onClick={() => refetch()}>Reload</button>
        <span className="muted">{shown.length} rows</span>
      </div>
      {note && <div className="muted">{note}</div>}
      {isLoading && <div className="muted">Loading…</div>}
      {error && <div className="error">{(error as Error).message}</div>}
      <div style={{ overflowX: 'auto' }}>
        <table>
          <thead><tr>{cols.map(c => <th key={c}>{c.replace(/_/g, ' ')}</th>)}</tr></thead>
          <tbody>{shown.map((r, i) => <tr key={r.id ?? i}>{cols.map(c => <td key={c}>{cell(r[c])}</td>)}</tr>)}</tbody>
        </table>
      </div>
      {!isLoading && !error && shown.length === 0 && <div className="muted">No data.</div>}
    </div>
  )
}

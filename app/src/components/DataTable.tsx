import { useMemo, useState, type ReactNode } from 'react'

export type Col<T> = { key: string; header: string; render: (r: T) => ReactNode; num?: boolean; text?: (r: T) => string }

export default function DataTable<T>({ cols, data, empty = 'No entries.', searchable = true, rowKey }: {
  cols: Col<T>[]; data: T[]; empty?: string; searchable?: boolean; rowKey: (r: T, i: number) => string
}) {
  const [q, setQ] = useState('')
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return data
    return data.filter(r => cols.some(c => (c.text ? c.text(r) : '').toLowerCase().includes(s)))
  }, [q, data, cols])
  return (
    <div>
      {searchable && <input className="search" type="search" name="table-filter" autoComplete="off" placeholder="Search…" value={q} onChange={e => setQ(e.target.value)} />}
      <div className="tablewrap">
        <table>
          <thead><tr>{cols.map(c => <th key={c.key} className={c.num ? 'num' : ''}>{c.header}</th>)}</tr></thead>
          <tbody>{shown.map((r, i) => <tr key={rowKey(r, i)}>{cols.map(c => <td key={c.key} className={c.num ? 'num' : ''}>{c.render(r)}</td>)}</tr>)}</tbody>
        </table>
      </div>
      {shown.length === 0 && <div className="muted pad">{empty}</div>}
    </div>
  )
}

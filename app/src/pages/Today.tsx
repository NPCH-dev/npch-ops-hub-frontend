import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import { label } from '../lib/format'
import Query from '../components/Query'

type Section = { type: string; label?: string; items?: any[] }
type TodayData = { sections?: Section[]; summary?: Record<string, number> }

export default function Today() {
  const q = useQuery({ queryKey: ['today'], queryFn: () => api<TodayData>('/today') })
  const sections = q.data?.sections ?? []
  const sum = q.data?.summary ?? {}
  const tiles: [string, unknown][] = [['Overdue', sum.overdue_count], ['Approvals', sum.approval_count], ['Questions', sum.question_count], ['Total', sum.total_items ?? sections.flatMap(s => s.items ?? []).length]]
  return (
    <div>
      <div className="toolbar"><h2>Today</h2><span className="muted">{new Date().toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span></div>
      <Query loading={q.isLoading} error={q.error}>
        <div className="grid stats">{tiles.map(([k, v]) => <div key={k} className="card"><div className="muted">{k}</div><h3>{String(v ?? '—')}</h3></div>)}</div>
        {sections.every(s => !(s.items ?? []).length) && <div className="card">Nothing urgent today.</div>}
        {sections.filter(s => (s.items ?? []).length).map(s => (
          <section key={s.type} className="card">
            <h3>{s.label || label(s.type)} <span className="muted">({s.items!.length})</span></h3>
            {s.items!.map((it, i) => <div key={it.id ?? i} className="item"><b>{it.title || it.name || '—'}</b>{it.order_ref && <> · {it.order_id ? <Link to={'/orders/' + it.order_id}>{it.order_ref}</Link> : it.order_ref}</>}{it.subtitle && <div className="muted small">{it.subtitle}</div>}</div>)}
          </section>
        ))}
      </Query>
    </div>
  )
}

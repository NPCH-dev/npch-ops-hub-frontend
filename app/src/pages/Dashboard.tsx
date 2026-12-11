import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import { eur } from '../lib/format'
import Query from '../components/Query'

type Kpis = Record<string, number | null | undefined>

export default function Dashboard() {
  const q = useQuery({ queryKey: ['kpis'], queryFn: () => api<Kpis>('/dashboard/kpis') })
  const k = q.data ?? {}
  const n = (v: unknown) => (v === null || v === undefined ? '—' : String(v))
  const pct = k.revenue_target ? Math.round(((k.revenue_mtd ?? 0) / k.revenue_target) * 100) + '% of target' : ''
  const tiles: [string, string, string?][] = [
    ['Open orders', n(k.open_orders), `${k.orders_in_progress ?? 0} in progress`],
    ['Pending approvals', n(k.approvals_pending)],
    ['Overdue invoices', n(k.invoices_overdue), k.invoices_overdue_amount ? eur(k.invoices_overdue_amount) + ' overdue' : ''],
    ['Revenue MTD', k.revenue_mtd != null ? eur(k.revenue_mtd) : '—', pct],
    ['Bookings this month', n(k.bookings_this_month), k.training_days_this_month ? `${k.training_days_this_month} training days` : ''],
    ['Active trainers', n(k.trainers_active), k.trainers_needed != null ? `${k.trainers_needed} needed` : ''],
  ]
  return (
    <div>
      <div className="toolbar"><h2>Dashboard</h2></div>
      <Query loading={q.isLoading} error={q.error}>
        <div className="grid stats">{tiles.map(([t, v, s]) => <div key={t} className="card"><div className="muted">{t}</div><h3>{v}</h3>{s && <div className="muted small">{s}</div>}</div>)}</div>
      </Query>
    </div>
  )
}

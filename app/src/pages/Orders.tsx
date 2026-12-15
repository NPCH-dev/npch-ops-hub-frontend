import { Link } from 'react-router-dom'
import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { Order } from '../lib/types'

export default function Orders() {
  const [q, setQ] = useState('')
  const [showArchived, setShowArchived] = useState(false)
  const { data, isLoading, error } = useQuery({ queryKey: ['orders'], queryFn: () => api<Order[]>('/orders?limit=200') })

  const rows = useMemo(() => (data ?? [])
    .filter(o => showArchived || !o.extra?.archived)
    .filter(o => {
      const s = q.trim().toLowerCase()
      if (!s) return true
      return [o.customer_name, o.training_title, o.extra?.seq, o.extra?.bookingRef].some(v => String(v ?? '').toLowerCase().includes(s))
    }), [data, q, showArchived])

  return (
    <div>
      <div className="toolbar">
        <h2>Orderbook</h2>
        <input type="search" name="order-filter" autoComplete="off" placeholder="Search customer, training, reference…" value={q} onChange={e => setQ(e.target.value)} />
        <Link to="/orders/new" className="btnlink">New order</Link>
        <label className="row"><input type="checkbox" checked={showArchived} onChange={e => setShowArchived(e.target.checked)} /> Show archived</label>
      </div>
      {isLoading && <div className="muted">Loading…</div>}
      {error && <div className="error">{(error as Error).message}</div>}
      <div className="tablewrap"><table>
        <thead><tr><th>Ref</th><th>Customer</th><th>Training</th><th>Status</th><th>Sales</th><th>Delivery</th><th className="num">Value</th></tr></thead>
        <tbody>
          {rows.map(o => (
            <tr key={o.id}>
              <td>{o.extra?.seq ?? '—'}</td>
              <td><Link to={'/orders/' + o.id}>{o.customer_name}</Link></td>
              <td>{o.training_title}</td>
              <td><span className="pill">{o.status.replace(/_/g, ' ')}</span></td>
              <td>{o.extra?.sales ?? '—'}</td>
              <td>{o.extra?.delivery ?? '—'}</td>
              <td className="num">{o.extra?.amountNum ? Number(o.extra.amountNum).toLocaleString('de-DE') + ' €' : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table></div>
      {!isLoading && rows.length === 0 && <div className="muted">No orders.</div>}
    </div>
  )
}

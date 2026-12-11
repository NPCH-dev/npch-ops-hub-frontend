import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import { date, eur, label, rows } from '../lib/format'
import DataTable, { type Col } from '../components/DataTable'
import Query from '../components/Query'

const s = (v: unknown) => String(v ?? '')
const badge = (v: string, kind = '') => <span className={'pill ' + kind}>{v || '—'}</span>

function useList(key: string, path: string) {
  return useQuery({ queryKey: [key], queryFn: async () => rows(await api(path)) })
}

export function Bookings() {
  const qc = useQueryClient()
  const b = useList('bookings', '/booking-imports?limit=200')
  const o = useList('orders-all', '/orders?limit=200')
  const sync = useMutation({ mutationFn: () => api('/booking-imports/sync', { method: 'POST' }), onSuccess: () => qc.invalidateQueries({ queryKey: ['bookings'] }) })
  const byMsg = new Map<string, any>()
  ;(o.data ?? []).forEach((r: any) => { const m = r.extra?.bookingMessageId; if (m && !r.extra?.archived) byMsg.set(m, r) })
  const data = (b.data ?? []).filter((x: any) => x.company || x.course_name)
  const cols: Col<any>[] = [
    { key: 'ref', header: 'Ref', render: r => <b>{r.booking_ref || '—'}</b>, text: r => s(r.booking_ref) },
    { key: 'rec', header: 'Received', render: r => date(r.received_at || r.created_at) },
    { key: 'co', header: 'Company', render: r => r.company || '—', text: r => s(r.company) },
    { key: 'course', header: 'Course', render: r => r.course_name || '—', text: r => s(r.course_name) },
    { key: 'dates', header: 'Dates', render: r => r.start_date ? date(r.start_date) + (r.end_date && r.end_date !== r.start_date ? ' → ' + date(r.end_date) : '') : 'TBD' },
    { key: 'loc', header: 'Location', render: r => r.location_type || '—' },
    { key: 'del', header: 'Delegates', render: r => r.delegates ?? '—', num: true },
    { key: 'val', header: 'Value', render: r => r.total_price != null ? eur(r.total_price, r.currency || 'EUR') : '—', num: true },
    { key: 'own', header: 'Sales', render: r => r.sales_owner_email ? r.sales_owner_email.split('@')[0].replace('.', ' ') : '—' },
    { key: 'off', header: 'Offer', render: r => r.offer_number || '—' },
    { key: 'ord', header: 'Order', render: r => { const x = byMsg.get(r.message_id); return x ? <Link to={'/orders/' + x.id}>Open order</Link> : <Link to="/orders/new" state={{ booking: r }}>Create order</Link> } },
  ]
  return (
    <div>
      <div className="toolbar"><h2>Bookings</h2><button disabled={sync.isPending} onClick={() => sync.mutate()}>{sync.isPending ? 'Syncing…' : 'Sync mailbox'}</button></div>
      {sync.error && <div className="error">{(sync.error as Error).message}</div>}
      <Query loading={b.isLoading} error={b.error}><DataTable cols={cols} data={data} rowKey={(r, i) => r.message_id ?? String(i)} /></Query>
    </div>
  )
}

export function Inquiries() {
  const q = useList('inquiries', '/inquiries?limit=100')
  const d = q.data ?? []
  const total = d.reduce((a: number, r: any) => a + (r.budget_estimate || 0), 0)
  const weighted = d.reduce((a: number, r: any) => a + (r.budget_estimate || 0) * (r.probability_percent || 0) / 100, 0)
  const cols: Col<any>[] = [
    { key: 'c', header: 'Created', render: r => date(r.created_at) },
    { key: 'n', header: 'Customer', render: r => <b>{r.customer_name || '—'}</b>, text: r => s(r.customer_name) },
    { key: 't', header: 'Topic', render: r => r.training_topic || '—', text: r => s(r.training_topic) },
    { key: 'b', header: 'Budget', render: r => r.budget_estimate ? eur(r.budget_estimate) : '—', num: true },
    { key: 'p', header: 'Probability', render: r => badge((r.probability_percent ?? '—') + '%'), num: true },
    { key: 'a', header: 'Assigned to', render: r => r.assigned_to || '—', text: r => s(r.assigned_to) },
  ]
  return (
    <div>
      <div className="toolbar"><h2>Inquiries</h2></div>
      <div className="grid stats"><div className="card"><div className="muted">Open inquiries</div><h3>{d.length}</h3></div><div className="card"><div className="muted">Total pipeline</div><h3>{eur(total)}</h3></div><div className="card"><div className="muted">Weighted forecast</div><h3>{eur(weighted)}</h3></div></div>
      <Query loading={q.isLoading} error={q.error}><DataTable cols={cols} data={d} rowKey={(r, i) => r.id ?? String(i)} /></Query>
    </div>
  )
}

export function Invoices() {
  const q = useList('invoices', '/invoices?limit=100')
  const cols: Col<any>[] = [
    { key: 'r', header: 'Invoice', render: r => <b>{r.invoice_ref || '—'}</b>, text: r => s(r.invoice_ref) },
    { key: 'o', header: 'Order', render: r => r.order_ref || '—', text: r => s(r.order_ref) },
    { key: 'c', header: 'Customer', render: r => r.customer_name || '—', text: r => s(r.customer_name) },
    { key: 'a', header: 'Amount', render: r => eur(r.total_amount), num: true },
    { key: 'd', header: 'Due', render: r => <>{date(r.due_date)}{r.days_overdue > 0 && <span className="error small"> ({r.days_overdue}d overdue)</span>}</> },
    { key: 'p', header: 'Paid', render: r => r.paid_date ? date(r.paid_date) : '—' },
    { key: 's', header: 'Status', render: r => badge(s(r.status)), text: r => s(r.status) },
  ]
  return <div><div className="toolbar"><h2>Invoices</h2></div><Query loading={q.isLoading} error={q.error}><DataTable cols={cols} data={q.data ?? []} rowKey={(r, i) => r.id ?? String(i)} /></Query></div>
}

export function Payments() {
  const q = useList('payments', '/payments?limit=100')
  const cols: Col<any>[] = [
    { key: 'd', header: 'Date', render: r => date(r.payment_date) },
    { key: 'i', header: 'Invoice', render: r => <b>{r.invoice_ref || '—'}</b>, text: r => s(r.invoice_ref) },
    { key: 'o', header: 'Order', render: r => r.order_ref || '—', text: r => s(r.order_ref) },
    { key: 'c', header: 'Customer', render: r => r.customer_name || '—', text: r => s(r.customer_name) },
    { key: 'a', header: 'Amount', render: r => <b>{eur(r.amount)}</b>, num: true },
    { key: 's', header: 'Status', render: r => badge(r.status || 'pending'), text: r => s(r.status) },
  ]
  return <div><div className="toolbar"><h2>Payments</h2></div><Query loading={q.isLoading} error={q.error}><DataTable cols={cols} data={q.data ?? []} rowKey={(r, i) => r.id ?? String(i)} /></Query></div>
}

export function Trainers() {
  const q = useList('trainers', '/trainers?limit=100')
  const cols: Col<any>[] = [
    { key: 'n', header: 'Name', render: r => <b>{r.name || '—'}</b>, text: r => s(r.name) },
    { key: 'e', header: 'Email', render: r => r.email || '—', text: r => s(r.email) },
    { key: 'sk', header: 'Skills', render: r => Array.isArray(r.skills) ? r.skills.join(', ') : s(r.skills) || '—', text: r => s(r.skills) },
    { key: 'l', header: 'Location', render: r => r.location || r.region || '—', text: r => s(r.location) },
    { key: 'r', header: 'Day rate', render: r => r.day_rate != null ? eur(r.day_rate) : '—', num: true },
    { key: 'a', header: 'Status', render: r => badge(r.is_active === false ? 'inactive' : r.status || 'active') },
  ]
  return <div><div className="toolbar"><h2>Trainers</h2></div><Query loading={q.isLoading} error={q.error}><DataTable cols={cols} data={q.data ?? []} rowKey={(r, i) => r.id ?? String(i)} /></Query></div>
}

export function Approvals() {
  const qc = useQueryClient()
  const q = useList('approvals', '/approvals?status=pending&limit=100')
  const act = useMutation({
    mutationFn: ({ id, kind }: { id: string; kind: 'approve' | 'reject' }) => api(`/approvals/${id}/${kind}`, { method: 'POST', body: JSON.stringify({ comment: kind === 'approve' ? 'Approved via UI' : 'Rejected via UI' }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['approvals'] }),
  })
  const cols: Col<any>[] = [
    { key: 'c', header: 'Requested', render: r => date(r.created_at) },
    { key: 't', header: 'Type', render: r => label(r.type || r.approval_type) || '—', text: r => s(r.type) },
    { key: 'o', header: 'Order', render: r => r.order_ref || '—', text: r => s(r.order_ref) },
    { key: 'd', header: 'Details', render: r => r.title || r.description || r.reason || '—', text: r => s(r.title) + s(r.description) },
    { key: 'b', header: 'By', render: r => r.requested_by || '—' },
    { key: 'x', header: '', render: r => <span className="row"><button disabled={act.isPending} onClick={() => act.mutate({ id: r.id, kind: 'approve' })}>Approve</button><button className="danger" disabled={act.isPending} onClick={() => act.mutate({ id: r.id, kind: 'reject' })}>Reject</button></span> },
  ]
  return (
    <div>
      <div className="toolbar"><h2>Approvals</h2></div>
      {act.error && <div className="error">{(act.error as Error).message}</div>}
      <Query loading={q.isLoading} error={q.error}><DataTable cols={cols} data={q.data ?? []} empty="Nothing waiting for approval." rowKey={(r, i) => r.id ?? String(i)} /></Query>
    </div>
  )
}

export function Questions() {
  const q = useList('questions', '/data/tickets?status=needs_clarification')
  const cols: Col<any>[] = [
    { key: 'id', header: 'Ticket', render: r => <b>{r.ticket_id}</b>, text: r => s(r.ticket_id) },
    { key: 't', header: 'Title', render: r => r.title, text: r => s(r.title) },
    { key: 'd', header: 'Question', render: r => r.description || '—', text: r => s(r.description) },
    { key: 'u', header: 'Updated', render: r => date(r.updated_at) },
  ]
  return <div><div className="toolbar"><h2>Questions</h2></div><Query loading={q.isLoading} error={q.error}><DataTable cols={cols} data={q.data ?? []} empty="No open questions." rowKey={(r, i) => r.id ?? String(i)} /></Query></div>
}

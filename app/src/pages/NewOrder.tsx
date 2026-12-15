import { useState } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import { useAuth } from '../auth'
import type { Order } from '../lib/types'

const TERMS = ['', '7 days', '14 days', '30 days', '45 days', '60 days']
const MODELS: [string, string][] = [['after', 'Pay after delivery'], ['prepay', 'Prepayment'], ['down', 'Down payment']]

export default function NewOrder() {
  const nav = useNavigate(); const qc = useQueryClient(); const { user } = useAuth()
  const b = (useLocation().state as { booking?: any } | null)?.booking
  const [f, setF] = useState({
    customer: b?.company ?? '', contact: b?.contact_name ?? '', training: b?.course_name ?? '', days: '1', participants: String(b?.delegates ?? 1),
    maxParticipants: '', addPaxPrice: '', delivery: b?.start_date ?? '', location: b?.location_type ?? 'Online', entity: 'NP GER', region: 'D',
    sales: b?.sales_owner_email ? String(b.sales_owner_email).split('@')[0].replace('.', ' ') : '', amount: b?.total_price != null ? String(b.total_price) : '',
    terms: '', model: 'after', downPct: '', link: '',
  })
  const [err, setErr] = useState('')
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value })

  const create = useMutation({
    mutationFn: async () => {
      if (!f.customer.trim() || !f.training.trim()) throw new Error('Customer and training are required')
      const amount = parseFloat(f.amount) || 0
      const parts = parseInt(f.participants) || 1
      const now = new Date().toISOString()
      const role = (user?.role ?? '').toLowerCase()
      const approved = role === 'management' || role === 'admin'
      const by = user?.full_name || user?.email || 'user'
      const extra: Record<string, unknown> = {
        seq: 'B' + Date.now().toString(36).toUpperCase().slice(-6), entity: f.entity, status: 'BOOKING_RECEIVED', orderDate: now.slice(0, 10), region: f.region,
        sales: f.sales, location: f.location || 'Online', customer: f.customer.trim(), contact: f.contact, keyContact: f.contact, training: f.training.trim(),
        days: parseInt(f.days) || 1, participants: parts, maxParticipants: parseInt(f.maxParticipants) || null, addPaxPrice: parseFloat(f.addPaxPrice) || null,
        simpleCosts: { participants: parts, maxParticipants: parseInt(f.maxParticipants) || parts, pricePerAddPax: parseFloat(f.addPaxPrice) || 0 },
        delivery: f.delivery, confirmedDelivery: f.delivery, amountNum: amount, paymentTerms: f.terms, paymentModel: f.model,
        downPaymentPct: f.model === 'down' ? (parseInt(f.downPct) || null) : null, prepayment: f.model !== 'after', link: f.link, po: false,
        approval: approved ? { status: 'approved', by, at: now, decidedBy: by, decidedAt: now } : { status: 'requested', by, at: now },
      }
      if (b) Object.assign(extra, { bookingRef: b.booking_ref, bookingMessageId: b.message_id, offerNumber: b.offer_number ?? '', offerMessageId: b.offer_message_id ?? '', offerFile: b.offer_filename ?? '', bookingContact: { email: b.contact_email ?? '', phone: b.contact_phone ?? '' } })
      const r = await api<Order>('/orders', { method: 'POST', body: JSON.stringify({ customer_name: f.customer.trim(), training_title: f.training.trim(), extra }) })
      await api('/orders/' + r.id, { method: 'PATCH', body: JSON.stringify({ status: 'BOOKING_RECEIVED' }) })
      return r.id
    },
    onSuccess: id => { qc.invalidateQueries({ queryKey: ['orders'] }); qc.invalidateQueries({ queryKey: ['orders-all'] }); nav('/orders/' + id) },
    onError: e => setErr((e as Error).message),
  })

  const field = (k: keyof typeof f, name: string, type = 'text') => <label>{name}<input autoComplete="off" type={type} value={f[k]} onChange={set(k)} /></label>
  return (
    <form className="narrow stack" onSubmit={e => { e.preventDefault(); setErr(''); create.mutate() }}>
      <div className="toolbar"><Link to="/orders">← Orders</Link><h2>New order{b ? ` from booking ${b.booking_ref ?? ''}` : ''}</h2></div>
      <div className="grid">
        {field('customer', 'Customer *')}{field('contact', 'Key contact')}{field('training', 'Training *')}{field('days', 'Days', 'number')}
        {field('participants', 'Participants', 'number')}{field('maxParticipants', 'Max participants', 'number')}{field('addPaxPrice', 'Add. participant price', 'number')}
        {field('delivery', 'Delivery date', 'date')}{field('location', 'Location')}{field('entity', 'Entity')}
        <label>Region<select value={f.region} onChange={set('region')}>{['D', 'A', 'CH'].map(r => <option key={r}>{r}</option>)}</select></label>
        {field('sales', 'Sales owner')}{field('amount', 'Value', 'number')}
        <label>Payment terms<select value={f.terms} onChange={set('terms')}>{TERMS.map(t => <option key={t} value={t}>{t || '—'}</option>)}</select></label>
        <label>Payment model<select value={f.model} onChange={set('model')}>{MODELS.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        {f.model === 'down' && field('downPct', 'Down payment %', 'number')}
        {field('link', 'Link')}
      </div>
      {err && <div className="error">{err}</div>}
      <div className="row end"><Link to="/orders">Cancel</Link><button disabled={create.isPending}>{create.isPending ? 'Creating…' : 'Create order'}</button></div>
    </form>
  )
}

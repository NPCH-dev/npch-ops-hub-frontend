import { hasRoleName } from './roles'
import { useCallback, useEffect, useState } from 'react'
import { api } from './api'

type Marks = { baseline: string; refs: string[] }
type Row = { id: string; created_at?: string; extra?: Record<string, any> }

const norm = (v: unknown) => String(v ?? '').trim().toLowerCase()
const sameName = (a: unknown, b: unknown) => { const x = norm(a), y = norm(b); return !!x && !!y && (x === y || x.split(/[ @.]/)[0] === y.split(/[ @.]/)[0]) }

// Unread counters per user: new bookings / orders the user has not opened yet (server keeps the read marks).
export function useUnread(user: { full_name?: string; email?: string; role?: string } | null | undefined) {
  const [c, setC] = useState({ orders: 0, bookings: 0 })
  const load = useCallback(async () => {
    if (!user?.email) return
    const next = { orders: 0, bookings: 0 }
    try {
      const [m, rows] = await Promise.all([api<Marks>('/read-marks?kind=order'), api<Row[]>('/orders?limit=200')])
      const base = new Date(m.baseline).getTime(), seen = new Set(m.refs)
      next.orders = (Array.isArray(rows) ? rows : []).filter(o => {
        const x = o.extra || {}
        const arrived = Math.max(new Date(o.created_at || 0).getTime(), new Date(x.approval?.decidedAt || 0).getTime())
        if (x.archived || seen.has(o.id) || !arrived || arrived <= base) return false
        if (hasRoleName(user.role, 'admin', 'management')) return true
        return ['sales', 'coordinator', 'recruiter', 'finance', 'financeOwner'].some(k => x[k] && sameName(x[k], user.full_name || user.email))
      }).length
    } catch { /* keep zero */ }
    try {
      const [m, rows] = await Promise.all([api<Marks>('/read-marks?kind=booking'), api<any[]>('/booking-imports?limit=200')])
      const base = new Date(m.baseline).getTime(), seen = new Set(m.refs)
      const all = hasRoleName(user.role, 'admin', 'management')
      next.bookings = (Array.isArray(rows) ? rows : []).filter(b => {
        if (!(b.company || b.course_name) || seen.has(b.message_id)) return false
        const t = new Date(b.received_at || b.created_at || 0).getTime()
        return t > base && (all || norm(b.sales_owner_email) === norm(user.email))
      }).length
    } catch { /* keep zero */ }
    setC(next)
  }, [user?.email, user?.full_name, user?.role])
  useEffect(() => {
    if (!user?.email) return
    load()
    const t = setInterval(load, 45000)
    window.addEventListener('unread-changed', load)
    return () => { clearInterval(t); window.removeEventListener('unread-changed', load) }
  }, [user?.email, load])
  return c
}

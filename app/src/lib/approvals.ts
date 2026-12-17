import { hasRoleName } from './roles'
import { useCallback, useEffect, useState } from 'react'
import { api } from './api'

export type PendingItem = { id: string; kind: 'order' | 'approval'; title: string; sub: string; at: string }

type OrderRow = { id: string; customer_name?: string; training_title?: string; extra?: { approval?: { status?: string; by?: string; at?: string }; archived?: boolean; sales?: string } }

// Open approvals for the current user: order candidates waiting for management plus entries of /approvals.
export function usePendingApprovals(role: string | undefined) {
  const [items, setItems] = useState<PendingItem[]>([])
  const approver = hasRoleName(role, 'admin', 'management')
  const load = useCallback(async () => {
    const out: PendingItem[] = []
    try {
      if (approver) {
        const orders = await api<OrderRow[]>('/orders?limit=200')
        ;(Array.isArray(orders) ? orders : []).forEach(o => {
          const ap = o.extra?.approval
          if (ap?.status === 'requested' && !o.extra?.archived) out.push({ id: 'o-' + o.id, kind: 'order', title: 'Order candidate: ' + (o.customer_name || '—'), sub: [o.training_title, ap.by ? 'requested by ' + ap.by : ''].filter(Boolean).join(' · '), at: ap.at || '' })
        })
      }
    } catch { /* keep what we have */ }
    try {
      const r = await api<any>('/approvals?status=pending&limit=100')
      const arr: any[] = Array.isArray(r) ? r : (r?.items || r?.data || [])
      arr.forEach(a => out.push({ id: 'a-' + (a.id || out.length), kind: 'approval', title: a.title || a.subject || 'Approval', sub: a.description || a.requested_by || '', at: a.created_at || '' }))
    } catch { /* endpoint may not exist */ }
    out.sort((a, b) => String(b.at).localeCompare(String(a.at)))
    setItems(out)
  }, [approver])
  useEffect(() => {
    if (!role) return
    load()
    const t = setInterval(load, 45000)
    const f = () => document.visibilityState === 'visible' && load()
    document.addEventListener('visibilitychange', f)
    window.addEventListener('approvals-changed', load)
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', f); window.removeEventListener('approvals-changed', load) }
  }, [role, load])
  return { items, count: items.length, reload: load }
}

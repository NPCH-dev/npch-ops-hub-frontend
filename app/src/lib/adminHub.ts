import { hasRoleName } from './roles'
import { useCallback, useEffect, useState } from 'react'
import { api } from './api'

type Mail = { id?: string; readConfirmedAt?: string | null; actionDecision?: string | null; unread?: boolean; archived?: boolean; archived_at?: string | null; review_state?: string; assigned_to?: string | null }
type Act = { mail?: string; due?: string | null; owner?: string | null; done?: boolean }
type Pay = { mail?: string | null; due?: string | null; status?: string; owner?: string | null }

const norm = (v: unknown) => String(v ?? '').trim().toLowerCase()
const same = (a: unknown, b: unknown) => { const x = norm(a), y = norm(b); return !!x && !!y && (x === y || x.split(/[ @.]/)[0] === y.split(/[ @.]/)[0]) }
const today = () => new Date().toISOString().slice(0, 10)

// Admin Hub counters for the navigation: new post nobody has opened, work in progress, work that is overdue.
// Admin and management see everything; everybody else sees what is theirs.
export function useAdminHub(user: { full_name?: string; email?: string; role?: string } | null | undefined) {
  const [c, setC] = useState({ unread: 0, active: 0, overdue: 0 })
  const load = useCallback(async () => {
    if (!user?.email) return
    const all = hasRoleName(user.role, 'admin', 'management')
    const me = user.full_name || user.email
    const mine = (o?: string | null) => all || same(o, me)
    const next = { unread: 0, active: 0, overdue: 0 }
    try {
      const [mails, acts, pays] = await Promise.all([api<Mail[]>('/ch/mails'), api<Act[]>('/ch/actions'), api<Pay[]>('/ch/payables')])
      const t = today()
      const ml = (Array.isArray(mails) ? mails : []).filter(m => !m.archived && !m.archived_at)
      const draft = (m: Mail) => !m.review_state || m.review_state === 'draft'
      // New post: nobody has confirmed "I have read this mail" yet. Unreleased drafts belong to the admin, released mails to the person they went to.
      next.unread = ml.filter(m => !m.readConfirmedAt && (all ? draft(m) : !draft(m) && mine(m.assigned_to))).length
      // Work only counts once the employee has read the mail and accepted its action items.
      const accepted = new Set(ml.filter(m => m.actionDecision === 'accepted').map(m => String(m.id)))
      const open = (Array.isArray(acts) ? acts : []).filter(a => !a.done && a.due && a.mail && accepted.has(String(a.mail)) && mine(a.owner))
      next.active = open.filter(a => (a.due as string) >= t).length
      next.overdue = open.filter(a => (a.due as string) < t).length + (Array.isArray(pays) ? pays : []).filter(p => p.status !== 'paid' && p.due && (p.due as string) < t && p.mail && accepted.has(String(p.mail)) && mine(p.owner)).length
    } catch { /* keep zero */ }
    setC(next)
  }, [user?.email, user?.full_name, user?.role])
  useEffect(() => {
    if (!user?.email) return
    load()
    const t = setInterval(load, 60000)
    window.addEventListener('admin-hub-changed', load)
    return () => { clearInterval(t); window.removeEventListener('admin-hub-changed', load) }
  }, [user?.email, load])
  return c
}

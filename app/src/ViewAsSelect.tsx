import { useEffect, useState } from 'react'
import { api } from './lib/api'
import { useAuth } from './auth'
import { getViewAs, isViewing, setViewAs } from './lib/viewAs'

type Opt = { name: string; roles?: string[] }
const ROLES = ['office_management', 'finance', 'hr', 'sales', 'coordination', 'recruitment', 'management', 'mitarbeiter']

// Header switch: look at the whole app as a user or a role (admin only).
export default function ViewAsSelect() {
  const [users, setUsers] = useState<Opt[]>([])
  const cur = getViewAs()
  const { user: me } = useAuth()
  useEffect(() => {
    api<any>('/admin/view-as-options').then(r => {
      if (!Array.isArray(r)) return
      setUsers(r.some((o: Opt) => o.name === 'Merve Eser') ? r : [...r, { name: 'Merve Eser', roles: ['office_management', 'hr', 'finance'] }])
    }).catch(() => { /* list unavailable: roles only */ })
  }, [])
  const value = cur.user ? 'u:' + cur.user : cur.role ? 'r:' + cur.role : ''
  const pick = (v: string) => {
    if (v.startsWith('u:') && v.slice(2) === (me?.full_name || '')) setViewAs({})
    else if (v.startsWith('u:')) { const n = v.slice(2); setViewAs({ user: n, roles: users.find(u => u.name === n)?.roles || [] }) }
    else if (v.startsWith('r:')) setViewAs({ role: v.slice(2), roles: [v.slice(2)] })
    else setViewAs({})
    location.reload()
  }
  const on = isViewing(cur)
  return (
    <label className={'hidden shrink-0 flex-row flex-nowrap items-center gap-2 whitespace-nowrap text-[12px] md:flex ' + (on ? 'text-amber-500' : 'text-fg3')} title="View every page as a user or a role (test data and menu restrictions)">
      <span className="shrink-0 font-semibold uppercase tracking-wide">View as</span>
      <select id="view-as-global" value={value} onChange={e => pick(e.target.value)}
        className={'w-[190px] shrink-0 rounded-md border bg-page px-1.5 py-1 text-[12px] text-fg ' + (on ? 'border-amber-500/60' : 'border-line')}>
        <option value="">Me (admin, sees everything)</option>
        <optgroup label="Roles">{ROLES.map(r => <option key={r} value={'r:' + r}>{r}</option>)}</optgroup>
        <optgroup label="Users">
          {cur.user && !users.some(u => u.name === cur.user) && <option value={'u:' + cur.user}>{cur.user}</option>}
          {users.filter(u => u.name !== (me?.full_name || '')).map(u => <option key={u.name} value={'u:' + u.name} title={(u.roles || []).join(', ')}>{u.name}</option>)}
        </optgroup>
      </select>
    </label>
  )
}

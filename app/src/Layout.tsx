import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './auth'

const NAV: { group: string; items: { to: string; label: string; roles?: string[] }[] }[] = [
  { group: 'Overview', items: [{ to: '/today', label: 'Today' }, { to: '/dashboard', label: 'Dashboard' }] },
  { group: 'Sales', items: [{ to: '/inquiries', label: 'Inquiries' }, { to: '/bookings', label: 'Bookings' }, { to: '/orders', label: 'Orderbook' }] },
  { group: 'Operations', items: [{ to: '/trainers', label: 'Trainers' }, { to: '/approvals', label: 'Approvals', roles: ['management', 'coordination', 'finance'] }, { to: '/questions', label: 'Questions' }, { to: '/delivery', label: 'Delivery' }, { to: '/tasks', label: 'Tasks' }] },
  { group: 'Finance', items: [{ to: '/invoices', label: 'Invoices', roles: ['finance', 'management'] }, { to: '/payments', label: 'Payments', roles: ['finance', 'management'] }] },
  { group: 'Team', items: [
    { to: '/sprint', label: 'Sprint', roles: ['admin', 'management', 'system'] }, { to: '/backlog', label: 'Backlog', roles: ['admin', 'management', 'system'] },
    { to: '/development', label: 'Development', roles: ['admin', 'management', 'system'] }, { to: '/users', label: 'Users and roles', roles: ['admin', 'management'] }, { to: '/servers', label: 'Servers', roles: ['admin', 'system'] }, { to: '/settings', label: 'Settings' },
  ] },
]

export default function Layout() {
  const { user, signOut, hasRole } = useAuth()
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  useEffect(() => setOpen(false), [loc.pathname])
  return (
    <div className="shell">
      <header className="topbar"><button className="ghost" aria-label="Menu" onClick={() => setOpen(o => !o)}>☰</button><b>NPCH Ops Hub</b></header>
      <aside className={'sidebar' + (open ? ' open' : '')}>
        <div className="brand">NPCH Ops Hub</div>
        <nav>
          {NAV.map(g => {
            const items = g.items.filter(n => !n.roles || hasRole(...n.roles))
            if (!items.length) return null
            return <div key={g.group}><div className="navgroup">{g.group}</div>{items.map(n => <NavLink key={n.to} to={n.to} className={({ isActive }) => (isActive ? 'navlink active' : 'navlink')}>{n.label}</NavLink>)}</div>
          })}
        </nav>
        <div className="userbox">
          <div>{user?.full_name || user?.email}</div>
          <div className="muted small">{user?.role}</div>
          <button onClick={signOut}>Sign out</button>
        </div>
      </aside>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <main className="content"><Outlet /></main>
    </div>
  )
}

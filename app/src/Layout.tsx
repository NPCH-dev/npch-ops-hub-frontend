import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './auth'
import AiPanel from './AiPanel'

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
  const [ai, setAi] = useState(() => localStorage.getItem('npch_ai') !== '0')
  const [theme, setTheme] = useState(() => localStorage.getItem('npch_theme') || 'dark')
  const [adminMode, setAdminMode] = useState(() => localStorage.getItem('npch_admin_mode') === '1')
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('npch_theme', theme) }, [theme])
  useEffect(() => { document.body.classList.toggle('admin-mode', adminMode); localStorage.setItem('npch_admin_mode', adminMode ? '1' : '0') }, [adminMode])
  useEffect(() => { localStorage.setItem('npch_ai', ai ? '1' : '0') }, [ai])
  const loc = useLocation()
  useEffect(() => setOpen(false), [loc.pathname])
  return (
    <div className="shell">
      <header className="topbar"><button className="ghost" aria-label="Menu" onClick={() => setOpen(o => !o)}>☰</button><img className="logoimg" src="nobleprog-logo-square.png" alt="" /><b>NobleProg Ops Hub</b><input className="tsearch" placeholder="Search tasks, orders, pages…" readOnly /><span className="tuser">{user?.role === "admin" && <button className={adminMode ? "danger" : "ghost"} onClick={() => setAdminMode(a => !a)}>Admin mode {adminMode ? "on" : "off"}</button>}<button className="ghost" title="Notifications" onClick={() => (location.hash = "#/approvals")}>🔔</button><button className="ghost" title="Theme" onClick={() => setTheme(t => (t === "dark" ? "light" : "dark"))}>{theme === "dark" ? "☀" : "☾"}</button><button className="ghost" title="AI Assistant" onClick={() => setAi(a => !a)}>✦ AI</button><span>{user?.full_name || user?.email}</span><span className="avatar">{(user?.full_name || user?.email || "?").split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase()}</span></span></header>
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
      <main className={"content" + (ai ? " withai" : "")}><Outlet /></main>
      {ai && <AiPanel onClose={() => setAi(false)} />}
    </div>
  )
}

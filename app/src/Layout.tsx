import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from './auth'

const NAV = [
  { to: '/orders', label: 'Orderbook', roles: [] as string[] },
  { to: '/development', label: 'Development', roles: ['admin', 'management', 'system'] },
]

export default function Layout() {
  const { user, signOut, hasRole } = useAuth()
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">NPCH Ops Hub</div>
        <nav>
          {NAV.filter(n => n.roles.length === 0 || hasRole(...n.roles)).map(n => (
            <NavLink key={n.to} to={n.to} className={({ isActive }) => (isActive ? 'navlink active' : 'navlink')}>{n.label}</NavLink>
          ))}
        </nav>
        <div className="userbox">
          <div>{user?.full_name || user?.email}</div>
          <div className="muted small">{user?.role}</div>
          <button onClick={signOut}>Sign out</button>
        </div>
      </aside>
      <main className="content"><Outlet /></main>
    </div>
  )
}

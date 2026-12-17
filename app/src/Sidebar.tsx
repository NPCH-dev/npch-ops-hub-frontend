import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { NAV_BOTTOM, NAV_SECTIONS, NAV_TOP, type NavItem } from './nav'

const RELEASED = ['orders', 'delivery', 'trainers', 'approvals', 'swiss-admin', 'finance-admin']
const ALWAYS_SECTION = (label: string) => /^(development|entwicklung|personal)/i.test(label)

function Icon({ svg }: { svg: string }) {
  // icons were drawn on a 24 unit grid; the viewBox makes them scale instead of being cropped
  return <span className="flex shrink-0 items-center" dangerouslySetInnerHTML={{ __html: svg.replace('<svg', '<svg width="15" height="15" viewBox="0 0 24 24"') }} />
}

const itemCls = (active: boolean) =>
  'relative flex w-full select-none items-center gap-2 rounded px-2.5 py-1.5 text-left text-[13px] no-underline transition-colors hover:bg-[var(--sidebar-hover)] hover:text-[var(--sidebar-act)] ' +
  (active
    ? 'bg-[var(--sidebar-act-bg)] font-medium text-[var(--sidebar-act)] before:absolute before:left-0 before:top-1/2 before:h-[18px] before:w-[3px] before:-translate-y-1/2 before:rounded-r-[3px] before:bg-[#60a8e0] before:content-[""]'
    : 'text-[var(--sidebar-fg)]')

const EXTRA_VIEWS: [string, string][] = [['contracts', 'Contracts'], ['insurance', 'Insurance'], ['hr', 'HR & payroll'], ['opex', 'OPEX'], ['liquidity', 'Finance']]

// Additional legal entities added in the Admin Hub appear under it in the sidebar.
function useExtraCompanies() {
  const read = () => { try { return JSON.parse(localStorage.getItem('npch_extra_companies') || '[]') as { key: string; name: string }[] } catch { return [] } }
  const [list, setList] = useState(read)
  useEffect(() => { const f = () => setList(read()); window.addEventListener('fad-extras', f); return () => window.removeEventListener('fad-extras', f) }, [])
  return list
}

import { hasRoleName } from './lib/roles'
export default function Sidebar({ hub = { unread: 0, active: 0, overdue: 0 }, approvals = 0, unread = { orders: 0, bookings: 0 }, page, showAll, onlyPages, collapsed, mobileOpen, onNavigate, onClose, user }: {
  hub?: { unread: number; active: number; overdue: number }; approvals?: number; unread?: { orders: number; bookings: number }; page: string; showAll: boolean; onlyPages?: string[] | null; collapsed: boolean; mobileOpen: boolean; onNavigate: () => void; onClose: () => void
  user: { name: string; role: string; initials: string }
}) {
  const [shut, setShut] = useState<Record<string, boolean>>({})
  const { pathname } = useLocation()
  const extras = useExtraCompanies()
  const link = (i: NavItem, style?: string) => (
    <Link key={i.to} to={i.to} onClick={onNavigate} className={itemCls(i.page === page && !(i.page === 'finance-admin' && /^\/finance-admin\/x-/.test(pathname))) + (style ? ' ' + style : '')}>
      <Icon svg={i.icon} />{i.label}
      {i.page === 'orders' && unread.orders > 0 && <span className="ml-auto rounded-full bg-accent px-1.5 py-px text-[10px] font-bold text-accent-fg" title={unread.orders + (unread.orders === 1 ? (hasRoleName(user.role, 'admin', 'management') ? ' new order that you have not opened yet' : ' new order in your project team that you have not opened yet') : (hasRoleName(user.role, 'admin', 'management') ? ' new orders that you have not opened yet' : ' new orders in your project team that you have not opened yet'))} aria-label={unread.orders + ' unread orders'}>{unread.orders > 99 ? '99+' : unread.orders}</span>}
      {i.page === 'bookings' && unread.bookings > 0 && <span className="ml-auto rounded-full bg-accent px-1.5 py-px text-[10px] font-bold text-accent-fg" title={unread.bookings + (unread.bookings === 1 ? ' new booking that you have not opened yet' : ' new bookings that you have not opened yet')} aria-label={unread.bookings + ' unread bookings'}>{unread.bookings > 99 ? '99+' : unread.bookings}</span>}
      {i.page === 'finance-admin' && (hub.unread > 0 || hub.active > 0 || hub.overdue > 0) && (
        <span className="ml-auto flex items-center gap-1">
          {hub.unread > 0 && <span className="rounded-full bg-accent px-1.5 py-px text-[10px] font-bold text-accent-fg" title={hub.unread + (hub.unread === 1 ? ' new mail that nobody has opened yet' : ' new mails that nobody has opened yet')}>{hub.unread}</span>}
          {hub.active > 0 && <span className="rounded-full bg-amber-500 px-1.5 py-px text-[10px] font-bold text-black" title={hub.active + (hub.active === 1 ? ' task is in progress' : ' tasks are in progress') + ' (released to an employee, not done, due date not passed)'}>{hub.active}</span>}
          {hub.overdue > 0 && <span className="rounded-full bg-bad px-1.5 py-px text-[10px] font-bold text-white" title={hub.overdue + ' overdue (released tasks and unpaid payables past their due date)'}>{hub.overdue}</span>}
        </span>
      )}
      {i.page === 'approvals' && approvals > 0 && <span className="ml-auto rounded-full bg-bad px-1.5 py-px text-[10px] font-bold text-white" title={approvals + (approvals === 1 ? ' approval is waiting for your decision' : ' approvals are waiting for your decision')} aria-label={approvals + ' open approvals'}>{approvals > 99 ? '99+' : approvals}</span>}
    </Link>
  )
  const topVisible = (i: NavItem) => onlyPages ? onlyPages.includes(i.page) : showAll || ['cockpit', 'users', 'settings'].includes(i.page)
  const base = 'flex flex-col overflow-y-auto overflow-x-hidden border-r border-[var(--sidebar-div)] bg-[var(--sidebar-bg)] fixed bottom-0 left-0 top-[var(--header-h)] z-[90] transform-none w-[280px] transition-transform duration-200 md:static md:z-auto md:w-[var(--sidebar-w)] md:shrink-0 md:translate-x-0 md:transform-none md:shadow-none md:transition-[width] '
  const state = (mobileOpen ? 'translate-x-0 shadow-[4px_0_24px_rgba(0,0,0,.35)] ' : '-translate-x-[105%] ') + (collapsed ? 'md:!w-0 md:border-0 md:overflow-hidden' : '')
  return (
    <nav id="sidebar" aria-label="Main navigation" className={base + state}>
      <div className="flex items-center justify-end px-2 pb-1 pt-2">
        <button type="button" onClick={onClose} title="Close navigation" aria-label="Close navigation" className="flex size-7 shrink-0 items-center justify-center rounded-md border-0 bg-transparent p-0 leading-[0] text-[var(--sidebar-fg)] opacity-60 hover:bg-white/10 hover:opacity-100">
          <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
        </button>
      </div>
      <div className="px-2.5 pb-1">{NAV_TOP.filter(topVisible).map(i => link(i, 'mb-0.5'))}</div>
      <div className="mx-2.5 mb-1 h-px bg-[var(--sidebar-div)]" />
      {NAV_SECTIONS.map(sec => {
        const items = sec.items.filter(i => onlyPages ? onlyPages.includes(i.page) : (showAll || ALWAYS_SECTION(sec.label) || RELEASED.includes(i.page)))
        if (!items.length) return null
        const isShut = !!shut[sec.label]
        return (
          <div key={sec.label}>
            <div role="button" tabIndex={0} aria-expanded={!isShut} onClick={() => setShut(s => ({ ...s, [sec.label]: !s[sec.label] }))} onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && setShut(s => ({ ...s, [sec.label]: !s[sec.label] }))}
              className="flex cursor-pointer select-none items-center justify-between px-3 pb-1 pt-2.5 text-[10px] font-bold uppercase tracking-[.08em] text-[var(--sidebar-fg)] opacity-55 hover:opacity-85">
              {sec.label}
              <svg width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" className={'shrink-0 transition-transform ' + (isShut ? '-rotate-90' : '')}><polyline points="6 9 12 15 18 9" /></svg>
            </div>
            {!isShut && (
              <div className="px-2.5">
                {items.map(i => link(i))}
                {sec.label === 'Admin' && extras.map(e => (
                  <div key={e.key}>
                    <Link to={'/finance-admin/' + e.key} onClick={onNavigate} className={itemCls(pathname === '/finance-admin/' + e.key)}>{e.name}</Link>
                    {EXTRA_VIEWS.map(v => <Link key={v[0]} to={'/finance-admin/' + e.key + '/' + v[0]} onClick={onNavigate} className={itemCls(pathname === '/finance-admin/' + e.key + '/' + v[0]) + ' !pl-[34px]'}>{v[1]}</Link>)}
                  </div>
                ))}
              </div>
            )}
          </div>
        )
      })}
      <div className="mx-2.5 mb-1 mt-2 h-px bg-[var(--sidebar-div)]" />
      <div className="px-2.5 pb-2">{NAV_BOTTOM.filter(topVisible).map(i => link(i))}</div>
      <div className="mt-auto border-t border-[var(--sidebar-div)] p-2.5">
        <div className="flex items-center gap-[9px] rounded-[7px] px-2.5 py-2 text-[var(--sidebar-fg)]">
          <div className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-fg">{user.initials}</div>
          <div className="min-w-0"><div className="truncate text-[13px] font-semibold text-[var(--sidebar-act)]">{user.name}</div><div className="text-[11px] opacity-60">{user.role}</div></div>
        </div>
      </div>
    </nav>
  )
}

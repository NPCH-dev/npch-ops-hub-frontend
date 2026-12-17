import { useEffect, useRef, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from './auth'
import AiPanel from './AiPanel'
import Header from './Header'
import Sidebar from './Sidebar'
import { usePendingApprovals } from './lib/approvals'
import { hasRoleName } from './lib/roles'
import { useUnread } from './lib/unread'
import { useAdminHub } from './lib/adminHub'
import { getViewAs, pagesFor } from './lib/viewAs'

const isDesktop = () => window.innerWidth > 768
const lsBool = (k: string, d: boolean) => { const v = localStorage.getItem(k); return v === null ? d : v === '1' }

export default function Layout() {
  const { user, signOut } = useAuth()
  const nav = useNavigate()
  const loc = useLocation()
  const [ai, setAi] = useState(() => lsBool('npch_ai', true) && window.innerWidth >= 1024)
  const [adminOn, setAdminOn] = useState(() => lsBool('npch_admin_mode', false))
  const [collapsed, setCollapsed] = useState(() => lsBool('npch_sidebar_collapsed', false))
  const [mobileOpen, setMobileOpen] = useState(false)
  const isAdmin = hasRoleName(user?.role, 'admin') || (user?.roles ?? []).includes('admin')
  const pending = usePendingApprovals(user?.role)
  const unread = useUnread(user)
  const hub = useAdminHub(user)
  const name = user?.full_name || user?.email || ''
  const initials = (name || '?').split(/[ @.]/).filter(Boolean).map(w => w[0]).join('').slice(0, 2).toUpperCase()
  const page = loc.pathname.split('/')[1] || 'today'
  const onlyPages = isAdmin ? pagesFor(getViewAs()) : null

  useEffect(() => { document.documentElement.setAttribute('data-theme', localStorage.getItem('npch-theme') || 'dark') }, [])
  const toggleAi = () => setAi(v => { localStorage.setItem('npch_ai', v ? '0' : '1'); return !v })
  // The wiki has its own navigation: the Hub navigation folds away while it is open and returns afterwards.
  const beforeWiki = useRef<boolean | null>(null)
  useEffect(() => {
    if (page === 'wiki' && beforeWiki.current === null) { beforeWiki.current = collapsed; setCollapsed(true) }
    else if (page !== 'wiki' && beforeWiki.current !== null) { setCollapsed(beforeWiki.current); beforeWiki.current = null }
  }, [page]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (page !== 'wiki') localStorage.setItem('npch_sidebar_collapsed', collapsed ? '1' : '0') }, [collapsed, page])
  // legacy iframe pages and old CSS key off this body class
  useEffect(() => { document.body.classList.toggle('admin-mode', isAdmin && adminOn) }, [isAdmin, adminOn])
  // leaving a page forgets the remembered order view, so the next visit starts at the module's initial view (a reload keeps it)
  const firstRoute = useRef(true)
  useEffect(() => {
    if (firstRoute.current) { firstRoute.current = false; return }
    try { sessionStorage.removeItem('npch_orders_view') } catch { /* ignore */ }
  }, [loc.pathname])
  // tell the embedded legacy page directly, so it updates without a reload
  useEffect(() => {
    document.querySelectorAll('iframe').forEach(f => {
      try {
        const w = (f as HTMLIFrameElement).contentWindow as (Window & { ADMIN_MODE?: boolean; applyAdminMode?: () => void; __adminRerender?: () => void }) | null
        if (w && typeof w.applyAdminMode === 'function' && !!w.ADMIN_MODE !== (isAdmin && adminOn)) { w.ADMIN_MODE = isAdmin && adminOn; w.applyAdminMode(); w.__adminRerender?.() }
      } catch { /* cross-origin or not ready */ }
    })
  }, [isAdmin, adminOn])
  useEffect(() => { setMobileOpen(false) }, [loc.pathname])
  // Restore saved pane widths
  useEffect(() => {
    const sw = localStorage.getItem('npch_sidebar_w'), aw = localStorage.getItem('npch_ai_w')
    if (sw) document.documentElement.style.setProperty('--sidebar-w', sw + 'px')
    if (aw) document.documentElement.style.setProperty('--ai-w', aw + 'px')
  }, [])

  function startDrag(e: React.PointerEvent<HTMLDivElement>, which: 'sidebar' | 'ai') {
    e.preventDefault()
    const el = e.currentTarget; el.dataset.dragging = '1'
    document.body.style.userSelect = 'none'; document.body.style.cursor = 'col-resize'
    // iframes would swallow pointer events while dragging
    document.querySelectorAll('iframe').forEach(f => (f.style.pointerEvents = 'none'))
    let last = 0
    const move = (ev: PointerEvent) => {
      if (which === 'sidebar') { last = Math.min(420, Math.max(160, ev.clientX)); document.documentElement.style.setProperty('--sidebar-w', last + 'px') }
      else { last = Math.min(800, Math.max(240, window.innerWidth - ev.clientX)); document.documentElement.style.setProperty('--ai-w', last + 'px') }
    }
    const up = () => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up)
      delete el.dataset.dragging; document.body.style.userSelect = ''; document.body.style.cursor = ''
      document.querySelectorAll('iframe').forEach(f => (f.style.pointerEvents = ''))
      if (last) localStorage.setItem(which === 'sidebar' ? 'npch_sidebar_w' : 'npch_ai_w', String(last))
    }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up)
  }

  const handle = 'hidden w-[5px] shrink-0 cursor-col-resize self-stretch bg-transparent transition-colors hover:bg-indigo-500/35 data-[dragging]:bg-indigo-500/35 md:block'
  return (
    <div>
      <Header
        pending={pending.items} onPendingOpen={() => nav('/approvals')}
        greeting={'Hello, ' + (getViewAs().user ? getViewAs().user.split(/[\s@]/)[0] : getViewAs().role ? ({ admin: 'Sysadmin', pre_sales: 'Pre-Sales', hr: 'Human Resources', mitarbeiter: 'Employee' } as Record<string, string>)[getViewAs().role] || getViewAs().role.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') : (user?.full_name || '').split(' ')[0])} isAdmin={isAdmin} adminOn={adminOn} initials={initials} name={user?.full_name || ''} email={user?.email || ''}
        onMenu={() => (isDesktop() ? setCollapsed(v => !v) : setMobileOpen(v => !v))}
        onAdmin={() => setAdminOn(v => { localStorage.setItem('npch_admin_mode', v ? '0' : '1'); return !v })}
        onTheme={() => { const n = (document.documentElement.getAttribute('data-theme') || 'dark') === 'dark' ? 'light' : 'dark'; document.documentElement.setAttribute('data-theme', n); localStorage.setItem('npch-theme', n) }}
        onAi={toggleAi} onRefresh={() => location.reload()} onSettings={() => nav('/settings')} onSignOut={signOut}
      />
      <div className="fixed inset-x-0 bottom-0 top-[var(--header-h)] flex overflow-hidden">
        <div onClick={() => setMobileOpen(false)} aria-hidden="true" className={'fixed inset-0 z-[89] bg-black/45 transition-opacity duration-200 md:hidden ' + (mobileOpen ? 'opacity-100' : 'pointer-events-none opacity-0')} />
        <Sidebar hub={hub} approvals={pending.count} unread={unread} page={page} showAll={adminOn && isAdmin && !onlyPages} onlyPages={onlyPages} collapsed={collapsed} mobileOpen={mobileOpen} onNavigate={() => setMobileOpen(false)} onClose={() => (isDesktop() ? setCollapsed(true) : setMobileOpen(false))} user={{ name, role: user?.role || '', initials }} />
        {!collapsed && <div className={handle} onPointerDown={e => startDrag(e, 'sidebar')} />}
        <main id="main" className="min-w-0 flex-1 overflow-y-auto has-[iframe]:overflow-hidden">
          <div id="content" className="p-3 pb-8 md:px-4 lg:px-6 lg:pb-12 lg:pt-7 has-[iframe]:h-full has-[iframe]:max-w-none has-[iframe]:!p-0">
            {onlyPages && page && !onlyPages.includes(page) ? (
              <div className="mx-auto mt-16 max-w-md rounded-lg border border-line bg-surface p-6 text-center">
                <div className="text-base font-semibold">No access</div>
                <p className="mt-2 text-sm text-fg3">This page is locked for the selected user or role. Switch View as back to Me to see it.</p>
              </div>
            ) : <Outlet />}
          </div>
        </main>
        {ai && <div className={handle.replace('md:block', 'lg:block')} onPointerDown={e => startDrag(e, 'ai')} />}
        {ai && <AiPanel onClose={toggleAi} />}
      </div>
    </div>
  )
}

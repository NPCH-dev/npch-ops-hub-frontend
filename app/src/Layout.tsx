import { useEffect, useRef, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from './auth'
import AiPanel from './AiPanel'
import headerHtml from './legacy/header.html?raw'
import topnavHtml from './legacy/topnav.html?raw'
import sidebarHtml from './legacy/sidebar.html?raw'
import './legacy/legacy.css'
import './legacy-bridge.css'

const TAB_TARGET: Record<string, string> = { reporting: '/today', sales: '/inquiries', coordination: '/orders', finance: '/finance-admin', marketing: '/today', hr: '/trainers', dev: '/development', personal: '/tasks' }

export default function Layout() {
  const { user, signOut } = useAuth()
  const nav = useNavigate()
  const loc = useLocation()
  const sbRef = useRef<HTMLElement>(null)
  const [ai, setAi] = useState(() => localStorage.getItem('npch_ai') !== '0')
  const [dd, setDd] = useState(false)
  const [adminOn, setAdminOn] = useState(() => localStorage.getItem('npch_admin_mode') === '1')
  const initials = (user?.full_name || user?.email || '?').split(/[ @.]/).filter(Boolean).map(w => w[0]).join('').slice(0, 2).toUpperCase()

  useEffect(() => { document.documentElement.setAttribute('data-theme', localStorage.getItem('npch-theme') || 'dark') }, [])
  useEffect(() => { localStorage.setItem('npch_ai', ai ? '1' : '0') }, [ai])
  useEffect(() => {
    const page = loc.pathname.split('/')[1] || 'today'
    document.querySelectorAll('#sidebar .nav-item').forEach(a => a.classList.toggle('active', a.hasAttribute('data-fa') ? a.getAttribute('href') === '#' + loc.pathname : a.getAttribute('data-page') === page))
  }, [loc.pathname])
  // Additional legal entities added in the Admin Hub appear under it in the sidebar.
  useEffect(() => {
    const render = () => {
      const box = document.getElementById('fad-extra-nav'); if (!box) return
      let list: { key: string; name: string }[] = []
      try { list = JSON.parse(localStorage.getItem('npch_extra_companies') || '[]') } catch { /* ignore */ }
      const views: [string, string][] = [['contracts', 'Contracts'], ['insurance', 'Insurance'], ['hr', 'HR & payroll'], ['opex', 'OPEX'], ['liquidity', 'Finance']]
      const esc = (t: string) => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string))
      box.innerHTML = list.map(e => `<a class="nav-item" data-page="finance-admin" data-fa="${esc(e.key)}" href="#/finance-admin/${esc(e.key)}">${esc(e.name)}</a>` + views.map(v => `<a class="nav-item" data-page="finance-admin" data-fa="${esc(e.key)}/${v[0]}" href="#/finance-admin/${esc(e.key)}/${v[0]}" style="padding-left:34px">${esc(v[1])}</a>`).join('')).join('')
      document.querySelectorAll('#sidebar .nav-item[data-fa]').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + window.location.hash.slice(1)))
    }
    render(); window.addEventListener('fad-extras', render); return () => window.removeEventListener('fad-extras', render)
  }, [])
  useEffect(() => {
    const isAdmin = user?.role === 'admin'
    document.getElementById('admin-mode-btn')?.classList.toggle('admin-visible', isAdmin)
    document.body.classList.toggle('admin-mode', isAdmin && localStorage.getItem('npch_admin_mode') === '1')
    document.getElementById('admin-mode-btn')?.classList.toggle('admin-on', isAdmin && localStorage.getItem('npch_admin_mode') === '1')
    const av = document.getElementById('user-avatar'); if (av) av.textContent = initials
    const un = document.getElementById('user-name'); if (un) un.textContent = user?.full_name || user?.email || ''
    const ur = document.getElementById('user-role'); if (ur) ur.textContent = user?.role || ''
    const sa = document.getElementById('sidebar-user-avatar'); if (sa) sa.textContent = initials
    const g = document.getElementById('hdr-greeting'); if (g) g.textContent = 'Hello, ' + (user?.full_name || '').split(' ')[0]
  }, [user, initials])

  // Released modules: Orderbook + Development section. Admin mode on = everything visible.
  useEffect(() => {
    const show = adminOn && user?.role === 'admin'
    const sb = document.getElementById('sidebar'); if (!sb) return
    sb.querySelectorAll<HTMLElement>('.sb-nav-section').forEach(sec => {
      const label = (sec.querySelector('.sb-nav-label')?.textContent || '').trim().toLowerCase()
      const devSection = label.startsWith('development') || label.startsWith('entwicklung') || label.startsWith('personal')
      let any = false
      sec.querySelectorAll<HTMLElement>('.nav-item').forEach(a => {
        const ok = show || devSection || ['orders','delivery','trainers','approvals','swiss-admin','finance-admin'].includes(a.getAttribute('data-page') || '')
        a.style.display = ok ? '' : 'none'; if (ok) any = true
      })
      sec.style.display = any ? '' : 'none'
    })
    sb.querySelectorAll<HTMLElement>(':scope > div > .nav-item[data-page]').forEach(a => { a.style.display = show || ['cockpit','users','settings'].includes(a.getAttribute('data-page') || '') ? '' : 'none' })
  }, [adminOn, user])

  // Restore saved pane widths
  useEffect(() => {
    const sw = localStorage.getItem('npch_sidebar_w'), aw = localStorage.getItem('npch_ai_w')
    if (sw) document.documentElement.style.setProperty('--sidebar-w', sw + 'px')
    if (aw) document.documentElement.style.setProperty('--ai-w', aw + 'px')
  }, [])

  function startDrag(e: React.PointerEvent<HTMLDivElement>, which: 'sidebar' | 'ai') {
    e.preventDefault()
    const el = e.currentTarget; el.classList.add('dragging')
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
      el.classList.remove('dragging'); document.body.style.userSelect = ''; document.body.style.cursor = ''
      document.querySelectorAll('iframe').forEach(f => (f.style.pointerEvents = ''))
      if (last) localStorage.setItem(which === 'sidebar' ? 'npch_sidebar_w' : 'npch_ai_w', String(last))
    }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up)
  }

  function closeMobileNav() {
    if (window.innerWidth > 768) return
    sbRef.current?.classList.remove('sidebar-open-mobile'); document.getElementById('overlay')?.classList.remove('show')
  }

  function onClick(e: React.MouseEvent) {
    const t = e.target as HTMLElement
    const a = t.closest('a[href^="#/"]') as HTMLAnchorElement | null
    if (a) { e.preventDefault(); nav(a.getAttribute('href')!.slice(1)); closeMobileNav(); return }
    if (t.closest('#overlay')) { closeMobileNav(); return }
    const tab = t.closest('.tn-tab[data-tab]') as HTMLElement | null
    if (tab) { nav(TAB_TARGET[tab.dataset.tab!] || '/today'); return }
    const lbl = t.closest('.sb-nav-label') as HTMLElement | null
    if (lbl) { lbl.classList.toggle('collapsed'); const it = lbl.nextElementSibling as HTMLElement | null; if (it) { it.classList.toggle('collapsed'); if (!it.classList.contains('collapsed')) it.style.maxHeight = it.scrollHeight + 'px' } return }
    if (t.closest('#menu-toggle') || t.closest('.sb-collapse-btn')) { const sb = sbRef.current; if (sb) { if (window.innerWidth <= 768) { const o = sb.classList.toggle('sidebar-open-mobile'); document.getElementById('overlay')?.classList.toggle('show', o) } else sb.classList.toggle('sidebar-hidden') } return }
    if (t.closest('#theme-toggle-btn')) { const n = (document.documentElement.getAttribute('data-theme') || 'dark') === 'dark' ? 'light' : 'dark'; document.documentElement.setAttribute('data-theme', n); localStorage.setItem('npch-theme', n); return }
    if (t.closest('#admin-mode-btn')) { const on = localStorage.getItem('npch_admin_mode') !== '1'; localStorage.setItem('npch_admin_mode', on ? '1' : '0'); document.body.classList.toggle('admin-mode', on); document.getElementById('admin-mode-btn')?.classList.toggle('admin-on', on); setAdminOn(on); return }
    if (t.closest('#ai-toggle-hdr-btn')) { setAi(v => !v); return }
    if (t.closest('.hdr-icon-btn[title="Refresh"]')) { location.reload(); return }
    if (t.closest('#user-avatar')) { setDd(v => !v); return }
    if (t.closest('.av-dd-item.danger')) { setDd(false); signOut(); return }
    if (t.closest('.av-dd-item')) { setDd(false); nav('/settings'); return }
    if (t.closest('.hdr-brand')) { e.preventDefault(); location.reload() }
  }

  return (
    <div onClick={onClick}>
      <header id="topbar" dangerouslySetInnerHTML={{ __html: headerHtml }} />
      <nav id="topnav" dangerouslySetInnerHTML={{ __html: topnavHtml }} />
      <div className="app-body">
        <div id="overlay" />
        <nav id="sidebar" ref={sbRef} dangerouslySetInnerHTML={{ __html: sidebarHtml }} />
        <div id="sidebar-resize-handle" onPointerDown={e => startDrag(e, 'sidebar')} />
        <div id="main"><div id="content"><Outlet /></div></div>
        {ai && <div id="ai-resize-handle" onPointerDown={e => startDrag(e, 'ai')} />}
        {ai && <AiPanel onClose={() => setAi(false)} />}
      </div>
      {dd && <div className="avatar-dropdown open" style={{ display: 'block' }}>
        <div className="av-dd-header"><div className="av-dd-avatar">{initials}</div><div><div className="av-dd-name">{user?.full_name}</div><div className="av-dd-email">{user?.email}</div></div></div>
        <div className="av-dd-item">Profile &amp; Settings</div><div className="av-dd-sep" /><div className="av-dd-item danger">Sign out</div>
      </div>}
    </div>
  )
}

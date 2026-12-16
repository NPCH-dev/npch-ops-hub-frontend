import { useEffect, useRef, useState } from 'react'
import ViewAsSelect from './ViewAsSelect'
import type { PendingItem } from './lib/approvals'

const iconBtn = 'relative shrink-0 rounded-lg border-0 bg-transparent p-2 leading-[0] text-fg3 transition-colors hover:bg-page hover:text-fg md:p-[7px]'

const ddItem = 'flex w-full cursor-pointer items-center gap-2.5 rounded-none border-0 bg-transparent px-4 py-2.5 text-left text-[13px] transition-colors hover:bg-surface3 hover:text-fg '

export default function Header({ pending = [], onPendingOpen = () => {}, greeting, isAdmin, adminOn, onAdmin, onMenu, onTheme, onAi, onRefresh, initials, name, email, onSettings, onSignOut }: {
  pending?: PendingItem[]; onPendingOpen?: () => void; greeting: string; isAdmin: boolean; adminOn: boolean
  onAdmin: () => void; onMenu: () => void; onTheme: () => void; onAi: () => void; onRefresh: () => void
  initials: string; name: string; email: string; onSettings: () => void; onSignOut: () => void
}) {
  const [dd, setDd] = useState(false)
  const [bell, setBell] = useState(false)
  const bellBox = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!bell) return
    const close = (e: PointerEvent) => { if (!bellBox.current?.contains(e.target as Node)) setBell(false) }
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setBell(false)
    document.addEventListener('pointerdown', close); document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', esc) }
  }, [bell])
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!dd) return
    const close = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setDd(false) }
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setDd(false)
    document.addEventListener('pointerdown', close); document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', esc) }
  }, [dd])
  return (
    <header id="topbar" className="fixed inset-x-0 top-0 z-[100] flex h-[var(--header-h)] items-center gap-1.5 border-b border-line bg-[var(--header-bg)] px-2.5 md:gap-3 md:px-4">
      <button type="button" onClick={onMenu} title="Toggle sidebar" aria-label="Toggle sidebar" className="flex shrink-0 items-center justify-center rounded-md border-0 bg-transparent p-1.5 leading-[0] text-fg hover:bg-line">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></svg>
      </button>
      <a href="." onClick={e => { e.preventDefault(); onRefresh() }} title="NobleProg Ops Hub — Reload" className="flex shrink-0 items-center gap-2 no-underline">
        <img src="nobleprog-logo-square.png" alt="NobleProg" className="size-9 shrink-0 rounded-[10px] object-contain md:size-16" />
        <span className="hidden text-[15px] font-bold text-fg md:inline">NobleProg Ops Hub</span>
      </a>
      <div title="Search (⌘K)" className="hidden min-w-0 max-w-[340px] flex-1 cursor-pointer items-center gap-2 overflow-hidden whitespace-nowrap rounded-full border border-line bg-page px-3.5 py-1.5 text-[13px] text-fg3 lg:flex">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="6" cy="6" r="4" /><path d="m9 9 3 3" /></svg>
        Search tasks, orders, pages…
        <span className="ml-auto shrink-0 rounded bg-line px-1.5 py-px text-[11px]">⌘K</span>
      </div>
      <span className="hidden shrink-0 whitespace-nowrap text-[13px] text-fg2 lg:inline">{greeting}</span>
      {isAdmin && <ViewAsSelect />}
      <div className="ml-auto flex shrink-0 items-center gap-0.5 md:gap-1.5">
        <button type="button" title="Refresh" aria-label="Refresh" onClick={onRefresh} className={iconBtn}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M23 4v6h-6" /><path d="M1 20v-6h6" /><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10" /><path d="M1 14l4.64 4.36A9 9 0 0 0 20.49 15" /></svg>
        </button>
        <div ref={bellBox} className="relative">
          <button type="button" title={pending.length ? 'Notifications: ' + pending.length + (pending.length === 1 ? ' approval is' : ' approvals are') + ' waiting for your decision' : 'Notifications: nothing is waiting for you'} aria-label={'Notifications' + (pending.length ? ' (' + pending.length + ' open)' : '')} aria-expanded={bell} onClick={() => setBell(v => !v)} className={iconBtn}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></svg>
            {pending.length > 0 && <span title={pending.length + ' open approvals'} className="absolute -right-0.5 -top-0.5 flex min-w-[16px] items-center justify-center rounded-full border-2 border-[var(--header-bg)] bg-bad px-[3px] text-[9px] font-bold leading-[12px] text-white">{pending.length > 9 ? '9+' : pending.length}</span>}
          </button>
          {bell && (
            <div role="menu" className="absolute right-0 top-[calc(100%+8px)] z-[9999] w-[340px] max-w-[92vw] overflow-hidden rounded-[10px] border border-line bg-surface2 shadow-[0_8px_24px_rgba(0,0,0,.35)]">
              <div className="border-b border-line px-4 py-2.5 text-[12px] font-semibold uppercase tracking-wide text-fg3">Waiting for you</div>
              {pending.length === 0 && <div className="px-4 py-5 text-[13px] text-fg3">Nothing is waiting for you.</div>}
              {pending.slice(0, 8).map(p => (
                <button key={p.id} type="button" role="menuitem" className={ddItem + 'flex-col !items-start !gap-0.5 border-b border-line text-fg'} onClick={() => { setBell(false); onPendingOpen() }}>
                  <span className="flex w-full items-center gap-2"><span className="rounded-full bg-amber-500/20 px-2 py-px text-[10px] font-bold uppercase text-amber-500">approval</span><span className="truncate font-semibold">{p.title}</span></span>
                  {p.sub && <span className="w-full truncate text-[11px] text-fg3">{p.sub}</span>}
                </button>
              ))}
              {pending.length > 0 && <button type="button" role="menuitem" className={ddItem + 'justify-center font-semibold text-accent'} onClick={() => { setBell(false); onPendingOpen() }}>Open approvals ({pending.length})</button>}
            </div>
          )}
        </div>
        <button type="button" title="Toggle light/dark mode" aria-label="Toggle theme" onClick={onTheme} className={iconBtn + ' text-base leading-none'}>🌙</button>
        {isAdmin && (
          <button type="button" title="Admin Mode — reveal edit & permission controls" onClick={onAdmin}
            className={'flex items-center gap-1.5 rounded-md border-[1.5px] px-2.5 py-1 text-[13px] font-semibold tracking-[.3px] transition-colors ' + (adminOn ? 'border-red-500/45 bg-red-500/10 text-red-500 hover:bg-red-500/20' : 'border-transparent bg-transparent text-fg3 hover:bg-page')}>
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
            <span className="hidden md:inline">Admin</span>
          </button>
        )}
        <button type="button" title="AI assistant" aria-label="AI assistant" onClick={onAi} className={iconBtn}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /><circle cx="9" cy="10" r="1" fill="currentColor" stroke="none" /><circle cx="12" cy="10" r="1" fill="currentColor" stroke="none" /><circle cx="15" cy="10" r="1" fill="currentColor" stroke="none" /></svg>
        </button>
        <div ref={box} className="relative">
          <button type="button" title="Profile" aria-label="Profile menu" aria-expanded={dd} onClick={() => setDd(v => !v)}
            className="flex size-[30px] shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-accent p-0 text-[11px] font-semibold text-accent-fg">{initials}</button>
          {dd && (
            <div role="menu" className="absolute right-0 top-[calc(100%+8px)] z-[9999] min-w-[220px] overflow-hidden rounded-[10px] border border-line bg-surface2 shadow-[0_8px_24px_rgba(0,0,0,.35)]">
              <div className="flex items-center gap-3 border-b border-line px-4 pb-3 pt-3.5">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-[13px] font-bold text-accent-fg">{initials}</div>
                <div className="min-w-0"><div className="truncate text-[13px] font-semibold leading-[1.3] text-fg">{name}</div><div className="mt-px truncate text-[11px] text-fg3">{email}</div></div>
              </div>
              <button type="button" role="menuitem" className={ddItem + 'text-fg2'} onClick={() => { setDd(false); onSettings() }}>Profile &amp; Settings</button>
              <div className="my-0.5 h-px bg-line" />
              <button type="button" role="menuitem" className={ddItem + 'text-bad hover:!bg-bad-soft'} onClick={() => { setDd(false); onSignOut() }}>Sign out</button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

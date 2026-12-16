import { useEffect, useMemo, useRef, useState } from 'react'
import type React from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api, apiBlob, ApiError } from '../lib/api'
import { rows } from '../lib/format'

const X = {
  btn: 'font-[inherit] text-[13px] px-3 py-1.5 min-h-9 rounded-md border border-line bg-transparent text-fg cursor-pointer hover:bg-surface2 disabled:opacity-50 disabled:cursor-not-allowed',
  btnOn: 'font-[inherit] text-[13px] px-3 py-1.5 min-h-9 rounded-md border border-transparent bg-accent text-accent-fg cursor-pointer hover:bg-accent2 disabled:opacity-50 disabled:cursor-not-allowed',
  btnSm: 'font-[inherit] text-xs px-2.5 py-0.5 rounded-md border border-line bg-transparent text-fg2 cursor-pointer',
  inp: 'font-[inherit] text-[13px] px-2.5 py-1.5 min-h-9 min-w-0 rounded-md border border-line bg-page text-fg outline-none focus:border-accent',
  sel: 'font-[inherit] text-[13px] px-2 py-1.5 min-h-9 rounded-md border border-line bg-page text-fg',
  table: 'w-full border-collapse text-left text-[13px]',
  th: 'px-2.5 py-2 text-left text-xs font-medium uppercase tracking-wide text-fg3 border-b border-line whitespace-nowrap',
  td: 'px-2.5 py-2 text-left border-b border-line align-top',
  num: 'text-right tabular-nums',
  ms: 'text-xs text-fg3',
  muted: 'text-fg3',
  row: 'flex flex-row flex-wrap items-center gap-2',
  card: 'bg-surface border border-line rounded-lg p-3.5 min-w-0 shadow-card',
  toolbar: 'flex flex-wrap items-center gap-x-4 gap-y-2 mb-4',
  h3: 'm-0 text-base font-semibold',
  h4: 'text-[13px] font-semibold mt-3 mb-2',
  chip: 'inline-block border rounded-[10px] px-2 py-px text-[11px] whitespace-nowrap ',
  tone: { '': 'text-fg2 border-line', info: 'text-accent border-accent', warn: 'text-warn border-warn', good: 'text-ok border-ok', bad: 'text-bad border-bad' } as Record<string, string>,
  kv: { '': '', bad: 'text-bad', warn: 'text-warn' } as Record<string, string>,
  note: 'bg-warn-soft text-fg border border-warn rounded-md px-3 py-2 mb-2.5 text-[13px]',
  tabs: 'flex flex-wrap max-md:flex-nowrap max-md:overflow-x-auto gap-1 border-b border-line mb-3.5',
  tab: (on: boolean) => 'font-[inherit] px-3.5 py-2 min-h-9 rounded-t-md bg-transparent border-0 cursor-pointer whitespace-nowrap shrink-0 ' + (on ? 'text-fg border-b-2 border-accent' : 'text-fg3'),
  inbox: 'grid gap-3.5 items-start grid-cols-1 min-[1100px]:grid-cols-[minmax(240px,300px)_minmax(0,1fr)_minmax(240px,320px)]',
  col: 'flex flex-col gap-2 min-w-0',
  filters: 'flex flex-wrap gap-1',
  filt: (on: boolean) => 'font-[inherit] text-xs px-2.5 py-1 rounded-md border bg-transparent cursor-pointer ' + (on ? 'text-fg border-accent' : 'text-fg3 border-line'),
  mail: (sel: boolean) => 'flex flex-col gap-0.5 items-stretch text-left bg-surface text-fg border rounded-md px-2.5 py-2 cursor-pointer font-[inherit] ' + (sel ? 'border-accent' : 'border-line'),
  l1: 'flex justify-between gap-2 text-xs',
  subj: 'text-[13px] overflow-hidden text-ellipsis [display:-webkit-box] [-webkit-line-clamp:2] [-webkit-box-orient:vertical]',
  meta: 'flex flex-wrap items-center gap-3 text-xs text-fg3',
  warn: 'border border-bad rounded-md px-3 py-2 text-[13px]',
  sum: 'border border-line rounded-lg [&>:first-child]:rounded-t-lg [&_dl]:grid [&_dl]:grid-cols-1 sm:[&_dl]:grid-cols-[120px_1fr] [&_dl]:m-0 [&_dl]:gap-x-3 [&_dl]:gap-y-1.5 [&_dl]:px-3 [&_dl]:py-2.5 [&_dt]:text-fg3 [&_dd]:m-0 max-sm:[&_dd]:mb-1.5',
  hd: 'flex justify-between px-3 py-1.5 bg-surface text-[11px] uppercase tracking-wide text-fg3',
  att: 'flex items-center gap-2.5 border border-line rounded-lg px-2.5 py-2',
  ico: 'bg-surface border border-line rounded text-[10px] p-1.5',
  linked: 'flex flex-wrap items-center justify-between gap-2 border border-line rounded-lg px-2.5 py-2',
  review: (done: boolean) => 'flex flex-col gap-2 rounded-lg border px-3 py-2.5 my-3 ' + (done ? 'border-line' : 'border-warn'),
  act: (done: boolean) => 'flex items-start gap-2 py-1.5 border-b border-line ' + (done ? 'opacity-50 line-through' : ''),
  kpis: 'grid gap-2.5 grid-cols-2 sm:grid-cols-[repeat(auto-fit,minmax(170px,1fr))]',
  kv2: 'text-xl sm:text-[22px] font-semibold ',
  srow: 'flex flex-wrap items-end gap-3.5 mb-3 [&_label]:flex [&_label]:flex-col [&_label]:gap-1 [&_label]:text-xs [&_label]:text-fg2',
  exp: 'grid gap-3 grid-cols-[repeat(auto-fit,minmax(min(100%,180px),1fr))]',
  drop: 'border border-dashed border-line2 rounded-[10px] p-4 sm:p-7 text-center',
  line: 'grid gap-3 items-center p-2.5 border border-line border-t-0 first:border-t grid-cols-1 min-[1100px]:grid-cols-[90px_minmax(0,1fr)_110px_200px]',
  agent: 'grid gap-3.5 grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))]',
  run: 'grid gap-2 py-1.5 border-b border-line text-[13px] grid-cols-1 sm:grid-cols-[110px_70px_1fr]',
  hp: 'relative inline-block',
  link: 'text-accent underline decoration-dotted cursor-help',
  pop: 'absolute z-50 left-0 top-full mt-1.5 w-[min(560px,86vw)] max-h-[min(60vh,520px)] flex flex-col bg-surface border border-line rounded-lg shadow-[0_10px_30px_rgba(0,0,0,.35)] p-2.5 overflow-hidden',
  popHd: 'font-semibold mb-1.5 break-words',
  popBody: 'min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1 whitespace-pre-wrap break-words leading-snug',
  pdf: 'w-full h-[56vh] border-0 bg-white rounded',
}

type Mail = { id: string; message_id?: string; review_state?: string; assigned_to?: string; from: string; via: string; subject: string; received: string; cat: string; unread: boolean; att: { n: string; p: number }[]; wants: string; amount: number | null; amountNote: string; deadline: string | null; conf: string; payable: string | null; body: string }
type Act = { id: string; mail: string; t: string; due: string; owner: string; done: boolean }
type Pay = { id: string; cred: string; ref: string; inv: string; due: string; net: number; vatR: number; status: string; owner: string; iban: string; qr: string; terms: string; mail: string | null; paidOn?: string }
type Fc = { label: string; date: string; amt: number }
type Stm = { id: string; date: string; text: string; amt: number; match: string | null; confirmed: boolean; how: string }
type Run = { t: string; n: string; m: string }

const TODAY = new Date(new Date().toDateString())
const DAY = 864e5
let CUR = 'CHF'
const chf = (n: number) => new Intl.NumberFormat('de-CH', { style: 'currency', currency: CUR }).format(n)
const d0 = (s: string) => new Date(s.slice(0, 10) + 'T00:00:00')
const fmtD = (s: string) => d0(s).toLocaleDateString('de-CH', { day: '2-digit', month: '2-digit', year: 'numeric' })
const fmtS = (s: string) => d0(s).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
const daysTo = (s: string) => Math.round((d0(s).getTime() - TODAY.getTime()) / DAY)
const gross = (p: Pay) => Math.round(p.net * (1 + p.vatR / 100) * 100) / 100
const vat = (p: Pay) => Math.round(p.net * p.vatR) / 100
const CATS: Record<string, [string, string]> = { invoice: ['Invoice', 'info'], registration: ['Registration', 'warn'], authority: ['Authority', 'good'], info: ['Info', ''], suspicious: ['Likely scam', 'bad'] }
const STAT: Record<string, [string, string]> = { review: ['Needs review', 'warn'], approved: ['Approved', 'info'], scheduled: ['Payment scheduled', 'info'], paid: ['Paid', 'good'] }
const NEXT: Record<string, [string, string]> = { review: ['Approve', 'approved'], approved: ['Schedule payment', 'scheduled'], scheduled: ['Mark paid', 'paid'] }
const overdue = (p: Pay) => p.status !== 'paid' && daysTo(p.due) < 0

const Chip = ({ k = '', children }: { k?: string; children: React.ReactNode }) => <span className={X.chip + (X.tone[k] ?? X.tone[''])}>{children}</span>
function DueChip({ due }: { due: string }) {
  const n = daysTo(due)
  return n < 0 ? <Chip k="bad">{-n} d overdue</Chip> : <Chip k={n <= 14 ? 'warn' : ''}>in {n} d</Chip>
}

/* ---- sample data, shown while the /ch endpoints do not exist yet ---- */
const iso = (off: number) => new Date(TODAY.getTime() + off * DAY).toISOString().slice(0, 10)
const SAMPLE = {
  mails: [
    { id: 'm1', from: 'First Office AG', via: 'Direct email', subject: 'Invoice 2026-0412: registered office and mail service, Q1 2027', received: iso(0) + ' 08:12', cat: 'invoice', unread: true, att: [{ n: 'Invoice_2026-0412.pdf', p: 2 }], wants: 'Pay the quarterly fee for your registered-office address and mail forwarding.', amount: 486.45, amountNote: 'incl. 8.1% VAT', deadline: iso(14), conf: 'High', payable: 'p1', body: 'Please find attached our invoice for the registered-office service for Q1 2027. Payment is due within 14 days.' },
    { id: 'm2', from: 'Commercial Registry Office', via: 'First Office scan', subject: 'Fee notice for the registration of your company', received: iso(-1) + ' 17:40', cat: 'invoice', unread: true, att: [{ n: 'Scan_registry_fee.pdf', p: 1 }], wants: 'Pay the cantonal fee for the entry in the commercial register.', amount: 600, amountNote: 'no VAT, official fee', deadline: iso(25), conf: 'High', payable: 'p2', body: 'Letter scanned by First Office. Sender identified from the PDF letterhead.' },
    { id: 'm3', from: 'AHV compensation fund', via: 'First Office scan', subject: 'Affiliation as employer: please register your company', received: iso(-2) + ' 10:05', cat: 'registration', unread: true, att: [{ n: 'Scan_AHV_affiliation.pdf', p: 3 }], wants: 'Register the GmbH as an employer and return the affiliation form.', amount: null, amountNote: '', deadline: iso(17), conf: 'Medium', payable: null, body: 'Form attached (page 2).' },
    { id: 'm4', from: 'Federal Tax Administration', via: 'First Office scan', subject: 'VAT registration confirmed', received: iso(-5) + ' 15:22', cat: 'authority', unread: false, att: [{ n: 'Scan_FTA_VAT.pdf', p: 2 }], wants: 'Nothing to pay. The first VAT return has to be filed online.', amount: null, amountNote: '', deadline: iso(76), conf: 'High', payable: null, body: 'VAT liability starts on 01.12.2026. Settlement is quarterly.' },
    { id: 'm6', from: 'Swiss Business Register Online', via: 'First Office scan', subject: 'Entry in business directory: CHF 890 per year', received: iso(-7) + ' 09:48', cat: 'suspicious', unread: false, att: [{ n: 'Scan_directory_offer.pdf', p: 1 }], wants: 'Asks you to sign and pay for a private directory entry that looks like an official fee notice.', amount: 890, amountNote: 'not an official fee', deadline: null, conf: 'High', payable: null, body: 'Not sent by an authority. The signature creates a three-year subscription.' },
  ] as Mail[],
  actions: [
    { id: 'a1', mail: 'm1', t: 'Approve invoice 2026-0412 and schedule payment', due: iso(14), owner: 'Finance', done: false },
    { id: 'a3', mail: 'm2', t: 'Pay the registry fee', due: iso(25), owner: 'Finance', done: false },
    { id: 'a4', mail: 'm3', t: 'Register the GmbH with the AHV compensation fund', due: iso(17), owner: 'Christian', done: false },
    { id: 'a7', mail: 'm4', t: 'File the first VAT return (Q4 2026)', due: iso(76), owner: 'Finance', done: false },
    { id: 'a9', mail: 'm6', t: 'Do not pay. Mark as suspicious and archive', due: iso(2), owner: 'Finance', done: false },
  ] as Act[],
  payables: [
    { id: 'p1', cred: 'First Office AG', ref: '2026-0412', inv: iso(-13), due: iso(14), net: 450, vatR: 8.1, status: 'review', owner: 'Finance', iban: 'CH93 0076 2011 6238 5295 7', qr: 'RF18 5390 0754 7034', terms: '14 days', mail: 'm1' },
    { id: 'p2', cred: 'Commercial Registry Office', ref: 'REG-88213', inv: iso(-5), due: iso(25), net: 600, vatR: 0, status: 'review', owner: 'Finance', iban: 'CH56 0483 5012 3456 7800 9', qr: 'RF45 1234 5678 9012', terms: '30 days', mail: 'm2' },
    { id: 'p3', cred: 'Notary (incorporation)', ref: 'N-2026-311', inv: iso(-24), due: iso(-4), net: 1850, vatR: 8.1, status: 'scheduled', owner: 'Christian', iban: 'CH44 3199 9123 0008 8901 2', qr: 'RF77 8821 0033 4410', terms: '20 days', mail: null },
    { id: 'p4', cred: 'Fiduciary (bookkeeping setup)', ref: 'F-1177', inv: iso(-2), due: iso(28), net: 900, vatR: 8.1, status: 'approved', owner: 'Finance', iban: 'CH93 0076 2011 6238 5295 7', qr: 'RF29 4410 8830 1127', terms: '30 days', mail: null },
    { id: 'p5', cred: 'Business bank', ref: 'Fees 12/2026', inv: iso(-9), due: iso(-9), net: 25, vatR: 0, status: 'paid', owner: 'Finance', iban: '', qr: '', terms: 'direct debit', mail: null, paidOn: iso(-9) },
  ] as Pay[],
  forecast: [
    { label: 'Domain and hosting renewals (estimate)', date: iso(22), amt: -120 },
    { label: 'AHV and UVG advance payments (estimate)', date: iso(32), amt: -680 },
    { label: 'First customer payments (estimate)', date: iso(42), amt: 4500 },
  ] as Fc[],
  stmt: [
    { id: 's1', date: iso(-9), text: 'Account fees 12/2026', amt: -25, match: 'p5', confirmed: true, how: 'Matched automatically' },
    { id: 's2', date: iso(-3), text: 'Transfer to Notary, reference N-2026-311', amt: -1999.85, match: 'p3', confirmed: false, how: 'Amount and reference match' },
    { id: 's3', date: iso(-2), text: 'Card payment, online services', amt: -39, match: null, confirmed: false, how: 'No invoice found' },
  ] as Stm[],
  runs: [
    { t: 'today 08:15', n: 'Scan', m: '1 new mail read, 1 invoice created' },
    { t: 'today 07:30', n: 'Scan', m: 'No new mail' },
    { t: 'yesterday 02:00', n: 'Night', m: 'No new mail' },
  ] as Run[],
}

async function load<T>(path: string, fallback: T): Promise<{ data: T; sample: boolean }> {
  try { return { data: rows<T extends (infer U)[] ? U : never>(await api(path)) as unknown as T, sample: false } }
  catch (e) { if (e instanceof ApiError && e.status !== 401 && e.status !== 403) return { data: fallback, sample: true }; if (!(e instanceof ApiError)) return { data: fallback, sample: true }; throw e }
}


type FullMail = { body_text: string | null; attachments: { id: string; filename: string }[] }
function HoverPop({ label, className, children, onOpen }: { label: React.ReactNode; className?: string; children: React.ReactNode; onOpen?: () => void }) {
  const [open, setOpen] = useState(false)
  const t = useRef<number | undefined>(undefined)
  const show = () => { window.clearTimeout(t.current); t.current = window.setTimeout(() => { setOpen(true); onOpen?.() }, 200) }
  const hide = () => { window.clearTimeout(t.current); t.current = window.setTimeout(() => setOpen(false), 250) }
  return <span className={X.hp + ' ' + (className || '')} onMouseEnter={show} onMouseLeave={hide} onFocus={show} onBlur={hide} tabIndex={0}>
    {label}{open && <span className={X.pop} role="dialog" onMouseEnter={show} onMouseLeave={hide}>{children}</span>}
  </span>
}
function MailBodyPop({ mail, sample }: { mail: Mail; sample: boolean }) {
  const key = mail.message_id || mail.id
  const [full, setFull] = useState<FullMail | null>(null); const [msg, setMsg] = useState('')
  const load = () => { if (sample || full || msg) return; setMsg('Loading…'); api<FullMail>('/ch/mails/' + encodeURIComponent(key) + '/full').then(r => { setFull(r); setMsg('') }).catch(e => setMsg((e as Error).message)) }
  const text = full?.body_text || (sample || (!full && !msg) ? mail.body : '')
  return <HoverPop className="" onOpen={load} label={<span className={X.link}>Mail content</span>}>
    <div className={X.popHd}>{mail.subject}</div>
    <div className={X.popBody}>{text || msg || 'No mail text stored yet. The mail agent has to upload it first.'}</div>
    {text && <a className={X.link} href={'data:text/plain;charset=utf-8,' + encodeURIComponent(mail.subject + '\n\n' + text)} download={(mail.subject || 'mail').replace(/[^\w.-]+/g, '_').slice(0, 60) + '.txt'}>Download mail text</a>}
    {full && !full.body_text && <div className={X.ms}>No mail text stored yet. The mail agent has to upload it first.</div>}
  </HoverPop>
}
function PdfPop({ mail, name, sample }: { mail: Mail; name: string; sample: boolean }) {
  const key = mail.message_id || mail.id
  const [url, setUrl] = useState(''); const [msg, setMsg] = useState('')
  const started = useRef(false)
  useEffect(() => () => { if (url) URL.revokeObjectURL(url) }, [url])
  const load = () => {
    if (sample || started.current) return
    started.current = true; setMsg('Loading…')
    api<FullMail>('/ch/mails/' + encodeURIComponent(key) + '/full')
      .then(f => { const a = f.attachments.find(x => x.filename === name) || f.attachments[0]; if (!a) throw new Error('PDF is not stored yet. The mail agent has to upload it first.'); return apiBlob('/ch/mails/' + encodeURIComponent(key) + '/attachments/' + a.id) })
      .then(b => { setUrl(URL.createObjectURL(b)); setMsg('') }).catch(e => { started.current = false; setMsg((e as Error).message) })
  }
  return <HoverPop className="" onOpen={load} label={<span className={X.link}>{name}</span>}>
    {url ? <><iframe className={X.pdf} src={url} title={name} /><a className={X.link} href={url} download={name}>Download PDF</a></> : <div className={X.popBody}>{sample ? 'Sample mode: the PDF preview appears here once the attachment is stored in the backend.' : (msg || 'Loading…')}</div>}
  </HoverPop>
}

export const CH_SAMPLE = SAMPLE
const EMPTY = { mails: [] as Mail[], actions: [] as Act[], payables: [] as Pay[], forecast: [] as Fc[], stmt: [] as Stm[], runs: [] as Run[] }
const VIEWS = [['inbox', 'Inbox'], ['payables', 'Payables'], ['liquidity', 'Liquidity'], ['payments', 'Payments'], ['agent', 'Agent']] as const
type View = typeof VIEWS[number][0]

type Props = { entity?: string; currency?: string; view?: View; hideTabs?: boolean; viewAs?: string }
export default function SwissAdminHub({ entity = 'switzerland', currency = 'CHF', view: viewProp, hideTabs, viewAs = '' }: Props = {}) {
  CUR = currency
  const S = entity === 'switzerland' ? SAMPLE : EMPTY
  const live0 = entity === 'switzerland'
  const qc = useQueryClient()
  const [viewI, setView] = useState<View>('inbox')
  const view = viewProp ?? viewI
  const mailsQ = useQuery({ queryKey: ['ch-mails', entity, viewAs], queryFn: () => live0 ? load('/ch/mails' + (viewAs ? '?as_user=' + encodeURIComponent(viewAs) : ''), S.mails) : Promise.resolve({ data: S.mails, sample: true }) })
  const actsQ = useQuery({ queryKey: ['ch-actions', entity], queryFn: () => live0 ? load('/ch/actions', S.actions) : Promise.resolve({ data: S.actions, sample: true }) })
  const payQ = useQuery({ queryKey: ['ch-payables', entity], queryFn: () => live0 ? load('/ch/payables', S.payables) : Promise.resolve({ data: S.payables, sample: true }) })
  const sample = !!(mailsQ.data?.sample || payQ.data?.sample)
  const [mails, setMails] = useState<Mail[]>([]); const [acts, setActs] = useState<Act[]>([]); const [pays, setPays] = useState<Pay[]>([])
  const [stmt, setStmt] = useState<Stm[]>(S.stmt); const [stmLoaded, setStmLoaded] = useState(false)
  const [runs, setRuns] = useState<Run[]>(S.runs)
  const [sel, setSel] = useState<string>(''); const [filter, setFilter] = useState('all'); const [payFilter, setPayFilter] = useState('open')
  const [openRow, setOpenRow] = useState<string | null>(null)
  const [scanMsg, setScanMsg] = useState(''); const [scanning, setScanning] = useState(false)
  const [bal, setBal] = useState(12000); const [buf, setBuf] = useState(3000); const [useFc, setUseFc] = useState(true)
  const [err, setErr] = useState('')
  const reviewQ = useQuery({ queryKey: ['ch-review', entity], queryFn: async () => { try { return rows<{ message_id: string; read_confirmed_at: string | null; action_decision: string | null }>(await api('/ch/mails/review/open')) } catch (e) { if (e instanceof ApiError && e.status === 401) throw e; return null } }, enabled: live0 })
  const [rev, setRev] = useState<Record<string, { read: boolean; dec: string }>>({})
  const revOf = (m: Mail) => {
    const k = m.message_id || m.id
    if (rev[k]) return rev[k]
    if (!sample && reviewQ.data) { const o = reviewQ.data.find(x => x.message_id === k); return o ? { read: !!o.read_confirmed_at, dec: o.action_decision || '' } : { read: true, dec: 'done' } }
    return { read: false, dec: '' }
  }
  const confirmRead = (m: Mail) => { const k = m.message_id || m.id; setRev(r => ({ ...r, [k]: { read: true, dec: r[k]?.dec || '' } })); live(async () => { await api('/ch/mails/' + encodeURIComponent(k) + '/confirm-read', { method: 'POST' }); qc.invalidateQueries({ queryKey: ['ch-review', entity] }) }) }
  const archive = (m: Mail) => { const k = m.message_id || m.id; live(async () => { await api('/ch/mails/' + encodeURIComponent(k) + '/archive', { method: 'POST', body: JSON.stringify({ note: '' }) }); setMails(l => l.filter(x => x.id !== m.id)); setSel(''); qc.invalidateQueries({ queryKey: ['ch-mails', entity] }) }) }
  const [assignee, setAssignee] = useState('Merve Eser')
  // Only people in office management can be assigned: the role list from the backend, else the office manager set in the company configuration
  const [assignees, setAssignees] = useState<string[]>(['Merve Eser'])
  useEffect(() => {
    if (sample) return
    let off = false
    api<any>('/admin/assignees').then(r => { const n = Array.isArray(r) ? r.map((x: { name: string }) => x.name).filter(Boolean) : []; if (n.length) return n; throw new Error('empty') })
      .catch(() => api<any>('/admin/companies/' + encodeURIComponent(entity) + '/settings').then(r => String(r?.office_manager || '').split(',').map(x => x.trim()).filter(Boolean)))
      .then(n => { if (!off && n && n.length) { setAssignees(n); setAssignee(c => (n.includes(c) ? c : n[0])) } })
      .catch(() => { /* keep the default */ })
    return () => { off = true }
  }, [entity, sample])
  const drafts = mails.filter(m => m.review_state === 'draft')
  const keyOf = (m: Mail) => m.message_id || m.id
  const releaseOne = (m: Mail) => live(async () => { await api('/ch/mails/' + encodeURIComponent(keyOf(m)) + '/release', { method: 'POST', body: JSON.stringify({ assignee_name: assignee }) }); setMails(l => l.map(x => x.id === m.id ? { ...x, review_state: 'assigned', assigned_to: assignee } : x)); qc.invalidateQueries({ queryKey: ['ch-actions', entity] }) })
  const releaseAll = () => live(async () => { await api('/ch/mails/release-bulk', { method: 'POST', body: JSON.stringify({ message_ids: drafts.map(keyOf), assignee_name: assignee }) }); setMails(l => l.map(x => x.review_state === 'draft' ? { ...x, review_state: 'assigned', assigned_to: assignee } : x)); qc.invalidateQueries({ queryKey: ['ch-actions', entity] }) })
  const rejectOne = (m: Mail) => live(async () => { await api('/ch/mails/' + encodeURIComponent(keyOf(m)) + '/reject', { method: 'POST', body: JSON.stringify({ note: 'Rejected at review' }) }); setMails(l => l.filter(x => x.id !== m.id)); setSel('') })
  const decide = (m: Mail, d: 'accepted' | 'none') => { const k = m.message_id || m.id; setRev(r => ({ ...r, [k]: { read: true, dec: d } })); live(async () => { await api('/ch/mails/' + encodeURIComponent(k) + '/decide-actions', { method: 'POST', body: JSON.stringify({ decision: d }) }); qc.invalidateQueries({ queryKey: ['ch-review', entity] }); qc.invalidateQueries({ queryKey: ['ch-actions', entity] }) }) }

  useEffect(() => { if (mailsQ.data) { setMails(mailsQ.data.data); setSel(s => s || mailsQ.data!.data[0]?.id || '') } }, [mailsQ.data])
  useEffect(() => { if (actsQ.data) setActs(viewAs ? actsQ.data.data.filter(a => a.owner === viewAs) : actsQ.data.data) }, [actsQ.data, viewAs])
  useEffect(() => { if (payQ.data) setPays(payQ.data.data) }, [payQ.data])

  const live = async (fn: () => Promise<unknown>) => { if (sample) return; try { await fn(); setErr(''); window.dispatchEvent(new Event('admin-hub-changed')); window.dispatchEvent(new Event('approvals-changed')) } catch (e) { setErr((e as Error).message); qc.invalidateQueries() } }
  const advance = (p: Pay) => { const nx = NEXT[p.status][1]; setPays(a => a.map(x => x.id === p.id ? { ...x, status: nx, paidOn: nx === 'paid' ? iso(0) : x.paidOn } : x)); live(() => api('/ch/payables/' + p.id, { method: 'PATCH', body: JSON.stringify({ status: nx }) })) }
  const setOwner = (p: Pay, owner: string) => { setPays(a => a.map(x => x.id === p.id ? { ...x, owner } : x)); live(() => api('/ch/payables/' + p.id, { method: 'PATCH', body: JSON.stringify({ owner }) })) }
  const toggle = (a: Act, done: boolean) => { setActs(l => l.map(x => x.id === a.id ? { ...x, done } : x)); live(() => api('/ch/actions/' + a.id, { method: 'PATCH', body: JSON.stringify({ done }) })) }
  const pick = (id: string) => { setSel(id); setFilter('all'); setView('inbox'); setMails(m => m.map(x => x.id === id ? { ...x, unread: false } : x)) }
  async function scan() {
    setScanning(true); setScanMsg('Reading mailbox…')
    try {
      if (sample) { await new Promise(r => setTimeout(r, 900)); setRuns(r => [{ t: 'just now', n: 'Manual', m: 'Sample mode, no mailbox connected' }, ...r]); setScanMsg('Sample mode: backend endpoint not available yet.') }
      else { await api('/ch/mails/scan', { method: 'POST' }); setScanMsg('Scan started. New mail appears in a few seconds.'); setTimeout(() => qc.invalidateQueries(), 6000) }
    } catch (e) { setScanMsg((e as Error).message) } finally { setScanning(false) }
  }

  const openActs = (id: string) => acts.some(a => a.mail === id && !a.done)
  // Mail status: unread (not confirmed as read) -> unassigned (read, not released) -> assigned (released) -> done (action items decided)
  const statusOf = (m: Mail) => { const r = revOf(m); if (m.review_state === 'draft') return r.read ? 'unassigned' : 'unread'; if ((m.review_state || 'assigned') === 'assigned') return r.dec ? 'done' : 'assigned'; return m.review_state as string }
  const MSTAT: Record<string, [string, string]> = { unread: ['Unread', 'warn'], unassigned: ['Unassigned', 'warn'], assigned: ['Assigned', 'info'], done: ['Done', 'good'] }
  const list = mails.filter(m => filter === 'all' || (filter.startsWith('st:') && statusOf(m) === filter.slice(3)) || (filter === 'todo' && openActs(m.id)) || (filter === 'invoice' && m.cat === 'invoice') || (filter === 'authority' && ['authority', 'registration'].includes(m.cat)) || (filter === 'scam' && m.cat === 'suspicious'))
  const cur = mails.find(m => m.id === sel)
  const curPay = cur?.payable ? pays.find(p => p.id === cur.payable) : null
  const unread = mails.filter(m => { const r = revOf(m); return !r.read || !r.dec }).length
  const review = pays.filter(p => p.status === 'review').length

  const payRows = pays.filter(p => payFilter === 'all' || (payFilter === 'open' && p.status !== 'paid') || (payFilter === 'review' && p.status === 'review') || (payFilter === 'overdue' && overdue(p)) || (payFilter === 'paid' && p.status === 'paid')).sort((a, b) => a.due.localeCompare(b.due))
  const open = pays.filter(p => p.status !== 'paid'); const sum = (a: Pay[]) => a.reduce((s, p) => s + gross(p), 0)
  const in14 = open.filter(p => daysTo(p.due) >= 0 && daysTo(p.due) <= 14); const ov = open.filter(overdue)

  const W = 8
  const weeks = useMemo(() => {
    const w = Array.from({ length: W }, (_, i) => ({ i, in: 0, out: 0, items: [] as string[], open: 0, close: 0 }))
    const put = (date: string, amt: number, label: string) => { const k = Math.max(0, Math.floor(daysTo(date) / 7)); if (k >= W) return; if (amt < 0) w[k].out += -amt; else w[k].in += amt; w[k].items.push(label) }
    open.forEach(p => put(p.due, -gross(p), `${p.cred} ${chf(gross(p))}${overdue(p) ? ' (overdue)' : ''}`))
    if (useFc) S.forecast.forEach(f => put(f.date, f.amt, `${f.label} ${chf(Math.abs(f.amt))}`))
    let b = bal; w.forEach(x => { x.open = b; b = b + x.in - x.out; x.close = b }); return w
  }, [pays, bal, useFc]) // eslint-disable-line

  const wk = (i: number) => new Date(TODAY.getTime() + i * 7 * DAY).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
  const H = 280, Wd = 780, L = 62, R = 16, T = 14, B = 34
  const top = Math.ceil(Math.max(bal, buf, ...weeks.map(w => Math.max(w.close, w.out, w.in))) / 5000) * 5000 || 5000
  const y = (v: number) => T + (H - T - B) * (1 - v / top); const x = (i: number) => L + (Wd - L - R) * (i + .5) / W; const bw = Math.min(26, (Wd - L - R) / W / 3.2)

  const err401 = mailsQ.error || payQ.error
  if (err401) return <div className="text-bad">{(err401 as Error).message}</div>

  return (
    <div>
      <div className={X.toolbar}>
        {!hideTabs && <h2>Swiss Admin Hub</h2>}
        <button className={X.btn} disabled={scanning} onClick={scan}>{scanning ? 'Reading…' : 'Scan now'}</button>
        {!sample && drafts.length > 0 && <span className={X.row + ' ml-3'}><select className={X.inp} id="assignee-bulk" value={assignee} onChange={e => setAssignee(e.target.value)} aria-label="Assign to">{assignees.map(n => <option key={n} value={n}>{n}</option>)}</select><button className={X.btnOn} onClick={releaseAll}>Release all {drafts.length} drafts</button></span>}
      </div>
      {sample && <div className={X.note}>{live0 ? 'Sample data. The backend endpoints under /ch are not available yet, so changes are not saved.' : 'Sample data. No mailbox is connected for this company yet, so changes are not saved.'}</div>}
      {err && <div className="text-bad">{err}</div>}
      {scanMsg && <div className={X.ms + ' mb-2'}>{scanMsg}</div>}
      {!hideTabs && <div className={X.tabs} role="tablist">
        {VIEWS.map(([k, l]) => <button key={k} role="tab" aria-selected={view === k} className={X.tab(view === k)} onClick={() => setView(k)}>{l}{k === 'inbox' && unread > 0 && <b className="ml-1.5 rounded-full bg-accent px-1.5 py-px text-[11px] font-bold text-white">{unread}</b>}{k === 'payables' && review > 0 && <b className="ml-1.5 rounded-full bg-accent px-1.5 py-px text-[11px] font-bold text-white">{review}</b>}</button>)}
      </div>}

      {view === 'inbox' && <div className={X.inbox}>
        <div className={X.col}>
          <div className={X.filters}>{((!viewAs && drafts.length > 0 ? ['unread', 'unassigned', 'assigned', 'done'] : ['assigned', 'done']) as ('unread' | 'unassigned' | 'assigned' | 'done')[]).map(k => <button key={k} className={X.filt(filter === 'st:' + k)} onClick={() => setFilter('st:' + k)}>{k === 'assigned' && (viewAs || drafts.length === 0) ? 'Open' : MSTAT[k][0]} ({mails.filter(m => statusOf(m) === k).length})</button>)}</div>
          <div className={X.filters}>{[['all', 'All'], ['todo', 'Needs action'], ['invoice', 'Invoices'], ['authority', 'Authorities'], ['scam', 'Suspicious']].map(([k, l]) => <button key={k} className={X.filt(filter === k)} onClick={() => setFilter(k)}>{l}</button>)}</div>
          <div className={X.ms}>{list.length} of {mails.length}</div>
          {list.map(m => <button key={m.id} className={X.mail(m.id === sel)} onClick={() => pick(m.id)}>
            <div className={X.l1}><span>{m.from}</span><span className={X.muted}>{fmtS(m.received)}</span></div>
            <div className={X.subj + (m.unread ? ' font-semibold' : '')}>{m.subject}</div>
            <div>{MSTAT[statusOf(m)] && <Chip k={MSTAT[statusOf(m)][1]}>{MSTAT[statusOf(m)][0]}</Chip>} <Chip k={CATS[m.cat]?.[1]}>{CATS[m.cat]?.[0] ?? m.cat}</Chip> <span className={X.ms}>{m.via}</span></div>
          </button>)}
          {!list.length && <div className={X.muted}>Nothing in this filter.</div>}
        </div>
        <div className={X.col}>
          {cur ? <>
            <h3 className={X.h3}>{cur.subject}</h3>
            {!sample && cur.review_state === 'draft' && <div className={X.review(false)}><div className="flex items-center gap-2 text-[13px]"><Chip k="warn">Draft</Chip> <b>Only you can see this mail and its action items.</b></div>
              <div className={X.row}><select className={X.inp} id="assignee-one" value={assignee} onChange={e => setAssignee(e.target.value)} aria-label="Assign to">{assignees.map(n => <option key={n} value={n}>{n}</option>)}</select>
                <button className={X.btnOn} onClick={() => releaseOne(cur)}>Release and assign</button>
                <button className={X.btn} onClick={() => rejectOne(cur)}>Reject</button></div></div>}
            {cur.review_state && cur.review_state !== 'draft' && cur.assigned_to && <div className={X.ms}>Assigned to {cur.assigned_to}</div>}
            <div className={X.meta}><span>From <b>{cur.from}</b></span><span>Via {cur.via}</span><span>{cur.received}</span><Chip k={CATS[cur.cat]?.[1]}>{CATS[cur.cat]?.[0] ?? cur.cat}</Chip></div>
            {cur.cat === 'suspicious' && <div className={X.warn}><b>Probably not an official fee.</b> The sender is a private company that mimics a registry notice. Do not pay and do not return the form.</div>}
            <div className={X.sum}>
              <div className={X.hd}><span>Agent summary</span><span className={X.muted}>Confidence {cur.conf}</span></div>
              <dl>
                <dt>Who</dt><dd>{cur.from}</dd>
                <dt>Wants from you</dt><dd>{cur.wants}</dd>
                <dt>Amount</dt><dd>{cur.amount != null ? <><span className="tabular-nums">{chf(cur.amount)}</span> <span className={X.muted}>{cur.amountNote}</span></> : <span className={X.muted}>No payment</span>}</dd>
                <dt>Deadline</dt><dd>{cur.deadline ? <><span className="tabular-nums">{fmtD(cur.deadline)}</span> <DueChip due={cur.deadline} /></> : <span className={X.muted}>None</span>}</dd>
                <dt>Mail content</dt><dd><MailBodyPop mail={cur} sample={sample} /> <span className={X.ms}>hover to read the full mail</span></dd>
              </dl>
            </div>
            <p className={X.muted}>{cur.body}</p>
            {cur.att.map(a => <div key={a.n} className={X.att}><span className={X.ico}>PDF</span><div className="flex-1 min-w-0"><div><PdfPop mail={cur} name={a.n} sample={sample} /></div><div className={X.ms}>{a.p} page{a.p > 1 ? 's' : ''}, read by the agent</div></div></div>)}
            {curPay && <div className={X.linked}><div><div className={X.ms}>Invoice created from this mail</div><b>{curPay.cred}</b> {chf(gross(curPay))} due {fmtD(curPay.due)}</div><button className={X.btn} onClick={() => { setView('payables'); setOpenRow(curPay.id) }}>Open in Payables</button></div>}
            {(() => { const r = revOf(cur); const done = r.read && !!r.dec; return <div className={X.review(done)}>
              <div className="flex items-center gap-2 text-[13px]"><b>Review required</b>{done && <span className={X.ms}> done: {r.dec === 'accepted' ? 'action items accepted' : r.dec === 'none' ? 'no action items' : 'confirmed earlier'}</span>}</div>
              {!done && <div className={X.row}>
                {!r.read ? <button className={X.btnOn} onClick={() => confirmRead(cur)}>I have read this mail</button> : <span className={X.chip + X.tone.good}>Read</span>}
                <button className={X.btn} disabled={!r.read} onClick={() => decide(cur, 'accepted')}>Accept action items</button>
                <button className={X.btn} disabled={!r.read} onClick={() => decide(cur, 'none')}>There are no action items</button>
              </div>}
              {!done && <div className={X.ms}>Confirm that you read the mail, then either accept the suggested action items or state explicitly that there are none.</div>}
            </div> })()}
            {!sample && (() => { const r = revOf(cur); return <div className={X.row + ' my-2'}><button className={X.btn} disabled={!(r.read && r.dec)} title={r.read && r.dec ? 'Move this mail and its PDF to the archive' : 'Finish the review first'} onClick={() => archive(cur)}>Archive mail</button></div> })()}
            <h4 className={X.h4}>Action items for this mail</h4>
            {acts.filter(a => a.mail === cur.id).map(a => <ActRow key={a.id} a={a} onToggle={toggle} />)}
            {!acts.some(a => a.mail === cur.id) && <div className={X.muted}>No action needed.</div>}
          </> : <div className={X.muted}>Select a mail.</div>}
        </div>
        <div className={X.col}>
          <h4 className={X.h4 + ' !mt-0'}>All open action items ({acts.filter(a => !a.done).length})</h4>
          {acts.filter(a => !a.done).sort((a, b) => a.due.localeCompare(b.due)).map(a => <ActRow key={a.id} a={a} onToggle={toggle} from={mails.find(m => m.id === a.mail)?.from} onOpen={() => pick(a.mail)} />)}
        </div>
      </div>}

      {view === 'payables' && <div>
        <div className={X.kpis}>
          {[['Open payables', chf(sum(open)), open.length + ' invoices', ''], ['Due in 14 days', chf(sum(in14)), in14.length + ' invoices', ''], ['Overdue', chf(sum(ov)), ov.length + ' invoices', ov.length ? 'bad' : ''], ['Needs review', String(review), 'waiting for approval', review ? 'warn' : '']].map(([k, v, s, c]) => <div key={k} className={X.card}><div className={X.ms}>{k}</div><div className={X.kv2 + X.kv[c]}>{v}</div><div className={X.ms}>{s}</div></div>)}
        </div>
        <div className={X.toolbar + ' mt-3.5'}>
          <label className={X.row}>Show <select className={X.sel} value={payFilter} onChange={e => setPayFilter(e.target.value)}><option value="open">Open</option><option value="review">Needs review</option><option value="overdue">Overdue</option><option value="paid">Paid</option><option value="all">All</option></select></label>
        </div>
        <div className="overflow-x-auto"><table className={X.table}>
          <thead><tr><th className={X.th}>Creditor</th><th className={X.th}>Reference</th><th className={X.th}>Invoice date</th><th className={X.th}>Due</th><th className={X.th + ' ' + X.num}>Net</th><th className={X.th + ' ' + X.num}>VAT</th><th className={X.th + ' ' + X.num}>Gross</th><th className={X.th}>Owner</th><th className={X.th}>Status</th><th className={X.th}></th></tr></thead>
          <tbody>{payRows.map(p => { const st = overdue(p) ? ['Overdue', 'bad'] : STAT[p.status]; const nx = NEXT[p.status]; return <PayRows key={p.id} p={p} st={st} nx={nx} openRow={openRow === p.id} toggle={() => setOpenRow(openRow === p.id ? null : p.id)} advance={() => advance(p)} setOwner={o => setOwner(p, o)} onMail={pick} /> })}
            {!payRows.length && <tr><td colSpan={10} className={X.td + ' ' + X.muted}>No invoices in this filter.</td></tr>}</tbody>
          <tfoot><tr><td className={X.td} colSpan={6}>{payRows.length} invoices</td><td className={X.td + ' ' + X.num}><b>{chf(sum(payRows))}</b></td><td className={X.td} colSpan={3} /></tr></tfoot>
        </table></div>
      </div>}

      {view === 'liquidity' && <div>
        <div className={X.srow}>
          <label>Opening balance (CHF)<input className={X.inp} autoComplete="off" type="number" value={bal} onChange={e => setBal(+e.target.value || 0)} /></label>
          <label>Minimum buffer (CHF)<input className={X.inp} autoComplete="off" type="number" value={buf} onChange={e => setBuf(+e.target.value || 0)} /></label>
          <label className={X.row}><input type="checkbox" checked={useFc} onChange={e => setUseFc(e.target.checked)} /> Include forecast items</label>
        </div>
        <div className={X.card + ' overflow-x-auto'}>
          <svg viewBox={`0 0 ${Wd} ${H}`} width="100%" role="img" aria-label="8 week liquidity forecast" className="min-w-[560px]">
            {[0, 1, 2, 3, 4].map(g => { const v = top * g / 4; return <g key={g}><line x1={L} x2={Wd - R} y1={y(v)} y2={y(v)} stroke="var(--border)" /><text x={L - 8} y={y(v) + 4} textAnchor="end" fill="var(--fg3)" fontSize="11">{(v / 1000).toFixed(v % 1000 ? 1 : 0)}k</text></g> })}
            <line x1={L} x2={Wd - R} y1={y(buf)} y2={y(buf)} stroke="var(--yellow)" strokeWidth="1.5" strokeDasharray="5 4" />
            <text x={Wd - R} y={y(buf) - 5} textAnchor="end" fill="var(--yellow)" fontSize="11">buffer {chf(buf)}</text>
            {weeks.map(w => <g key={w.i}>
              {w.out > 0 && <rect x={x(w.i) - bw - 1} y={y(w.out)} width={bw} height={y(0) - y(w.out)} rx="3" fill="var(--red,#e5484d)" fillOpacity=".55" />}
              {w.in > 0 && <rect x={x(w.i) + 1} y={y(w.in)} width={bw} height={y(0) - y(w.in)} rx="3" fill="var(--green)" fillOpacity=".55" />}
              <text x={x(w.i)} y={H - 12} textAnchor="middle" fill="var(--fg3)" fontSize="11">{wk(w.i)}</text></g>)}
            <polyline fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" points={weeks.map(w => `${x(w.i)},${y(w.close)}`).join(' ')} />
            {weeks.map(w => <circle key={w.i} cx={x(w.i)} cy={y(w.close)} r={w.i === W - 1 ? 5 : 3.5} fill={w.close < buf ? 'var(--red,#e5484d)' : 'var(--accent)'} />)}
            <text x={x(W - 1)} y={y(weeks[W - 1].close) - 11} textAnchor="middle" fill="var(--fg)" fontSize="12" fontWeight="600">{chf(weeks[W - 1].close)}</text>
          </svg>
        </div>
        <div className="overflow-x-auto mt-3"><table className={X.table}>
          <thead><tr><th className={X.th}>Week of</th><th className={X.th + ' ' + X.num}>Opening</th><th className={X.th + ' ' + X.num}>In</th><th className={X.th + ' ' + X.num}>Out</th><th className={X.th + ' ' + X.num}>Closing</th><th className={X.th}>Items</th></tr></thead>
          <tbody>{weeks.map(w => <tr key={w.i}><td className={X.td}>{wk(w.i)}</td><td className={X.td + ' ' + X.num}>{chf(w.open)}</td><td className={X.td + ' ' + X.num + ' text-ok'}>{w.in ? chf(w.in) : '–'}</td><td className={X.td + ' ' + X.num + ' text-bad'}>{w.out ? chf(w.out) : '–'}</td><td className={X.td + ' ' + X.num}><b className={w.close < buf ? 'text-bad' : ''}>{chf(w.close)}</b></td><td className={X.ms}>{w.items.map((t, k) => <div key={k}>{t}</div>)}{!w.items.length && '–'}</td></tr>)}</tbody>
        </table></div>
        {sample && <div className={X.ms + ' mt-2'}>Forecast items are examples until they are stored in the backend.</div>}
      </div>}

      {view === 'payments' && <div>
        {!stmLoaded ? <div className={X.drop}><p className="mb-3">Upload a bank statement (CAMT.053 or CSV). The agent matches each line to an open invoice by reference, amount and creditor.</p>
          {sample ? <button className={X.btn} onClick={() => setStmLoaded(true)}>Load sample statement</button>
            : <input type="file" accept=".xml,.csv" onChange={async e => { const f = e.target.files?.[0]; if (!f) return; const fd = new FormData(); fd.append('file', f); try { const r = await api<any>('/ch/statements', { method: 'POST', body: fd }); setStmt(rows<Stm>(r.lines ?? r)); setStmLoaded(true) } catch (er) { setErr((er as Error).message) } }} />}
        </div> : <div>
          <div className={X.srow}><Chip k="good">{stmt.filter(s => s.confirmed).length} matched</Chip><Chip k="warn">{stmt.filter(s => !s.confirmed).length} to check</Chip></div>
          {stmt.map(s => { const p = s.match ? pays.find(q => q.id === s.match) : null; return <div key={s.id} className={X.line}>
            <span className={X.muted}>{fmtD(s.date)}</span>
            <div><div>{s.text}</div><div className={X.ms}>{p ? `Invoice: ${p.cred}, ${p.ref}, ${chf(gross(p))}` : 'No open invoice found'} · {s.how}</div></div>
            <div className={'text-right ' + (s.amt < 0 ? 'text-bad' : 'text-ok')}>{chf(s.amt)}</div>
            <div className="text-right">{s.confirmed ? <Chip k="good">Confirmed</Chip> : p ? <button className={X.btn} onClick={() => { setStmt(l => l.map(z => z.id === s.id ? { ...z, confirmed: true } : z)); setPays(l => l.map(z => z.id === p.id ? { ...z, status: 'paid', paidOn: s.date } : z)); live(() => api(`/ch/statements/lines/${s.id}/confirm`, { method: 'POST' })) }}>Confirm and mark paid</button> : <span className={X.ms}>Add invoice manually</span>}</div></div> })}
        </div>}
      </div>}

      {view === 'agent' && <div className={X.agent}>
        <div className={X.card}><h4 className={X.h4 + ' !mt-0'}>Schedule</h4>
          <ul><li>Every 15 minutes on weekdays, 07:00 to 20:00</li><li>Once at night, 02:00</li><li>On demand with Scan now</li></ul>
          <div className={X.ms}>Mail is read only. The agent does not send, move or label anything. Attachments are read by the local model in Helsinki.</div></div>
        <div className={X.card}><h4 className={X.h4 + ' !mt-0'}>Recent runs</h4>
          {runs.map((r, i) => <div key={i} className={X.run}><span className={X.muted}>{r.t}</span><Chip>{r.n}</Chip><span>{r.m}</span></div>)}</div>
      </div>}
    </div>
  )
}

function ActRow({ a, onToggle, from, onOpen }: { a: Act; onToggle: (a: Act, d: boolean) => void; from?: string; onOpen?: () => void }) {
  return <div className={X.act(a.done)}>
    <input type="checkbox" checked={a.done} onChange={e => onToggle(a, e.target.checked)} aria-label={'Done: ' + a.t} />
    <div><div>{a.t}</div><div className={X.ms}>{fmtD(a.due)} {!a.done && <DueChip due={a.due} />} · {a.owner}{from && <> · <a href="#" onClick={e => { e.preventDefault(); onOpen?.() }}>{from}</a></>}</div></div>
  </div>
}

function PayRows({ p, st, nx, openRow, toggle, advance, setOwner, onMail }: { p: Pay; st: string[]; nx?: string[]; openRow: boolean; toggle: () => void; advance: () => void; setOwner: (o: string) => void; onMail: (id: string) => void }) {
  return <>
    <tr className="cursor-pointer hover:bg-surface2" onClick={toggle}>
      <td className={X.td}><b>{p.cred}</b></td><td className={X.td}>{p.ref}</td><td className={X.td}>{fmtD(p.inv)}</td>
      <td className={X.td}>{fmtD(p.due)} {p.status !== 'paid' && <DueChip due={p.due} />}</td>
      <td className={X.td + ' ' + X.num}>{chf(p.net)}</td><td className={X.td + ' ' + X.num}>{p.vatR ? chf(vat(p)) : <span className={X.muted}>0%</span>}</td><td className={X.td + ' ' + X.num}><b>{chf(gross(p))}</b></td>
      <td className={X.td} onClick={e => e.stopPropagation()}><select className={X.sel} value={p.owner} onChange={e => setOwner(e.target.value)}><option>Christian</option><option>Finance</option></select></td>
      <td className={X.td}><Chip k={st[1]}>{st[0]}</Chip></td>
      <td className={X.td + ' ' + X.num} onClick={e => e.stopPropagation()}>{nx ? <button className={X.btnSm} onClick={advance}>{nx[0]}</button> : <span className={X.muted}>{fmtD(p.paidOn || p.due)}</span>}</td>
    </tr>
    {openRow && <tr><td className={X.td} colSpan={10}><div className={X.exp}>
      <div><span className={X.ms}>IBAN</span><div>{p.iban || 'n/a'}</div></div><div><span className={X.ms}>Payment reference</span><div>{p.qr || 'n/a'}</div></div>
      <div><span className={X.ms}>Payment terms</span><div>{p.terms}</div></div>
      <div><span className={X.ms}>Source</span><div>{p.mail ? <button className={X.btn} onClick={() => onMail(p.mail!)}>Open mail</button> : 'Entered manually'}</div></div></div></td></tr>}
  </>
}

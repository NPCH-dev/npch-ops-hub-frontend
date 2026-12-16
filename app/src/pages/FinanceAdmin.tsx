import { getViewAs } from '../lib/viewAs'
import type React from 'react'
import { Fragment, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import SwissAdminHub, { CH_SAMPLE } from './SwissAdminHub'
import { api } from '../lib/api'
import { rows as apiRows } from '../lib/format'

const T = {
  seg: 'flex flex-wrap gap-1.5 mb-3.5',
  segBtn: (on: boolean) => 'font-[inherit] border px-3.5 py-1.5 rounded-md cursor-pointer min-h-9 ' + (on ? 'bg-f-accent border-f-accent text-white' : 'bg-f-surface border-f-line text-f-ink'),
  card: 'bg-f-surface border border-f-line rounded-lg p-4 min-w-0',
  grid: 'grid gap-3.5',
  kpis: 'grid gap-3 mb-3.5 grid-cols-2 sm:grid-cols-[repeat(auto-fit,minmax(170px,1fr))]',
  kpi: 'bg-f-surface border border-f-line rounded-lg px-3.5 py-3 [&>b]:block [&>b]:text-[22px] [&>b]:font-semibold [&>b]:tabular-nums max-sm:[&>b]:text-lg [&>span]:text-f-muted [&>span]:text-xs',
  h1: 'm-0 text-lg sm:text-[22px] font-semibold',
  h3: 'text-[15px] font-semibold mt-0 mb-2.5 flex justify-between gap-2 items-baseline flex-wrap',
  small: 'text-xs font-normal text-f-muted',
  note: 'inline-block bg-f-soft text-f-accent rounded-full px-2.5 py-0.5 text-xs font-normal align-middle ml-auto',
  lead: 'text-f-muted mt-1 mb-4 max-w-[70ch]',
  muted: 'text-xs text-f-muted',
  th: 'text-left px-2.5 py-2 text-xs font-semibold text-f-muted uppercase tracking-wider border-b border-f-line whitespace-nowrap',
  td: 'text-left px-2.5 py-2 border-b border-f-line whitespace-nowrap',
  n: 'text-right tabular-nums',
  table: 'border-collapse w-full min-w-[560px]',
  inp: 'font-[inherit] px-2.5 py-1.5 rounded-md border border-f-line bg-f-bg text-f-ink min-h-9 min-w-0',
  btn: 'font-[inherit] text-xs px-2 py-0.5 rounded-md border border-f-line bg-f-surface text-f-ink cursor-pointer disabled:opacity-50',
  btnLg: 'font-[inherit] px-2.5 py-1.5 rounded-md border border-f-line bg-f-surface text-f-ink cursor-pointer min-h-9',
  primary: 'font-[inherit] px-2.5 py-1.5 rounded-md border border-f-accent bg-f-accent text-white cursor-pointer min-h-9',
  primarySm: 'font-[inherit] text-xs px-2 py-0.5 rounded-md border border-f-accent bg-f-accent text-white cursor-pointer',
  tone: { '': '', ok: 'text-f-ok', warn: 'text-f-warn', bad: 'text-f-bad' } as Record<string, string>,
}

// Sample data from the approved Finance & Admin mockup. Replace with live /crm and /ch endpoints later.
type KV = [string, string]
type Co = { name: string; legal: string; cur: string; prof: KV[]; banks: KV[]; adv: KV[]; ins: KV[]; lic: KV[]; con: KV[]; hr: KV[]; docs: KV[] }
const CO: Record<string, Co> = {
  germany: { name: 'Germany', legal: 'Sample GmbH (DE)', cur: 'EUR',
    prof: [['Legal name', 'Sample GmbH'], ['Legal form', 'GmbH'], ['Register', 'Amtsgericht, HRB 000000'], ['Tax number', '000/000/00000'], ['VAT ID', 'DE000000000'], ['Founded', '2015-01-01'], ['Managing director', 'to be filled']],
    banks: [['Main account', 'IBAN DE00 0000 0000 0000 0000 00'], ['Card account', 'IBAN DE00 0000 0000 0000 0000 01'], ['Payment tool', 'online banking, 2 approvers']],
    adv: [['Tax advisor', 'Name, firm, contact'], ['Payroll', 'Name, firm, contact'], ['Auditor', 'not set'], ['Lawyer', 'not set']],
    ins: [['D&O', 'Insurer, policy no, renews 2027-03-01'], ['Liability', 'Insurer, policy no, renews 2027-01-01'], ['Cyber', 'Insurer, policy no, renews 2027-06-01']],
    lic: [['Business registration', 'Gewerbeanmeldung, city office'], ['Software licences', 'see OPEX'], ['Domains and certificates', 'see OPEX']],
    con: [['Office lease', 'ends 2028-12-31, notice 6 months'], ['Telecom', 'auto renews yearly'], ['Customer framework contracts', '12 on file']],
    hr: [['Employees', 'sample: 11'], ['Payroll run', 'monthly, 25th'], ['Social security', 'sample provider'], ['Employment contracts', '11 on file']],
    docs: [['Commercial register extract', 'to upload'], ['Articles of association', 'to upload'], ['Tax registration letter', 'to upload']] },
  austria: { name: 'Austria', legal: 'Sample GmbH (AT)', cur: 'EUR',
    prof: [['Legal name', 'Sample GmbH'], ['Legal form', 'GmbH'], ['Register', 'Firmenbuch FN 000000 a'], ['Tax number', '00 000/0000'], ['VAT ID', 'ATU00000000'], ['Founded', 'to be filled'], ['Managing director', 'to be filled']],
    banks: [['Main account', 'IBAN AT00 0000 0000 0000 0000'], ['Payment tool', 'online banking']],
    adv: [['Tax advisor', 'Name, firm, contact'], ['Payroll', 'not set'], ['Auditor', 'not set'], ['Lawyer', 'not set']],
    ins: [['Liability', 'Insurer, policy no, renews 2027-01-01']], lic: [['Business licence', 'Gewerbeberechtigung, to upload']],
    con: [['Office', 'coworking, monthly notice']], hr: [['Employees', 'sample: 2'], ['Payroll run', 'monthly'], ['Employment contracts', '2 on file']],
    docs: [['Firmenbuchauszug', 'to upload'], ['Articles of association', 'to upload']] },
  switzerland: { name: 'Switzerland', legal: 'Sample GmbH (CH)', cur: 'CHF',
    prof: [['Legal name', 'Sample GmbH'], ['Legal form', 'GmbH (newly registered)'], ['Register', 'Handelsregister, CHE-000.000.000'], ['Tax number', 'to be filled'], ['VAT (MWST)', 'CHE-000.000.000 MWST'], ['Founded', '2026'], ['Managing director', 'to be filled']],
    banks: [['Main account', 'IBAN CH00 0000 0000 0000 0000 0'], ['Payment tool', 'online banking, to be set up']],
    adv: [['Domicile and admin', 'First Office (post and scans)'], ['Tax advisor', 'not set'], ['Accounting', 'not set'], ['Lawyer', 'not set']],
    ins: [['Liability', 'not set']], lic: [['Trade licences', 'none needed, to confirm']],
    con: [['Domicile contract', 'First Office, yearly'], ['Mail forwarding', 'First Office']], hr: [['Employees', 'sample: 0'], ['Payroll', 'not set up']],
    docs: [['Handelsregisterauszug', 'to upload'], ['Articles of association', 'to upload'], ['Founding deed', 'to upload']] },
}
const KEYS = ['germany', 'austria', 'switzerland']
// Additional companies (other locations, other languages) are added by the user and kept in this browser until the backend exists.
type Extra = { key: string; name: string; cur: string; code: string }
const EXTRA_KEY = 'npch_extra_companies'
function readExtras(): Extra[] { try { return JSON.parse(localStorage.getItem(EXTRA_KEY) || '[]') } catch { return [] } }
function registerExtras(list: Extra[]) {
  list.forEach(e => {
    if (!CO[e.key]) CO[e.key] = { name: e.name, legal: e.name, cur: e.cur, prof: [['Legal name', ''], ['Legal form', ''], ['Register', ''], ['Tax number', ''], ['VAT ID', ''], ['Founded', ''], ['Managing director', '']], banks: [['Main account', ''], ['Payment tool', '']], adv: [['Tax advisor', ''], ['Payroll', ''], ['Lawyer', '']], ins: [], lic: [], con: [], hr: [], docs: [] }
    if (!KEYS.includes(e.key)) KEYS.push(e.key)
  })
}
registerExtras(readExtras())
const OPEX: Record<string, [string, string, number, string, string][]> = {
  germany: [['Office lease', 'Property', 4200, 'monthly', '2028-12-31'], ['Microsoft 365', 'Subscription', 310, 'monthly', 'auto renew'], ['Liability insurance', 'Insurance', 180, 'monthly', '2027-01-01'], ['Payroll service', 'Service', 420, 'monthly', '2027-06-30'], ['Telecom', 'Utilities', 95, 'monthly', 'auto renew']],
  austria: [['Coworking desk', 'Property', 350, 'monthly', 'monthly notice'], ['Tax advisor', 'Service', 280, 'monthly', '2027-12-31']],
  switzerland: [['Domicile and mail service', 'Service', 120, 'monthly', '2027-01-31'], ['Accounting software', 'Subscription', 45, 'monthly', 'auto renew']],
}
type St = 'ok' | 'warn' | 'bad'
const CONTRACTS: [string, string, string, string, number, string, string, St][] = [
  ['germany', 'Office lease', 'Landlord GmbH', 'Property', 4200, '2028-12-31', '6 months', 'ok'], ['germany', 'Telecom', 'Carrier AG', 'Utilities', 95, 'auto renews', '3 months', 'warn'],
  ['germany', 'Payroll service', 'Sample Payroll', 'Service', 420, '2027-06-30', '3 months', 'ok'], ['germany', 'Customer framework', 'Sample Customer', 'Customer', 0, '2027-03-31', '2 months', 'bad'],
  ['austria', 'Coworking desk', 'Space KG', 'Property', 350, 'monthly', '1 month', 'ok'], ['austria', 'Tax advisor retainer', 'Advisor OG', 'Service', 280, '2027-12-31', '3 months', 'ok'],
  ['switzerland', 'Domicile and mail service', 'First Office', 'Service', 120, '2027-01-31', '3 months', 'warn'], ['switzerland', 'Accounting software', 'Vendor AG', 'Subscription', 45, 'auto renews', '1 month', 'ok']]
const INSURANCE: [string, string, string, string, number, string, string][] = [
  ['germany', 'D&O', 'Insurer A', 'POL-0001', 2400, '2027-03-01', 'sum insured 1,000,000'], ['germany', 'Liability', 'Insurer B', 'POL-0002', 2160, '2027-01-01', 'sum insured 5,000,000'],
  ['germany', 'Cyber', 'Insurer C', 'POL-0003', 1800, '2027-06-01', 'sum insured 500,000'], ['austria', 'Liability', 'Insurer D', 'POL-0101', 900, '2027-01-01', 'sum insured 2,000,000'],
  ['switzerland', 'Liability', 'not set', '-', 0, '-', 'to be arranged']]
const HR: [string, number, string, string, string, string][] = [
  ['germany', 11, 'monthly, 25th', 'EUR 58,400', 'Social security provider A', '11 contracts, 1 expiring'], ['austria', 2, 'monthly, 27th', 'EUR 9,800', 'Social security provider B', '2 contracts'],
  ['switzerland', 0, 'not set up', 'CHF 0', 'AHV/IV, to be set up', 'none yet']]
const MAILS: Record<string, [string, string, string, string, string][]> = {
  germany: [['Tax office', 'Prepayment notice Q4', 'Authority', '2026-12-18', 'todo'], ['Landlord GmbH', 'Utilities statement 2025', 'Invoice', '2026-12-30', 'todo'], ['Newsletter', 'Product update', 'Other', '', 'done']],
  austria: [['Finanzamt', 'Registration confirmation', 'Authority', '', 'done']] }
const PAY: Record<string, [string, string, number, string, string][]> = {
  germany: [['Landlord GmbH', 'RE-2026-0412', 4200, '2026-12-20', 'approved'], ['Carrier AG', 'RE-88213', 95, '2026-12-27', 'review'], ['Sample Payroll', 'RE-1190', 420, '2027-01-05', 'review']],
  austria: [['Advisor OG', 'RE-0031', 280, '2026-12-31', 'review']] }

const money = (n: number, c: string) => c + ' ' + n.toLocaleString('en-US')
const Pill = ({ s, t }: { s: St; t: string }) => <span className={'inline-block rounded-full px-2.5 py-px text-xs border border-current ' + T.tone[s]}>{t}</span>
const Head = ({ t, lead, note = 'sample data' }: { t: string; lead: string; note?: string }) => <><div className="flex flex-wrap items-baseline justify-between gap-3"><h1 className={T.h1}>{t}</h1>{note && <span className={T.note}>{note}</span>}</div><p className={T.lead}>{lead}</p></>
const Table = ({ head, rows, num = [] }: { head: string[]; rows: (string | number | React.ReactElement)[][]; num?: number[] }) => <div className={T.card + ' col-span-full'}><div className="overflow-x-auto"><table className={T.table}><thead><tr>{head.map((h, i) => <th key={h} className={T.th + (num.includes(i) ? ' ' + T.n : '')}>{h}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={T.td + (num.includes(j) ? ' ' + T.n : '')}>{c}</td>)}</tr>)}</tbody></table></div></div>


const MAIL_FIELDS: [string, string, string][] = [
  ['post_mailbox', 'Digital post mailbox', 'address that receives scanned post'],
  ['post_sender', 'Post sender', 'for example First Office scan service'],
  ['invoice_mailbox', 'Invoice mailbox', 'address that receives incoming invoices'],
  ['invoice_senders', 'Known invoice senders', 'domains or addresses, comma separated'],
]
const NP_FIELDS: [string, string, string][] = [
  ['np_country_code', 'NobleProg country code', 'internal code, for example DE'],
  ['np_website', 'NobleProg website', 'internal website of this country'],
  ['np_language', 'Working language', 'for example German, Georgian, Chinese'],
  ['np_timezone', 'Time zone', 'for example Europe/Berlin'],
]
const SETUP_MAP: [string, string][] = [
  ['prof_Legal name', 'legal_name'], ['prof_Legal form', 'legal_form'], ['prof_Seat', 'seat'], ['prof_Address', 'address'],
  ['prof_Register', 'commercial_register_no'], ['prof_Tax number', 'uid'], ['prof_VAT (MWST)', 'vat_number'], ['prof_VAT ID', 'vat_number'],
  ['prof_Founded', 'registered_on'], ['prof_Share capital', 'share_capital'], ['prof_Phone', 'phone'],
  ['post_mailbox', 'mail_post'], ['invoice_mailbox', 'mail_invoices'], ['sales_mailbox', 'mail_sales'],
  ['np_country_code', 'country_code'], ['np_website', 'website'], ['scan_webhook_url', 'scan_webhook_url'], ['post_routing', 'post_routing'], ['office_manager', 'office_manager'],
]
const KEY = (k: string) => 'npch_company_setup_' + k
function loadSetup(k: string): Record<string, string> { try { return JSON.parse(localStorage.getItem(KEY(k)) || '{}') } catch { return {} } }

function Setup({ k }: { k: string }) {
  const c = CO[k]; const [vals, setVals] = useState<Record<string, string>>(() => loadSetup(k)); const [saved, setSaved] = useState(false)
  const [lists, setLists] = useState<{ addr: string; purpose: string }[]>(() => { try { return JSON.parse(loadSetup(k).lists || '[]') } catch { return [] } })
  const [live, setLive] = useState(false); const [msg, setMsg] = useState('')
  const [tab, setTab] = useState<'company' | 'tech'>('company'); const [hookSet, setHookSet] = useState<boolean | null>(null)
  useEffect(() => {
    let off = false
    api<any>('/admin/companies/' + encodeURIComponent(k) + '/settings').then(r => {
      if (off) return
      const v: Record<string, string> = {}
      for (const [id, col] of SETUP_MAP) { const x = r?.[col]; if (x !== null && x !== undefined && x !== '') v[id] = String(x) }
      setVals(o => ({ ...o, ...v }))
      const dl = r?.distribution_lists; if (Array.isArray(dl)) setLists(dl.map((x: any) => ({ addr: x.addr || '', purpose: x.purpose || '' })))
      setHookSet(typeof r?.scan_webhook_set === 'boolean' ? r.scan_webhook_set : null)
      setLive(true); setMsg('')
    }).catch(e => { if (!off) { setLive(false); setMsg('Backend settings not available: ' + (e as Error).message) } })
    return () => { off = true }
  }, [k])
  const val = (id: string, def = '') => vals[id] ?? def
  const [dirty, setDirty] = useState(0); const [busy, setBusy] = useState(false)
  const set = (id: string, v: string) => { setVals(o => ({ ...o, [id]: v })); setSaved(false); setDirty(n => n + 1) }
  const editLists = (l: { addr: string; purpose: string }[]) => { setLists(l); setSaved(false); setDirty(n => n + 1) }
  const save = async () => {
    try { localStorage.setItem(KEY(k), JSON.stringify({ ...vals, scan_webhook_url: '', lists: JSON.stringify(lists) })) } catch { /* storage unavailable */ }
    if (!live) { setSaved(true); return }
    setBusy(true)
    const body: Record<string, unknown> = { distribution_lists: lists.filter(l => l.addr.trim()) }
    for (const [id, col] of SETUP_MAP) { if (id in vals) body[col] = col === 'share_capital' ? (vals[id] ? parseInt(vals[id].replace(/\D/g, ''), 10) || null : null) : (vals[id] || null) }
    try { await api('/admin/companies/' + encodeURIComponent(k) + '/settings', { method: 'PUT', body: JSON.stringify(body) }); setSaved(true); setMsg('')
      if ('scan_webhook_url' in body) { setHookSet(!!body.scan_webhook_url); setVals(o => ({ ...o, scan_webhook_url: '' })) } }
    catch (e) { setSaved(false); setMsg('Not saved to the backend: ' + (e as Error).message) }
    finally { setBusy(false) }
  }
  useEffect(() => { if (!dirty) return; const t = window.setTimeout(() => { void save() }, 900); return () => window.clearTimeout(t) }, [dirty]) // eslint-disable-line react-hooks/exhaustive-deps
  const inp = (id: string, label: string, def = '', hint?: string) => <label key={id} className="grid gap-1"><span className={T.muted}>{label}{hint ? ' · ' + hint : ''}</span>
    <input autoComplete="off" id={'cs-' + k + '-' + id} value={val(id, def)} onChange={e => set(id, e.target.value)} className={T.inp} /></label>
  const tabBtn = (id: 'company' | 'tech', label: string) => <button key={id} className={T.segBtn(tab === id)} onClick={() => setTab(id)}>{label}</button>
  return <>
    <div className={T.seg}>{tabBtn('company', 'Company settings')}{tabBtn('tech', 'Technical setup')}</div>
    {tab === 'tech' && <div className={T.grid + ' grid-cols-1 max-w-[760px]'}>
      <div className={T.card}><h3 className={T.h3}>Mail scan webhook<small className={T.small}>starts the mail scan for this company</small></h3><div className="grid gap-2.5">
        <div className="text-[13px]">Status: <b>{hookSet === null ? 'unknown (backend setting not available yet)' : hookSet ? 'set' : 'not set'}</b></div>
        <label className="grid gap-1"><span className={T.muted}>Webhook URL · stored in the backend only, never shown again after saving</span>
          <input id={'cs-' + k + '-scan_webhook_url'} type="password" autoComplete="off" placeholder={hookSet ? 'set, type a new URL to replace it' : 'https://...'} value={val('scan_webhook_url')} onChange={e => set('scan_webhook_url', e.target.value)} className={T.inp} /></label>
      </div></div></div>}
    {tab === 'company' && <div className="columns-1 gap-3.5 md:columns-2 2xl:columns-3 [&>div]:mb-3.5 [&>div]:break-inside-avoid">
      <div className={T.card}><h3 className={T.h3}>Company data<small className={T.small}>{c.legal}</small></h3><div className="grid gap-2.5">{c.prof.map(r => inp('prof_' + r[0], r[0], r[1].startsWith('to be') ? '' : r[1]))}{live && ['Seat', 'Address', 'Share capital', 'Phone'].map(n => inp('prof_' + n, n))}</div></div>
      <div className={T.card}><h3 className={T.h3}>Mail setup<small className={T.small}>how post and invoices arrive</small></h3><div className="grid gap-2.5">{MAIL_FIELDS.map(f => inp(f[0], f[1], '', f[2]))}{live && inp('sales_mailbox', 'Sales mailbox', '', 'address for sales mail')}
        <div className={T.muted + ' border-t border-f-line pt-2'}>The mail scan webhook is set under Technical setup.</div></div></div>
      {live && <div className={T.card}><h3 className={T.h3}>Post routing<small className={T.small}>who sees new post first</small></h3><div className="grid gap-2.5">
        <label className="grid gap-1"><span className={T.muted}>New mail and action items</span>
          <select id={'cs-' + k + '-post_routing'} value={val('post_routing', 'approval')} onChange={e => set('post_routing', e.target.value)} className={T.inp}>
            <option value="approval">First to me as a draft, I release and assign them</option>
            <option value="direct">Directly to the office management</option></select></label>
        {inp('office_manager', 'Office management', 'Merve Eser', 'name of the person who reviews the post')}</div></div>}
      <div className={T.card}><h3 className={T.h3}>NobleProg setup<small className={T.small}>country specifics</small></h3><div className="grid gap-2.5">{NP_FIELDS.map(f => inp(f[0], f[1], '', f[2]))}</div></div>
      <div className={T.card}><h3 className={T.h3}>Mail distribution lists<small className={T.small}>all lists this company uses, for example training, AI</small></h3>
        <div className="grid gap-2">{lists.map((l, i) => <div key={i} className="grid grid-cols-1 gap-1.5 pb-2 border-b border-f-line">
          <input autoComplete="off" id={'cs-' + k + '-list-a-' + i} placeholder="address, for example training@..." value={l.addr} onChange={e => editLists(lists.map((x, j) => j === i ? { ...x, addr: e.target.value } : x))} className={T.inp} />
          <input autoComplete="off" id={'cs-' + k + '-list-p-' + i} placeholder="purpose, for example customer training requests" value={l.purpose} onChange={e => editLists(lists.map((x, j) => j === i ? { ...x, purpose: e.target.value } : x))} className={T.inp} />
          <button onClick={() => editLists(lists.filter((_, j) => j !== i))} className={T.btnLg}>Remove</button></div>)}
          <div><button onClick={() => editLists([...lists, { addr: '', purpose: '' }])} className={T.btnLg}>Add list</button></div></div></div>
      <div className={T.card}><h3 className={T.h3}>Banks and advisors<small className={T.small}>{c.cur}</small></h3><div className="grid gap-2.5">{[...c.banks, ...c.adv].map(r => inp('b_' + r[0], r[0], r[1].startsWith('not set') || r[1].startsWith('Name') ? '' : r[1]))}</div></div>
    </div>}
    <div className={T.seg + ' mt-3.5 items-center gap-3'}>
      <button className={T.segBtn(true)} onClick={() => void save()} disabled={busy}>{busy ? 'Saving…' : 'Save setup'}</button>
      <span className={'text-xs ' + (msg ? 'text-f-bad' : 'text-f-muted')}>{msg ? msg : saved ? (live ? 'Saved in the backend.' : 'Saved in this browser.') : live ? 'Changes are also saved automatically.' : 'Stored in this browser only.'}</span></div>
  </>
}


const ENT_VIEWS: [string, string][] = [['overview', 'Dashboard'], ['tasks', 'Tasks'], ['setup', 'Configuration'], ['payables', 'Payables'], ['receivables', 'Receivables'], ['contracts', 'Contracts'], ['insurance', 'Insurance'], ['hr', 'HR & payroll'], ['opex', 'OPEX'], ['liquidity', 'Liquidity'], ['pnl', 'Profit & Loss'], ['payments', 'Payments'], ['agent', 'Agents']]
const rowsOf = <T extends unknown[]>(a: T[], ent: string) => a.filter(r => ent === 'all' || r[0] === ent)
const curOf = (ent: string) => ent === 'all' ? 'EUR' : CO[ent].cur

function SampleContracts({ ent }: { ent: string }) {
  const cr = rowsOf(CONTRACTS, ent)
  return <><div className={T.kpis}><div className={T.kpi}><b>{cr.length}</b><span>contracts</span></div><div className={T.kpi}><b className={T.tone.warn}>{cr.filter(x => x[7] === 'warn').length}</b><span>deadline within 90 days</span></div><div className={T.kpi}><b className={T.tone.bad}>{cr.filter(x => x[7] === 'bad').length}</b><span>notice date close</span></div></div>
    <Table head={['Company', 'Contract', 'Partner', 'Type', 'Per month', 'Ends', 'Notice', 'Status']} num={[4]} rows={cr.map(x => [CO[x[0]].name, x[1], x[2], x[3], x[4] ? money(x[4], CO[x[0]].cur) : '-', x[5], x[6], <Pill s={x[7]} t={x[7] === 'ok' ? 'ok' : x[7] === 'warn' ? 'soon' : 'act now'} />])} /></>
}
type Contract = { id: string; company: string; title: string; partner?: string; category: string; start_date?: string; end_date?: string; notice_days?: number; notice_date?: string; value?: number; currency?: string; billing_cycle?: string; contact_name?: string; contact_email?: string; contact_phone?: string; owner?: string; drive_url?: string; status: string; notes?: string }
const CCAT: [string, string][] = [['customer', 'Customer contracts'], ['supplier', 'Supplier contracts'], ['subscription', 'Subscriptions'], ['lease', 'Lease and rent'], ['other', 'Other']]
const CYCLES = ['monthly', 'quarterly', 'yearly', 'once']
const emptyC = (cur: string): Partial<Contract> => ({ title: '', partner: '', category: 'supplier', start_date: '', end_date: '', notice_days: 90, value: undefined, currency: cur, billing_cycle: 'monthly', contact_name: '', contact_email: '', contact_phone: '', owner: 'Merve Eser', drive_url: '', notes: '' })

function useAssignees() {
  const [names, setNames] = useState<string[]>(['Merve Eser'])
  useEffect(() => { api<any>('/admin/assignees').then(r => { const n = apiRows<any>(r).map(x => x.name).filter(Boolean); if (n.length) setNames(n) }).catch(() => { /* keep fallback */ }) }, [])
  return names
}

// One task for the topic of the current tab, assigned to an employee. Shows up in the company task list and the calendar.
function ModuleTaskBar({ k, module, label }: { k: string; module: string; label: string }) {
  const names = useAssignees()
  const [t, setT] = useState(''); const [o, setO] = useState(''); const [d, setD] = useState(''); const [msg, setMsg] = useState('')
  const add = () => {
    if (!t.trim()) return
    api('/admin-tasks', { method: 'POST', body: JSON.stringify({ title: t.trim(), company: k, module, assignee_name: o || names[0], due_date: d || null }) })
      .then(() => { setT(''); setD(''); setMsg('Task added for ' + (o || names[0]) + '. You find it under Tasks.') }).catch(e => setMsg((e as Error).message))
  }
  return <div className={T.card + ' mb-3'}><div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
    <input id={'mt-t-' + k + module} autoComplete="off" placeholder={'New task for ' + label + ', for example Create the contract entry'} value={t} onChange={e => setT(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') add() }} className={T.inp} />
    <select id={'mt-o-' + k + module} value={o || names[0]} onChange={e => setO(e.target.value)} className={T.inp}>{names.map(n => <option key={n} value={n}>{n}</option>)}</select>
    <input id={'mt-d-' + k + module} type="date" value={d} onChange={e => setD(e.target.value)} className={T.inp} />
    <button className={T.primary} onClick={add}>Add task</button></div>
    {msg && <div className={T.muted + ' mt-1.5'}>{msg}</div>}</div>
}

function LiveContracts({ ent, rows, reload }: { ent: string; rows: Contract[]; reload: () => void }) {
  const cur = CO[ent].cur; const names = useAssignees(); const today = todayIso()
  const [q, setQ] = useState(''); const [cat, setCat] = useState(''); const [st, setSt] = useState('active')
  const [sort, setSort] = useState<{ k: keyof Contract; asc: boolean }>({ k: 'end_date', asc: true })
  const [form, setForm] = useState<(Partial<Contract> & { id?: string }) | null>(null); const [msg, setMsg] = useState('')
  const soon = (c: Contract) => !!c.notice_date && c.status === 'active' && c.notice_date >= today && c.notice_date <= new Date(Date.now() + 90 * 864e5).toISOString().slice(0, 10)
  const late = (c: Contract) => !!c.notice_date && c.status === 'active' && c.notice_date < today
  const list = rows.filter(c => (!cat || c.category === cat) && (!st || c.status === st) && (!q || [c.title, c.partner, c.contact_name, c.owner].join(' ').toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => { const x = String(a[sort.k] ?? ''), y = String(b[sort.k] ?? ''); return (x === '' ? 1 : y === '' ? -1 : x.localeCompare(y, undefined, { numeric: true })) * (sort.asc ? 1 : -1) })
  const save = () => {
    if (!form?.title?.trim()) { setMsg('Title is required.'); return }
    const body = { ...form, company: ent, value: form.value === undefined || (form.value as unknown) === '' ? null : Number(form.value), notice_days: form.notice_days === undefined ? null : Number(form.notice_days), start_date: form.start_date || null, end_date: form.end_date || null }
    delete (body as any).notice_date
    api(form.id ? '/contracts/' + form.id : '/contracts', { method: form.id ? 'PATCH' : 'POST', body: JSON.stringify(body) }).then(() => { setForm(null); setMsg(''); reload() }).catch(e => setMsg((e as Error).message))
  }
  const patch = (c: Contract, b: Partial<Contract>) => api('/contracts/' + c.id, { method: 'PATCH', body: JSON.stringify(b) }).then(reload).catch(e => setMsg((e as Error).message))
  const th = (k: keyof Contract, l: string, right = false) => <th key={k} className={T.th + (right ? ' ' + T.n : '') + ' cursor-pointer select-none'} onClick={() => setSort(s => ({ k, asc: s.k === k ? !s.asc : true }))} aria-sort={sort.k === k ? (sort.asc ? 'ascending' : 'descending') : 'none'}>{l}{sort.k === k ? (sort.asc ? ' ▲' : ' ▼') : ''}</th>
  const f = (k: keyof Contract, l: string, type = 'text') => <label className="grid gap-1"><span className={T.muted}>{l}</span><input id={'ct-' + ent + '-' + k} autoComplete="off" type={type} value={String((form as any)?.[k] ?? '')} onChange={e => setForm({ ...form, [k]: e.target.value })} className={T.inp} /></label>
  return <>
    <div className={T.kpis}>
      <div className={T.kpi}><b>{rows.filter(c => c.status === 'active').length}</b><span>active contracts</span></div>
      <div className={T.kpi}><b className={T.tone.warn}>{rows.filter(soon).length}</b><span>notice date within 90 days</span></div>
      <div className={T.kpi}><b className={T.tone.bad}>{rows.filter(late).length}</b><span>notice date passed</span></div></div>
    <div className={T.card}>
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <input id={'ct-q-' + ent} autoComplete="off" placeholder="Search contract, partner, contact" value={q} onChange={e => setQ(e.target.value)} className={T.inp + ' min-w-[220px] flex-1'} />
        <select id={'ct-cat-' + ent} value={cat} onChange={e => setCat(e.target.value)} className={T.inp}><option value="">All categories</option>{CCAT.map(c => <option key={c[0]} value={c[0]}>{c[1]}</option>)}</select>
        <select id={'ct-st-' + ent} value={st} onChange={e => setSt(e.target.value)} className={T.inp}><option value="active">Active</option><option value="ended">Ended</option><option value="archived">Archived</option><option value="">All</option></select>
        <button className={T.primary} onClick={() => { setForm(emptyC(cur)); setMsg('') }}>Add contract</button></div>
      {msg && !form && <div className={T.muted + ' mb-2'}>{msg}</div>}
      {form && <div className="border border-f-line rounded-lg p-3 mb-3 bg-f-bg"><div className="font-semibold mb-2">{form.id ? 'Edit contract' : 'New contract'}</div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {f('title', 'Contract')}{f('partner', 'Partner')}
          <label className="grid gap-1"><span className={T.muted}>Category</span><select id={'ct-' + ent + '-category'} value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className={T.inp}>{CCAT.map(c => <option key={c[0]} value={c[0]}>{c[1]}</option>)}</select></label>
          {f('start_date', 'Start', 'date')}{f('end_date', 'End', 'date')}{f('notice_days', 'Notice period in days', 'number')}
          {f('value', 'Value per billing cycle', 'number')}{f('currency', 'Currency')}
          <label className="grid gap-1"><span className={T.muted}>Billing cycle</span><select id={'ct-' + ent + '-billing_cycle'} value={form.billing_cycle} onChange={e => setForm({ ...form, billing_cycle: e.target.value })} className={T.inp}>{CYCLES.map(c => <option key={c} value={c}>{c}</option>)}</select></label>
          {f('contact_name', 'Contact person')}{f('contact_email', 'Contact email', 'email')}{f('contact_phone', 'Contact phone')}
          <label className="grid gap-1"><span className={T.muted}>Responsible</span><select id={'ct-' + ent + '-owner'} value={form.owner} onChange={e => setForm({ ...form, owner: e.target.value })} className={T.inp}>{names.map(n => <option key={n} value={n}>{n}</option>)}</select></label>
          {f('drive_url', 'Document link (Drive folder Contracts of this company)', 'url')}</div>
        <label className="grid gap-1 mt-2.5"><span className={T.muted}>Notes</span><textarea id={'ct-' + ent + '-notes'} rows={2} value={form.notes || ''} onChange={e => setForm({ ...form, notes: e.target.value })} className={T.inp + ' resize-y'} /></label>
        <div className="flex flex-wrap items-center gap-2 mt-2.5"><button className={T.primary} onClick={save}>Save contract</button><button className={T.btnLg} onClick={() => { setForm(null); setMsg('') }}>Cancel</button>{msg && <span className="text-xs text-f-bad">{msg}</span>}</div></div>}
      <div className="overflow-x-auto"><table className={T.table}><thead><tr>{th('title', 'Contract')}{th('partner', 'Partner')}{th('category', 'Category')}{th('value', 'Value', true)}{th('end_date', 'Ends')}{th('notice_date', 'Notice by')}{th('contact_name', 'Contact')}{th('owner', 'Responsible')}<th className={T.th}>Document</th><th className={T.th}></th></tr></thead>
        <tbody>{list.map(c => <tr key={c.id}>
          <td className={T.td}>{c.title}</td><td className={T.td}>{c.partner || '-'}</td>
          <td className={T.td}><select aria-label={'Category of ' + c.title} id={'ct-row-cat-' + c.id} value={c.category} onChange={e => void patch(c, { category: e.target.value })} className={T.inp + ' !min-h-0 !py-0.5 text-xs'}>{CCAT.map(x => <option key={x[0]} value={x[0]}>{x[1]}</option>)}</select></td>
          <td className={T.td + ' ' + T.n}>{c.value != null ? money(Number(c.value), c.currency || cur) + (c.billing_cycle ? ' / ' + c.billing_cycle : '') : '-'}</td>
          <td className={T.td}>{c.end_date ? de(c.end_date) : 'open'}</td>
          <td className={T.td}>{c.notice_date ? <Pill s={late(c) ? 'bad' : soon(c) ? 'warn' : 'ok'} t={de(c.notice_date)} /> : '-'}</td>
          <td className={T.td}>{c.contact_name || '-'}{c.contact_email ? <div className={T.muted}>{c.contact_email}</div> : null}</td>
          <td className={T.td}>{c.owner || '-'}</td>
          <td className={T.td}>{c.drive_url ? <a className="underline text-f-accent" href={c.drive_url} target="_blank" rel="noreferrer">Open</a> : '-'}</td>
          <td className={T.td}><button className={T.btn} onClick={() => { setForm({ ...c }); setMsg('') }}>Edit</button> <button className={T.btn} onClick={() => { if (c.status === 'active') void patch(c, { status: 'archived' }); else void patch(c, { status: 'active' }) }}>{c.status === 'active' ? 'Archive' : 'Restore'}</button></td></tr>)}
          {!list.length && <tr><td className={T.td} colSpan={10}>No contracts for this filter. Add the first one with "Add contract".</td></tr>}</tbody></table></div></div>
  </>
}

function ContractsView({ ent }: { ent: string }) {
  const [rows, setRows] = useState<Contract[] | null>(null); const [n, setN] = useState(0)
  useEffect(() => {
    if (ent === 'all') return
    api<any>('/contracts?company=' + encodeURIComponent(ent)).then(r => setRows(apiRows<Contract>(r))).catch(() => setRows(null))
  }, [ent, n])
  if (ent !== 'all' && rows) return <LiveContracts ent={ent} rows={rows} reload={() => setN(x => x + 1)} />
  return <SampleContracts ent={ent} />
}

const InsuranceView = ({ ent }: { ent: string }) => <Table head={['Company', 'Cover', 'Insurer', 'Policy', 'Premium per year', 'Renews', 'Sum insured']} num={[4]} rows={rowsOf(INSURANCE, ent).map(x => [CO[x[0]].name, x[1], x[2], x[3], x[4] ? money(x[4], CO[x[0]].cur) : '-', x[5], x[6]])} />
const HrView = ({ ent }: { ent: string }) => <Table head={['Company', 'Employees', 'Payroll run', 'Gross payroll per month', 'Social security', 'Contracts']} num={[1, 3]} rows={rowsOf(HR, ent).map(x => [CO[x[0]].name, x[1], x[2], x[3], x[4], x[5]])} />
function OpexView({ ent }: { ent: string }) {
  const keys = ent === 'all' ? KEYS : [ent]
  const all = keys.flatMap(k => (OPEX[k] || []).map(r => [k, ...r] as [string, string, string, number, string, string]))
  const cur = curOf(ent); const sum = all.reduce((a, r) => a + r[3], 0)
  return <><div className={T.kpis}><div className={T.kpi}><b>{money(sum, cur)}</b><span>per month{ent === 'all' ? ' (amounts as booked, not converted)' : ''}</span></div><div className={T.kpi}><b>{money(sum * 12, cur)}</b><span>per year</span></div><div className={T.kpi}><b>{all.length}</b><span>cost items</span></div></div>
    <Table head={['Company', 'Item', 'Type', 'Amount', 'Cycle', 'Ends or renews']} num={[3]} rows={all.map(r => [CO[r[0]].name, r[1], r[2], money(r[3], CO[r[0]].cur), r[4], r[5]])} /></>
}
function LiquidityView({ ent }: { ent: string }) {
  const m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']; const v = [42, 31, 18, -6, 12, 27]
  if (ent === 'all') return <><div className={T.kpis}><div className={T.kpi}><b>EUR 42k</b><span>cash today, all entities (sample)</span></div><div className={T.kpi}><b className={T.tone.bad}>EUR -6k</b><span>lowest point, April</span></div><div className={T.kpi}><b>EUR 27k</b><span>end of June</span></div></div>
    <div className={T.card}><h3 className={T.h3}>Cash position, group<small className={T.small}>EUR thousand, entities added up</small></h3><div className="flex items-end gap-1 sm:gap-2.5 h-[170px] pt-2">{v.map((x, i) => <div className="flex-1 min-w-0 flex flex-col items-center justify-end gap-1 h-full text-[11px] text-f-muted" key={i}><span>{x}</span><i className={'block w-full max-w-11 rounded-t-sm ' + (x < 0 ? 'bg-f-bad' : 'bg-f-accent')} style={{ height: Math.max(4, Math.abs(x) / 45 * 130) }} /><span>{m[i]}</span></div>)}</div></div></>
  const c = CO[ent]; const pays = PAY[ent] || []; const tot = pays.reduce((a, x) => a + x[2], 0)
  return <><div className={T.kpis}><div className={T.kpi}><b>{money(12000, c.cur)}</b><span>balance today (sample)</span></div><div className={T.kpi}><b>{money(tot, c.cur)}</b><span>open payables</span></div><div className={T.kpi}><b>{money(12000 - tot, c.cur)}</b><span>after payment</span></div></div>
    <div className={T.card}><h3 className={T.h3}>Weekly outlook<small className={T.small}>sample</small></h3><div className="flex items-end gap-1 sm:gap-2.5 h-[170px] pt-2">{[8, 6, -2, 4, 9, 7].map((x, i) => <div className="flex-1 min-w-0 flex flex-col items-center justify-end gap-1 h-full text-[11px] text-f-muted" key={i}><span>{x}</span><i className={'block w-full max-w-11 rounded-t-sm ' + (x < 0 ? 'bg-f-bad' : 'bg-f-accent')} style={{ height: Math.max(4, Math.abs(x) * 12) }} /><span>W{i + 1}</span></div>)}</div></div></>
}
function PnlView({ ent }: { ent: string }) {
  const pl: [string, number, boolean][] = [['Revenue', 520, false], ['Cost of delivery (trainers)', -310, false], ['Gross profit', 210, true], ['Personnel', -95, false], ['OPEX', -48, false], ['Operating result', 67, true]]
  return <div className={T.card}><h3 className={T.h3}>{ent === 'all' ? 'Group, quarter' : CO[ent].name + ', quarter'}<small className={T.small}>thousand, sample figures</small></h3><div className="overflow-x-auto"><table className={T.table}><thead><tr><th className={T.th}>Line</th><th className={T.th + ' ' + T.n}>Amount</th></tr></thead><tbody>{pl.map(x => <tr key={x[0]}><td className={T.td}>{x[2] ? <b>{x[0]}</b> : x[0]}</td><td className={T.td + ' ' + T.n}>{x[2] ? <b>{x[1]}</b> : x[1]}</td></tr>)}</tbody></table></div></div>
}


type Task = { id: string; t: string; owner: string; due: string; status: 'draft' | 'assigned' | 'active' | 'done'; mail: string; manual: boolean; ai?: string; aiTitle?: string; desc?: string; so?: number | null }
type PostItem = { id: string; from: string; subject: string; cat: string; date: string; summary: string; deadline: string }
const TKEY = (k: string) => 'npch_admin_tasks_' + k
const todayIso = () => new Date().toISOString().slice(0, 10)
const de = (d: string) => d ? d.slice(8, 10) + '.' + d.slice(5, 7) + '.' + d.slice(2, 4) : '-'
function postFor(k: string): PostItem[] {
  if (k === 'switzerland') return CH_SAMPLE.mails.map(m => ({ id: m.id, from: m.from, subject: m.subject, cat: m.cat, date: m.received.slice(0, 10), summary: m.wants, deadline: m.deadline || '' }))
  return (MAILS[k] || []).map((m, i) => ({ id: k + i, from: m[0], subject: m[1], cat: m[2].toLowerCase(), date: todayIso(), summary: m[1], deadline: m[3] }))
}
function seedTasks(k: string): Task[] {
  if (k === 'switzerland') return CH_SAMPLE.actions.map(a => ({ id: a.id, t: a.t, owner: a.owner, due: a.due, status: a.done ? 'done' : 'assigned', mail: a.mail, manual: false }))
  return (MAILS[k] || []).filter(m => m[4] === 'todo').map((m, i) => ({ id: k + 't' + i, t: 'Handle: ' + m[1], owner: 'Finance', due: m[3] || todayIso(), status: 'assigned' as const, mail: k + (MAILS[k] || []).indexOf(m), manual: false }))
}
function loadTasks(k: string): Task[] { try { const r = localStorage.getItem(TKEY(k)); if (r) return JSON.parse(r) } catch { /* ignore */ } return seedTasks(k) }

const B2F: Record<string, Task['status']> = { draft: 'draft', open: 'assigned', assigned: 'assigned', in_progress: 'active', active: 'active', done: 'done' }
// legacy backend values until the backend status model (draft/assigned/active/done) is deployed; it accepts both
const F2B: Record<Task['status'], string> = { draft: 'draft', assigned: 'open', active: 'in_progress', done: 'done' }
function TaskCalendar({ tasks }: { tasks: Task[] }) {
  const [m, setM] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1) })
  const first = new Date(m.getFullYear(), m.getMonth(), 1)
  const offset = (first.getDay() + 6) % 7
  const days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate()
  const cells: (number | null)[] = [...Array(offset).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
  while (cells.length % 7) cells.push(null)
  const iso = (d: number) => m.getFullYear() + '-' + String(m.getMonth() + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0')
  const today = todayIso()
  const noDue = tasks.filter(x => !x.due && x.status !== 'done')
  const tone = (x: Task) => x.status === 'done' ? 'bg-emerald-500/15 text-emerald-300 line-through' : x.due < today ? 'bg-red-500/20 text-red-300' : x.status === 'active' ? 'bg-sky-500/20 text-sky-200' : 'bg-amber-500/15 text-amber-200'
  return <div>
    <div className="flex items-center gap-2 mb-2">
      <button className={T.btn} aria-label="Previous month" onClick={() => setM(new Date(m.getFullYear(), m.getMonth() - 1, 1))}>←</button>
      <b className="min-w-[150px] text-center">{m.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</b>
      <button className={T.btn} aria-label="Next month" onClick={() => setM(new Date(m.getFullYear(), m.getMonth() + 1, 1))}>→</button>
      <button className={T.btn} onClick={() => { const d = new Date(); setM(new Date(d.getFullYear(), d.getMonth(), 1)) }}>Today</button></div>
    <div className="overflow-x-auto"><div className="grid min-w-[700px] grid-cols-7 gap-px bg-f-line border border-f-line rounded-lg overflow-hidden">
      {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(w => <div key={w} className="bg-f-bg p-1.5 text-xs font-semibold text-f-muted">{w}</div>)}
      {cells.map((d, i) => <div key={i} className={'bg-f-surface min-h-[92px] p-1.5 min-w-0 ' + (d && iso(d) === today ? 'ring-1 ring-inset ring-sky-400' : '')}>
        {d && <div className="text-xs text-f-muted mb-1">{d}</div>}
        {d && tasks.filter(x => x.due === iso(d)).map(x => <div key={x.id} title={x.t + ' · ' + x.owner} className={'mb-1 rounded px-1.5 py-0.5 text-xs break-words ' + tone(x)}>{x.t}</div>)}
      </div>)}
    </div></div>
    {noDue.length > 0 && <div className={T.muted + ' mt-2'}>No due date: {noDue.map(x => x.t).join(' · ')}</div>}
  </div>
}

function TasksView({ k, viewAs = '' }: { k: string; viewAs?: string }) {
  const post = postFor(k); const [tasks, setTasks] = useState<Task[]>(() => loadTasks(k))
  const [live, setLive] = useState(false); const [note, setNote] = useState(''); const [vw, setVw] = useState<'board' | 'calendar'>('board')
  const OKEY = 'npch_task_order_' + k
  const [order, setOrder] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem(OKEY) || '[]') } catch { return [] } })
  const [drag, setDrag] = useState('')
  const saveOrder = (o: string[], col?: Task['status']) => {
    if (live && col) {
      setTasks(l => l.map(x => { const i = o.indexOf(x.id); return x.status === col && i >= 0 ? { ...x, so: i } : x }))
      api('/admin-tasks/order', { method: 'PUT', body: JSON.stringify({ company: k, status: F2B[col], ids: o.filter(id => tasks.find(x => x.id === id)) }) }).catch(e => setNote((e as Error).message))
      return
    }
    setOrder(o); try { localStorage.setItem(OKEY, JSON.stringify(o)) } catch { /* storage unavailable */ }
  }
  const rank = (id: string) => { if (live) { const so = tasks.find(x => x.id === id)?.so; return so == null ? 1e6 : so } const i = order.indexOf(id); return i < 0 ? 1e6 : i }
  const colTasks = (s: Task['status']) => tasks.filter(x => x.status === s).sort((a, b) => rank(a.id) - rank(b.id) || (a.due || '9').localeCompare(b.due || '9'))
  // drop dragged task into column `s` before task `before` (or at the end); order = top is highest priority
  const drop = (s: Task['status'], before?: string) => {
    if (!drag || drag === before) { setDrag(''); return }
    const t = tasks.find(x => x.id === drag); if (!t) { setDrag(''); return }
    const ids = colTasks(s).map(x => x.id).filter(i => i !== drag)
    const at = before ? ids.indexOf(before) : -1
    if (at < 0) ids.push(drag); else ids.splice(at, 0, drag)
    const rest = order.filter(i => !ids.includes(i))
    saveOrder(live ? ids : [...ids, ...rest], live ? s : undefined)
    if (t.status !== s) move(drag, s)
    setDrag('')
  }
  const nudge = (s: Task['status'], id: string, d: -1 | 1) => {
    const ids = colTasks(s).map(x => x.id); const i = ids.indexOf(id); const j = i + d
    if (j < 0 || j >= ids.length) return
    ;[ids[i], ids[j]] = [ids[j], ids[i]]
    saveOrder([...ids, ...(live ? [] : order.filter(o => !ids.includes(o)))], s)
  }
  const [nt, setNt] = useState({ t: '', owner: 'Merve Eser', due: '', ai: '' })
  const aiOpts = Array.from(new Map(tasks.filter(x => x.ai).map(x => [x.ai as string, x.aiTitle || x.t])).entries())
  useEffect(() => {
    let off = false
    api('/admin-tasks?company=' + encodeURIComponent(k) + (viewAs ? '&as_user=' + encodeURIComponent(viewAs) : '')).then(r => {
      if (off) return
      setTasks(apiRows<any>(r).map((x: any) => ({ id: String(x.id), t: x.title, owner: x.assignee_name || '', due: x.due_date || '', status: B2F[x.status] || 'assigned', mail: x.source_ref || '', manual: x.origin === 'manual', ai: x.linked_action_item_id || x.action_item_id || '', aiTitle: x.action_item_title || '', desc: x.description || '', so: x.sort_order ?? null })))
      setLive(true); setNote('')
    }).catch(e => { if (!off) { setLive(false); setNote('Saved in this browser only: ' + (e as Error).message) } })
    return () => { off = true }
  }, [k, viewAs])
  const save = (l: Task[]) => { setTasks(l); if (!live) { try { localStorage.setItem(TKEY(k), JSON.stringify(l)) } catch { /* storage unavailable */ } } }
  const fail = (e: unknown) => setNote((e as Error).message)
  const [confirm, setConfirm] = useState<{ id: string; comment: string } | null>(null)
  const doMove = (id: string, status: Task['status'], comment = '') => {
    const cur = tasks.find(x => x.id === id)
    const line = comment.trim() ? 'Done ' + todayIso() + ': ' + comment.trim() : ''
    const desc = line ? [cur?.desc, line].filter(Boolean).join('\n') : undefined
    save(tasks.map(x => x.id === id ? { ...x, status, ...(desc !== undefined ? { desc } : {}) } : x))
    if (live) api('/admin-tasks/' + id, { method: 'PATCH', body: JSON.stringify({ status: F2B[status], ...(desc !== undefined ? { description: desc } : {}) }) }).catch(fail)
  }
  // moving a task to Done always asks for a confirmation with a comment
  const move = (id: string, status: Task['status']) => { if (status === 'done' && tasks.find(x => x.id === id)?.status !== 'done') setConfirm({ id, comment: '' }); else doMove(id, status) }
  const add = () => {
    if (!nt.t.trim()) return
    const body = { title: nt.t.trim(), company: k, assignee_name: nt.owner.trim() || 'Merve Eser', due_date: nt.due || null, ...(nt.ai ? { action_item_id: nt.ai } : {}) }
    if (live) { api<any>('/admin-tasks', { method: 'POST', body: JSON.stringify(body) }).then(x => setTasks(l => [{ id: String(x.id), t: x.title, owner: x.assignee_name || '', due: x.due_date || '', status: 'assigned', mail: '', manual: true, ai: x.linked_action_item_id || x.action_item_id || nt.ai, aiTitle: x.action_item_title || (aiOpts.find(o => o[0] === nt.ai)?.[1] ?? '') }, ...l])).catch(fail) }
    else save([{ id: 'n' + Date.now(), t: body.title, owner: body.assignee_name, due: nt.due, status: 'assigned', mail: '', manual: true }, ...tasks])
    setNt({ t: '', owner: nt.owner, due: '', ai: nt.ai })
  }
    const cols: [Task['status'], string, string][] = [['assigned', 'Assigned', 'warn'], ['active', 'Active', ''], ['done', 'Done', 'ok']]
  const ct = confirm ? tasks.find(x => x.id === confirm.id) : undefined
  return <>
    {confirm && ct && <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="bg-f-surface border border-f-line rounded-[10px] p-4 w-[min(440px,100%)] text-f-ink">
        <div className="font-semibold mb-1.5">Mark as done?</div>
        <div className="break-words mb-2">{ct.t}</div>
        <textarea id={'done-comment-' + k} autoComplete="off" autoFocus rows={3} placeholder="Comment, for example Paid on 15.12. via e-banking" value={confirm.comment} onChange={e => setConfirm({ ...confirm, comment: e.target.value })} className={T.inp + ' w-full resize-y'} />
        <div className="flex justify-end gap-2 mt-2.5">
          <button className={T.btn} onClick={() => setConfirm(null)}>Cancel</button>
          <button className={T.primarySm} onClick={() => { doMove(confirm.id, 'done', confirm.comment); setConfirm(null) }}>OK</button></div></div></div>}
    <div className={T.kpis}>
      <div className={T.kpi}><b>{post.length}</b><span>post received</span></div>
      {cols.map(c => <div className={T.kpi} key={c[0]}><b className={T.tone[c[2]]}>{tasks.filter(x => x.status === c[0]).length}</b><span>tasks {c[1].toLowerCase()}</span></div>)}
    </div>
    <div className={T.grid + ' items-start grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))]'}>
      <div className={T.card + ' col-span-full'}><h3 className={T.h3}>All tasks<small className={T.small}>actions from post and tasks defined by hand{live ? '' : ' (not connected to the backend)'}</small></h3>
        {note && <div className={T.muted + ' mb-2'}>{note}</div>}
        <div className="grid grid-cols-1 gap-2 mb-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.4fr)_auto]">
          <input autoComplete="off" id={'nt-t-' + k} placeholder="New task, for example Compare accident insurance offers" value={nt.t} onChange={e => setNt({ ...nt, t: e.target.value })} onKeyDown={e => e.key === 'Enter' && add()} className={T.inp} />
          <input autoComplete="off" id={'nt-o-' + k} list="fad-owners" placeholder="Owner" value={nt.owner} onChange={e => setNt({ ...nt, owner: e.target.value })} className={T.inp} />
          <input autoComplete="off" id={'nt-d-' + k} type="date" value={nt.due} onChange={e => setNt({ ...nt, due: e.target.value })} className={T.inp} />
          <select id={'nt-a-' + k} value={nt.ai} onChange={e => setNt({ ...nt, ai: e.target.value })} className={T.inp}><option value="">No action item</option>{aiOpts.map(o => <option key={o[0]} value={o[0]}>{o[1]}</option>)}</select>
          <button className={T.primary} onClick={add}>Add task</button>
          <datalist id="fad-owners"><option value="Merve Eser" /><option value="Christian" /><option value="Finance" /><option value="Admin assistant" /><option value="HR" /></datalist></div>
        <div className="flex gap-2 mb-3"><button className={vw === 'board' ? T.primarySm : T.btn} onClick={() => setVw('board')}>Board</button><button className={vw === 'calendar' ? T.primarySm : T.btn} onClick={() => setVw('calendar')}>Calendar</button></div>
        {vw === 'calendar' && <TaskCalendar tasks={tasks} />}
        {vw === 'board' && <div className={T.grid + ' grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))]'}>
          {cols.map(c => <div key={c[0]} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); drop(c[0]) }} className="bg-f-bg border border-f-line rounded-lg p-2.5 min-w-0 min-h-[120px]">
            <div className="font-semibold mb-2">{c[1]} <span className="text-f-muted font-normal">{tasks.filter(x => x.status === c[0]).length}</span></div>
            {colTasks(c[0]).map((x, i, arr) => <Fragment key={x.id}>
              {x.ai && (i === 0 || arr[i - 1].ai !== x.ai) && <div className="text-xs font-semibold text-f-muted mt-1 mb-1.5 break-words">Action item: {x.aiTitle || x.t}</div>}
              <div draggable onDragStart={() => setDrag(x.id)} onDragEnd={() => setDrag('')} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); e.stopPropagation(); drop(c[0], x.id) }} className={'bg-f-surface border border-f-line rounded-md p-2 mb-2 cursor-grab ' + (drag === x.id ? 'opacity-50' : '')}>
              <div className="break-words">{x.t}</div>
              <div className={T.muted + ' my-1'}>{x.owner} · due {de(x.due)}{x.manual ? ' · added by hand' : ''}</div>
              {x.desc && <div className={T.muted + ' break-words whitespace-pre-line mb-1'}>{x.desc}</div>}
              <div className="flex flex-wrap gap-1.5">
                <button className={T.btn} aria-label="Higher priority" disabled={i === 0} onClick={() => nudge(c[0], x.id, -1)}>↑</button>
                <button className={T.btn} aria-label="Lower priority" disabled={i === arr.length - 1} onClick={() => nudge(c[0], x.id, 1)}>↓</button>
                {(x.status === 'active' || x.status === 'done') && <button className={T.btn} onClick={() => move(x.id, x.status === 'done' ? 'active' : 'assigned')}>Back</button>}
                {x.status === 'draft' && <button className={T.btn} onClick={() => move(x.id, 'assigned')}>Release</button>}
                {(x.status === 'assigned' || x.status === 'active') && <button className={T.btn} onClick={() => move(x.id, x.status === 'assigned' ? 'active' : 'done')}>{x.status === 'assigned' ? 'Start' : 'Done'}</button>}
                {x.manual && !live && <button className={T.btn} onClick={() => save(tasks.filter(y => y.id !== x.id))}>Delete</button>}</div></div></Fragment>)}
          </div>)}
        </div>}
      </div>
    </div>
  </>
}

type Rec = { id: string; company: string; customer?: string; invoice_no?: string; issue_date?: string; due_date?: string; net?: number; vat_rate?: number; gross?: number; currency?: string; status: string; paid_amount?: number; order_ref?: string; owner?: string; drive_url?: string }
type Cand = { message_id?: string; id?: string; subject?: string; from?: string; date?: string }
type Sug = { found?: boolean; direction?: string; partner?: string; invoice_no?: string; issue_date?: string; due_date?: string; net?: number; vat_rate?: number; gross?: number; currency?: string; confidence?: number }

// Invoices found in the inbox: suggestion first, booking only after a person confirms.
function InvoiceInbox({ ent, onBooked }: { ent: string; onBooked: () => void }) {
  const [c, setC] = useState<Cand[] | null>(null); const [sug, setSug] = useState<Record<string, Sug>>({}); const [msg, setMsg] = useState(''); const [n, setN] = useState(0)
  useEffect(() => { api<any>('/ch/mails/invoice-candidates?company=' + encodeURIComponent(ent)).then(r => setC(apiRows<Cand>(r))).catch(() => setC(null)) }, [ent, n])
  if (c === null) return <div className={T.card + ' mb-3'}><b>Invoices in the inbox</b><div className={T.muted + ' mt-1'}>Reading invoices from the inbox is not live yet (ticket BE-173). Until then add them by hand.</div></div>
  const mid = (x: Cand) => String(x.message_id || x.id)
  const extract = (x: Cand) => api<Sug>('/ch/mails/' + encodeURIComponent(mid(x)) + '/extract-invoice', { method: 'POST' }).then(r => setSug(v => ({ ...v, [mid(x)]: r }))).catch(e => setMsg((e as Error).message))
  const accept = (x: Cand) => api('/ch/mails/' + encodeURIComponent(mid(x)) + '/accept-invoice', { method: 'POST', body: JSON.stringify({ ...sug[mid(x)], company: ent }) }).then(() => { setMsg('Booked.'); setN(v => v + 1); onBooked() }).catch(e => setMsg((e as Error).message))
  return <div className={T.card + ' mb-3'}><b>Invoices found in the inbox</b>{msg && <span className={T.muted + ' ml-2'}>{msg}</span>}
    <div className="grid gap-2 mt-2">{c.length === 0 && <div className={T.muted}>No invoice mails waiting.</div>}
      {c.map(x => { const r = sug[mid(x)]; return <div key={mid(x)} className="flex flex-wrap items-center gap-2 border border-f-line rounded-lg p-2">
        <div className="min-w-0 flex-1"><div className="truncate">{x.subject || '(no subject)'}</div><div className={T.muted}>{x.from}</div>
          {r && (r.found === false ? <div className={T.muted}>No invoice recognised in this mail.</div> : <div className="text-xs mt-1">{r.direction === 'outgoing' ? 'Receivable' : 'Payable'}: {r.partner} · {r.invoice_no} · due {r.due_date ? de(r.due_date) : '-'} · {r.gross != null ? money(Number(r.gross), r.currency || CO[ent].cur) : '-'}{r.confidence != null ? ' · confidence ' + Math.round(r.confidence * 100) + '%' : ''}</div>)}</div>
        {!r && <button className={T.btn} onClick={() => void extract(x)}>Read invoice</button>}
        {r && r.found !== false && <button className={T.primary} onClick={() => void accept(x)}>Confirm and book</button>}</div> })}</div></div>
}

function ReceivablesView({ ent }: { ent: string }) {
  const [rows, setRows] = useState<Rec[] | null>(null); const [n, setN] = useState(0); const [st, setSt] = useState('open'); const [q, setQ] = useState('')
  const [form, setForm] = useState<Partial<Rec> | null>(null); const [msg, setMsg] = useState(''); const cur = CO[ent]?.cur || 'CHF'; const today = todayIso()
  useEffect(() => { api<any>('/ch/receivables?company=' + encodeURIComponent(ent)).then(r => setRows(apiRows<Rec>(r))).catch(() => setRows(null)) }, [ent, n])
  const reload = () => setN(x => x + 1)
  if (rows === null) return <><InvoiceInbox ent={ent} onBooked={reload} /><div className={T.card}><b>Receivables</b><div className={T.muted + ' mt-1'}>Invoices to our customers appear here as soon as the backend ticket BE-172 is live. Open items, due dates and expected payments then feed the liquidity plan.</div></div></>
  const gross = (r: Rec) => Number(r.gross ?? (r.net != null ? Number(r.net) * (1 + Number(r.vat_rate || 0) / 100) : 0))
  const left = (r: Rec) => gross(r) - Number(r.paid_amount || 0)
  const isOpen = (r: Rec) => r.status !== 'paid' && r.status !== 'cancelled'
  const isLate = (r: Rec) => isOpen(r) && !!r.due_date && r.due_date < today
  const open = rows.filter(isOpen); const late = rows.filter(isLate)
  const in14 = open.filter(r => r.due_date && r.due_date >= today && r.due_date <= new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10))
  const sum = (a: Rec[]) => a.reduce((t, r) => t + left(r), 0)
  const list = rows.filter(r => (st === 'open' ? isOpen(r) : st === 'overdue' ? isLate(r) : st === 'paid' ? r.status === 'paid' : true) && (!q || [r.customer, r.invoice_no, r.order_ref].join(' ').toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => String(a.due_date || '9').localeCompare(String(b.due_date || '9')))
  const save = () => {
    if (!form?.invoice_no?.trim()) { setMsg('Invoice number is required.'); return }
    const body = { ...form, company: ent, net: form.net === undefined || (form.net as unknown) === '' ? null : Number(form.net), vat_rate: form.vat_rate === undefined || (form.vat_rate as unknown) === '' ? null : Number(form.vat_rate), issue_date: form.issue_date || null, due_date: form.due_date || null }
    delete (body as any).gross
    api('/ch/receivables', { method: 'POST', body: JSON.stringify(body) }).then(() => { setForm(null); setMsg(''); reload() }).catch(e => setMsg((e as Error).message))
  }
  const pay = (r: Rec) => api('/ch/receivables/' + r.id + '/payment', { method: 'POST', body: JSON.stringify({ amount: left(r), date: today }) }).then(reload).catch(e => setMsg((e as Error).message))
  const f = (k: keyof Rec, l: string, type = 'text') => <label className="grid gap-1"><span className={T.muted}>{l}</span><input id={'rc-' + ent + '-' + k} autoComplete="off" type={type} value={String((form as any)?.[k] ?? '')} onChange={e => setForm({ ...form, [k]: e.target.value })} className={T.inp} /></label>
  return <>
    <div className={T.kpis}>
      <div className={T.kpi}><b>{money(sum(open), cur)}</b><span>open receivables ({open.length})</span></div>
      <div className={T.kpi}><b>{money(sum(in14), cur)}</b><span>due in 14 days ({in14.length})</span></div>
      <div className={T.kpi}><b className={late.length ? T.tone.bad : ''}>{money(sum(late), cur)}</b><span>overdue ({late.length})</span></div></div>
    <InvoiceInbox ent={ent} onBooked={reload} />
    <div className={T.card}>
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <input id={'rc-q-' + ent} autoComplete="off" placeholder="Search customer, invoice, order" value={q} onChange={e => setQ(e.target.value)} className={T.inp + ' min-w-[220px] flex-1'} />
        <select id={'rc-st-' + ent} value={st} onChange={e => setSt(e.target.value)} className={T.inp}><option value="open">Open</option><option value="overdue">Overdue</option><option value="paid">Paid</option><option value="">All</option></select>
        <button className={T.primary} onClick={() => { setForm({ currency: cur, vat_rate: 0 }); setMsg('') }}>Add invoice</button></div>
      {form && <div className="border border-f-line rounded-lg p-3 mb-3 bg-f-bg"><div className="font-semibold mb-2">New receivable</div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">{f('invoice_no', 'Invoice number')}{f('customer', 'Customer')}{f('order_ref', 'Order')}{f('issue_date', 'Invoice date', 'date')}{f('due_date', 'Due date', 'date')}{f('net', 'Net amount', 'number')}{f('vat_rate', 'VAT in percent', 'number')}{f('currency', 'Currency')}</div>
        <div className="flex flex-wrap items-center gap-2 mt-2.5"><button className={T.primary} onClick={save}>Save</button><button className={T.btnLg} onClick={() => { setForm(null); setMsg('') }}>Cancel</button>{msg && <span className="text-xs text-f-bad">{msg}</span>}</div></div>}
      {msg && !form && <div className={T.muted + ' mb-2'}>{msg}</div>}
      <div className="overflow-x-auto"><table className={T.table}><thead><tr>{['Invoice', 'Customer', 'Order', 'Due', 'Gross', 'Open', 'Status', ''].map((h, i) => <th key={h + i} className={T.th + (i === 4 || i === 5 ? ' ' + T.n : '')}>{h}</th>)}</tr></thead>
        <tbody>{list.map(r => <tr key={r.id}><td className={T.td}>{r.invoice_no}</td><td className={T.td}>{r.customer || '-'}</td><td className={T.td}>{r.order_ref || '-'}</td><td className={T.td}>{r.due_date ? de(r.due_date) : '-'}</td>
          <td className={T.td + ' ' + T.n}>{money(gross(r), r.currency || cur)}</td><td className={T.td + ' ' + T.n}>{money(left(r), r.currency || cur)}</td>
          <td className={T.td}><Pill s={r.status === 'paid' ? 'ok' : isLate(r) ? 'bad' : 'warn'} t={isLate(r) ? 'overdue' : r.status} /></td>
          <td className={T.td}>{isOpen(r) && <button className={T.btn} onClick={() => void pay(r)}>Mark paid</button>}</td></tr>)}
          {!list.length && <tr><td className={T.td} colSpan={8}>No invoices for this filter.</td></tr>}</tbody></table></div></div></>
}

const MODULE_LABELS: Record<string, string> = { contracts: 'contracts', insurance: 'insurance', hr: 'HR and payroll', opex: 'OPEX', pnl: 'profit and loss', liquidity: 'liquidity', payments: 'payments', payables: 'payables', receivables: 'receivables' }
function Entity({ k, v, setV }: { k: string; v: string; setV: (v: string) => void }) {
  const c = CO[k]
  const views = ENT_VIEWS
  const [legalLive, setLegalLive] = useState('')
  const viewAs = getViewAs().user
  useEffect(() => {
    let off = false
    setLegalLive('')
    api<any>('/admin/companies/' + encodeURIComponent(k) + '/settings').then(r => { if (!off && r?.legal_name) setLegalLive(String(r.legal_name)) }).catch(() => { /* keep the placeholder text */ })
    return () => { off = true }
  }, [k])
  return <>
    <Head t={c.name} lead={'Legal entity ' + (legalLive || c.legal) + '. Everything on these tabs belongs to this company only.'} note={k === 'switzerland' ? 'live where available' : 'sample data'} />
    <div className={T.seg}>{views.map(([id, l]) => <button key={id} className={T.segBtn(v === id)} onClick={() => setV(id)}>{l}</button>)}</div>
    {v in MODULE_LABELS && <ModuleTaskBar key={k + v} k={k} module={v} label={MODULE_LABELS[v]} />}
    {v === 'overview' && <SwissAdminHub entity={k} currency={c.cur} view="inbox" hideTabs viewAs={viewAs} />}
    {v === 'tasks' && <TasksView k={k} viewAs={viewAs} />}
    {v === 'setup' && <Setup k={k} />}
    {v === 'payables' && <SwissAdminHub entity={k} currency={c.cur} view="payables" hideTabs />}
    {v === 'receivables' && <ReceivablesView ent={k} />}
    {v === 'liquidity' && <SwissAdminHub entity={k} currency={c.cur} view="liquidity" hideTabs />}
    {v === 'payments' && <SwissAdminHub entity={k} currency={c.cur} view="payments" hideTabs />}
    {v === 'agent' && <SwissAdminHub entity={k} currency={c.cur} view="agent" hideTabs />}
    {v === 'contracts' && <ContractsView ent={k} />}
    {v === 'insurance' && <InsuranceView ent={k} />}
    {v === 'hr' && <HrView ent={k} />}
    {v === 'opex' && <OpexView ent={k} />}
    {v === 'pnl' && <PnlView ent={k} />}
  </>
}

type Kpi = { ok: boolean; drafts: number; inWork: number; done: number; acts: number; overdue: number; open: number; late: number }
// Live key figures per company for the "All companies" board. A company that has no backend data yet shows a dash.
function GroupKpis({ go }: { go: (k: string) => void }) {
  const [data, setData] = useState<Record<string, Kpi>>({})
  useEffect(() => {
    const today = todayIso()
    KEYS.forEach(k => {
      const q = '?company=' + k
      Promise.all([api<any>('/ch/mails' + q), api<any>('/ch/actions' + q), api<any>('/ch/payables' + q)]).then(([m, a, p]) => {
        const mails = apiRows<any>(m), acts = apiRows<any>(a), pays = apiRows<any>(p)
        const openActs = acts.filter(x => !x.done)
        const unpaid = pays.filter(x => x.status !== 'paid')
        const gross = (x: any) => (Number(x.net) || 0) * (1 + (Number(x.vatR) || 0) / 100)
        const empty = !mails.length && !acts.length && !pays.length
        setData(d => ({ ...d, [k]: {
          ok: !empty,
          drafts: mails.filter(x => x.review_state === 'draft').length,
          inWork: mails.filter(x => (x.review_state || 'assigned') === 'assigned').length,
          done: mails.filter(x => x.review_state === 'done' || x.review_state === 'archived').length,
          acts: openActs.length,
          overdue: openActs.filter(x => x.due && x.due < today).length,
          open: Math.round(unpaid.reduce((n, x) => n + gross(x), 0)),
          late: Math.round(unpaid.filter(x => x.due && x.due < today).reduce((n, x) => n + gross(x), 0)),
        } }))
      }).catch(() => setData(d => ({ ...d, [k]: { ok: false, drafts: 0, inWork: 0, done: 0, acts: 0, overdue: 0, open: 0, late: 0 } })))
    })
  }, [])
  const rows = KEYS.map(k => ({ k, d: data[k] }))
  const sum = (f: (d: Kpi) => number) => rows.reduce((n, r) => n + (r.d?.ok ? f(r.d) : 0), 0)
  const dash = (r: { d?: Kpi }, v: number | string) => r.d?.ok ? v : '–'
  return <>
    <div className={T.kpis}>
      <div className={T.kpi}><b className={sum(d => d.drafts) ? T.tone.warn : ''}>{sum(d => d.drafts)}</b><span>post waiting for release</span></div>
      <div className={T.kpi}><b>{sum(d => d.inWork)}</b><span>mails in work</span></div>
      <div className={T.kpi}><b>{sum(d => d.acts)}</b><span>open action items</span></div>
      <div className={T.kpi}><b className={sum(d => d.overdue) ? T.tone.bad : ''}>{sum(d => d.overdue)}</b><span>overdue action items</span></div>
    </div>
    <div className={T.card + ' mt-3'}><h3 className={T.h3}>By company<small className={T.small}>live from the backend. Click a company to open it. Amounts are incl. VAT, in each company's currency, not converted.</small></h3>
      <div className="overflow-x-auto"><table className={T.table}><thead><tr>{['Company', 'Post to release', 'Mails in work', 'Done', 'Open action items', 'Overdue', 'Open payables', 'Overdue payables'].map((h, i) => <th key={h} className={T.th + (i ? ' ' + T.n : '')}>{h}</th>)}</tr></thead>
        <tbody>{rows.map(r => <tr key={r.k}>
          <td className={T.td}><button className={T.btn} onClick={() => go(r.k)}>{CO[r.k].name}</button></td>
          <td className={T.td + ' ' + T.n}>{dash(r, r.d?.drafts ?? 0)}</td><td className={T.td + ' ' + T.n}>{dash(r, r.d?.inWork ?? 0)}</td><td className={T.td + ' ' + T.n}>{dash(r, r.d?.done ?? 0)}</td>
          <td className={T.td + ' ' + T.n}>{dash(r, r.d?.acts ?? 0)}</td><td className={T.td + ' ' + T.n + (r.d?.overdue ? ' ' + T.tone.bad : '')}>{dash(r, r.d?.overdue ?? 0)}</td>
          <td className={T.td + ' ' + T.n}>{dash(r, money(r.d?.open ?? 0, CO[r.k].cur))}</td><td className={T.td + ' ' + T.n + (r.d?.late ? ' ' + T.tone.bad : '')}>{dash(r, money(r.d?.late ?? 0, CO[r.k].cur))}</td></tr>)}</tbody></table></div>
      <div className={T.muted + ' mt-2'}>A dash means the company has no live data in the backend yet.</div></div>
  </>
}

function Group({ v, setV }: { v: string; setV: (v: string) => void }) {
  const nav = useNavigate()
  const views: [string, string][] = [['overview', 'Dashboard'], ['liquidity', 'Liquidity planning'], ['pnl', 'Profit & Loss'], ['contracts', 'Contracts'], ['insurance', 'Insurance'], ['hr', 'HR & payroll'], ['opex', 'OPEX']]
  return <>
    <Head t="Group view" lead="All legal entities side by side. Operations run as one team, the books are kept per legal entity. Amounts stay in each entity's own currency." />
    <div className={T.seg}>{views.map(([id, l]) => <button key={id} className={T.segBtn(v === id)} onClick={() => setV(id)}>{l}</button>)}</div>
    {v === 'overview' && <GroupKpis go={k => nav('/finance-admin/' + k + '/overview')} />}
    {v === 'liquidity' && <LiquidityView ent="all" />}
    {v === 'pnl' && <PnlView ent="all" />}
    {v === 'contracts' && <ContractsView ent="all" />}
    {v === 'insurance' && <InsuranceView ent="all" />}
    {v === 'hr' && <HrView ent="all" />}
    {v === 'opex' && <OpexView ent="all" />}
  </>
}

export default function FinanceAdmin() {
  const { ent = 'germany', view = 'overview' } = useParams(); const nav = useNavigate()
  const known = ent === 'group' || KEYS.includes(ent)
  if (!known) return <div className="grid grid-cols-1 min-h-full text-f-ink text-sm leading-normal"><main className="min-w-0 bg-f-bg rounded-lg p-3 md:px-6 md:pt-5 md:pb-10"><Head t="Unknown company" lead="This company is not set up in this browser. Add it in the Admin Hub first." note="" /></main></div>
  const go = (v: string) => nav('/finance-admin/' + ent + '/' + v)
  const switchTo = (k: string) => nav('/finance-admin/' + k + '/' + (k === 'group' && !['overview', 'liquidity', 'pnl', 'contracts', 'insurance', 'hr', 'opex'].includes(view) ? 'overview' : view))
  return <div className="grid grid-cols-1 min-h-full text-f-ink text-sm leading-normal"><main className="min-w-0 bg-f-bg rounded-lg p-3 md:px-6 md:pt-5 md:pb-10">
    <div className={T.seg + ' border-b border-f-line pb-3'} role="tablist" aria-label="Company">
      <span className="text-f-muted self-center mr-1">Company</span>
      {['group', ...KEYS].map(k => <button key={k} role="tab" aria-selected={ent === k} className={T.segBtn(ent === k)} onClick={() => switchTo(k)}>{k === 'group' ? 'All companies' : CO[k].name}</button>)}<AddCompany /></div>
    {ent === 'group' ? <Group v={view} setV={go} /> : <Entity key={ent} k={ent} v={view} setV={go} />}</main></div>
}

function AddCompany() {
  const nav = useNavigate(); const [open, setOpen] = useState(false); const [nc, setNc] = useState({ name: '', code: '', cur: 'EUR' })
  const add = () => { const name = nc.name.trim(); if (!name) return; const key = 'x-' + (nc.code.trim().toLowerCase() || name.toLowerCase().replace(/[^a-z0-9]+/g, '-')); const list = [...readExtras().filter(e => e.key !== key), { key, name, cur: nc.cur.trim() || 'EUR', code: nc.code.trim() }]; try { localStorage.setItem(EXTRA_KEY, JSON.stringify(list)) } catch { /* storage unavailable */ } registerExtras(list); window.dispatchEvent(new Event('fad-extras')); setOpen(false); setNc({ name: '', code: '', cur: 'EUR' }); nav('/finance-admin/' + key) }
  return <>
    <button onClick={() => setOpen(o => !o)} className={T.segBtn(false) + ' ml-auto'}>+ Add company</button>
    {open && <div className={T.card + ' basis-full max-w-[520px] grid gap-2'}>
      <input autoComplete="off" id="fad-new-name" placeholder="Name, for example NobleProg Georgia" value={nc.name} onChange={e => setNc({ ...nc, name: e.target.value })} className={T.inp} />
      <input autoComplete="off" id="fad-new-code" placeholder="Country code, for example GE" value={nc.code} onChange={e => setNc({ ...nc, code: e.target.value })} className={T.inp} />
      <input autoComplete="off" id="fad-new-cur" placeholder="Currency" value={nc.cur} onChange={e => setNc({ ...nc, cur: e.target.value })} className={T.inp} />
      <div className={T.seg + ' !mb-0'}><button className={T.segBtn(true)} onClick={add}>Create</button></div></div>}
  </>
}

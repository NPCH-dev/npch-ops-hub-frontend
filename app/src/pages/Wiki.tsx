import { useEffect, useMemo, useRef, useState } from 'react'
import { api } from '../lib/api'

type WikiDoc = { version?: string; filename?: string; html: string; updated_at: string }

const theme = () => document.documentElement.getAttribute('data-theme') || 'dark'

// Injected into the wiki document: fits it into the Hub (no second logo bar) and follows the Hub theme.
const FIT = `<style id="hub-fit">.logo,.iso-pill{display:none!important}#hdr{height:46px}#sb{width:240px}</style>
<script>addEventListener('message',function(e){var t=e.data&&e.data.npchTheme;if(t)document.documentElement.setAttribute('data-theme',t)})</script>`

function prepare(html: string, t: string) {
  let h = html.replace(/<html([^>]*)>/i, (_m, a) => `<html${String(a).replace(/\sdata-theme="[^"]*"/, '')} data-theme="${t}">`)
  return /<\/head>/i.test(h) ? h.replace(/<\/head>/i, FIT + '</head>') : FIT + h
}

// Team wiki: written by the process agent to Google Drive, copied daily by n8n into the backend, shown here edge to edge.
export default function Wiki() {
  const [doc, setDoc] = useState<WikiDoc | null>(null)
  const [err, setErr] = useState('')
  const frame = useRef<HTMLIFrameElement>(null)
  const first = useRef(theme())

  useEffect(() => {
    api<WikiDoc>('/wiki').then(setDoc).catch(e => setErr(e?.status === 404 ? 'The wiki has not been published yet. The daily sync from Google Drive creates it.' : 'The wiki could not be loaded.'))
  }, [])

  // theme changes in the Hub are passed on without reloading the wiki
  useEffect(() => {
    const mo = new MutationObserver(() => frame.current?.contentWindow?.postMessage({ npchTheme: theme() }, '*'))
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => mo.disconnect()
  }, [])

  const srcDoc = useMemo(() => (doc ? prepare(doc.html, first.current) : ''), [doc])

  if (err) return <div className="mx-auto mt-16 max-w-md rounded-lg border border-line bg-surface p-6 text-center text-sm text-fg3">{err}</div>
  if (!doc) return <div className="center muted">Loading wiki…</div>
  return (
    <div className="relative h-full w-full">
      <iframe ref={frame} title="Team Wiki" srcDoc={srcDoc} sandbox="allow-scripts allow-popups" style={{ border: 0, width: '100%', height: '100%', display: 'block' }} />
      <div className="pointer-events-none absolute bottom-1 right-3 text-[10px] text-fg3 opacity-70">
        {doc.version ? doc.version + ' · ' : ''}synced {new Date(doc.updated_at).toLocaleDateString('en-GB')}
      </div>
    </div>
  )
}

import { useLocation } from 'react-router-dom'

declare const __BUILD_ID__: string

// Unported modules run the old SPA inside the new shell (same origin, same login token).
export default function LegacyFrame() {
  const page = useLocation().pathname.split('/')[1] || 'cockpit'
  const MAP: Record<string, string> = { servers: 'admin', users: 'users' }
  const src = `legacy.html?embed=1&v=${__BUILD_ID__}#${MAP[page] || page}`
  return <iframe key={page} title={page} src={src} style={{ border: 0, width: '100%', height: '100%', display: 'block' }} />
}

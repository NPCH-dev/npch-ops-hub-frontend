import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import './index.css'
import './tailwind.css'
import App from './App'
import { AuthProvider } from './auth'

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } } })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <HashRouter>
          <App />
        </HashRouter>
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>,
)

// Calculation import: the bookmarklet on the NobleProg backend posts here; forward it into the embedded legacy page.
window.addEventListener('message', (e) => {
  if (e.origin === location.origin && e.data && e.data.type === 'npch-calc-got') { (window as any).__calcDone = true; return }
  if (e.origin !== 'https://sube.nobleprog.com' || !e.data || e.data.type !== 'npch-calc') return
  try { (e.source as Window).postMessage({ type: 'npch-calc-ack' }, e.origin) } catch { /* ignore */ }
  ;(window as any).__calcDone = false
  let n = 0
  const t = setInterval(() => {
    n++
    const f = document.querySelector('iframe') as HTMLIFrameElement | null
    if (f && f.contentWindow) f.contentWindow.postMessage({ type: 'npch-calc-fwd', data: e.data }, location.origin)
    if (n > 600) clearInterval(t)
    if ((window as any).__calcDone) clearInterval(t)
  }, 1000)
})

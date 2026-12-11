import type { ReactNode } from 'react'

export default function Query({ loading, error, children }: { loading: boolean; error: unknown; children: ReactNode }) {
  if (loading) return <div className="muted">Loading…</div>
  if (error) return <div className="error">{(error as Error).message}</div>
  return <>{children}</>
}

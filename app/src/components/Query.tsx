import type { ReactNode } from 'react'

export default function Query({ loading, error, children }: { loading: boolean; error: unknown; children: ReactNode }) {
  if (loading) return <div className="text-fg3">Loading…</div>
  if (error) return <div className="text-bad">{(error as Error).message}</div>
  return <>{children}</>
}

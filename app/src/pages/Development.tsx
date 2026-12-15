import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { Ticket } from '../lib/types'
import { Card, Toolbar } from '../ui'

const COLUMNS = ['backlog', 'todo', 'in_progress', 'review', 'done']

export default function Development() {
  const { data, isLoading, error } = useQuery({ queryKey: ['tickets'], queryFn: () => api<Ticket[]>('/tickets?limit=200') })
  const tickets = data ?? []
  return (
    <div>
      <Toolbar title="Development" />
      {isLoading && <div className="text-fg3">Loading…</div>}
      {error && <div className="text-bad">{(error as Error).message}</div>}
      <div className="grid grid-cols-1 gap-3 items-start sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {COLUMNS.map(col => {
          const items = tickets.filter(t => t.status === col)
          return (
            <section key={col} className="min-w-0">
              <h3 className="mb-2 text-[13px] font-semibold capitalize">{col.replace('_', ' ')} <span className="font-normal text-fg3">({items.length})</span></h3>
              {items.map(t => (
                <Card key={t.id} className="mb-2 p-2.5">
                  <div className="text-xs text-fg3">{t.ticket_id}{t.story_points != null ? ` · ${t.story_points} SP` : ''}</div>
                  <div>{t.title}</div>
                  {t.assigned_agent && <div className="text-xs text-fg3">{t.assigned_agent}</div>}
                </Card>
              ))}
            </section>
          )
        })}
      </div>
    </div>
  )
}

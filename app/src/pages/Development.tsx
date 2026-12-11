import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { Ticket } from '../lib/types'

const COLUMNS = ['backlog', 'todo', 'in_progress', 'review', 'done']

export default function Development() {
  const { data, isLoading, error } = useQuery({ queryKey: ['tickets'], queryFn: () => api<Ticket[]>('/tickets?limit=200') })
  const tickets = data ?? []
  return (
    <div>
      <div className="toolbar"><h2>Development</h2></div>
      {isLoading && <div className="muted">Loading…</div>}
      {error && <div className="error">{(error as Error).message}</div>}
      <div className="board">
        {COLUMNS.map(col => {
          const items = tickets.filter(t => t.status === col)
          return (
            <section key={col} className="column">
              <h3>{col.replace('_', ' ')} <span className="muted">({items.length})</span></h3>
              {items.map(t => (
                <article key={t.id} className="card ticket">
                  <div className="small muted">{t.ticket_id}{t.story_points != null ? ` · ${t.story_points} SP` : ''}</div>
                  <div>{t.title}</div>
                  {t.assigned_agent && <div className="small muted">{t.assigned_agent}</div>}
                </article>
              ))}
            </section>
          )
        })}
      </div>
    </div>
  )
}

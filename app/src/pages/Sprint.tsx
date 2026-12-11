import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import { date, rows } from '../lib/format'
import type { Ticket } from '../lib/types'
import Query from '../components/Query'

type Sprint = { id: string; name: string; number?: number; goal?: string; start_date?: string; end_date?: string }
const COLUMNS = ['todo', 'in_progress', 'review', 'done']

function useTickets() { return useQuery({ queryKey: ['tickets'], queryFn: async () => rows<Ticket>(await api('/tickets?limit=200')) }) }
function usePatch() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ ticketId, body }: { ticketId: string; body: Record<string, unknown> }) => api(`/tickets/${ticketId}`, { method: 'PATCH', body: JSON.stringify(body) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tickets'] }),
  })
}

export function SprintBoard() {
  const t = useTickets(); const patch = usePatch()
  const sprint = useQuery({ queryKey: ['sprint-active'], queryFn: () => api<Sprint>('/sprints/active') })
  const items = (t.data ?? []).filter(x => sprint.data && x.sprint_id === sprint.data.id)
  return (
    <div>
      <div className="toolbar"><h2>Sprint{sprint.data ? ` · ${sprint.data.name}` : ''}</h2>{sprint.data?.end_date && <span className="muted">until {date(sprint.data.end_date)}</span>}</div>
      {sprint.data?.goal && <div className="muted" style={{ marginBottom: 12 }}>{sprint.data.goal}</div>}
      <Query loading={t.isLoading || sprint.isLoading} error={t.error || sprint.error}>
        {patch.error && <div className="error">{(patch.error as Error).message}</div>}
        <div className="board four">{COLUMNS.map(col => {
          const list = items.filter(x => x.status === col)
          return <section key={col} className="column"><h3>{col.replace('_', ' ')} <span className="muted">({list.length})</span></h3>
            {list.map(x => <article key={x.id} className="card ticket"><div className="small muted">{x.ticket_id}{x.story_points != null ? ` · ${x.story_points} SP` : ''}</div><div>{x.title}</div>
              <select value={x.status} onChange={e => patch.mutate({ ticketId: x.ticket_id, body: { status: e.target.value } })}>{COLUMNS.map(c => <option key={c} value={c}>{c.replace('_', ' ')}</option>)}</select></article>)}
          </section>
        })}</div>
      </Query>
    </div>
  )
}

export function Backlog() {
  const t = useTickets(); const patch = usePatch()
  const [view, setView] = useState<'backlog' | 'archived' | 'trash'>('backlog')
  const sprints = useQuery({ queryKey: ['sprints'], queryFn: async () => rows<Sprint>(await api('/sprints/?limit=50')) })
  const qc = useQueryClient()
  const del = useMutation({ mutationFn: (id: string) => api(`/tickets/${id}`, { method: 'DELETE' }), onSuccess: () => qc.invalidateQueries({ queryKey: ['tickets'] }) })
  const list = (t.data ?? []).filter(x => x.status === view)
  return (
    <div>
      <div className="toolbar"><h2>Backlog</h2><div className="tabs">{(['backlog', 'archived', 'trash'] as const).map(v => <button key={v} className={v === view ? 'active' : ''} onClick={() => setView(v)}>{v} ({(t.data ?? []).filter(x => x.status === v).length})</button>)}</div></div>
      {(patch.error || del.error) && <div className="error">{((patch.error || del.error) as Error).message}</div>}
      <Query loading={t.isLoading} error={t.error}>
        <div className="tablewrap"><table>
          <thead><tr><th>Ticket</th><th>Title</th><th>Priority</th><th className="num">SP</th><th>Sprint</th><th /></tr></thead>
          <tbody>{list.map(x => (
            <tr key={x.id}><td><b>{x.ticket_id}</b></td><td>{x.title}</td><td>{x.priority ?? '—'}</td><td className="num">{x.story_points ?? '—'}</td>
              <td>{view === 'backlog' ? <select value={x.sprint_id ?? ''} onChange={e => patch.mutate({ ticketId: x.ticket_id, body: { sprint_id: e.target.value || null, status: e.target.value ? 'todo' : 'backlog' } })}><option value="">—</option>{(sprints.data ?? []).map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select> : '—'}</td>
              <td className="row">
                {view === 'backlog' && <><button className="ghost" onClick={() => patch.mutate({ ticketId: x.ticket_id, body: { status: 'archived' } })}>Archive</button><button className="ghost" onClick={() => patch.mutate({ ticketId: x.ticket_id, body: { status: 'trash' } })}>Trash</button></>}
                {view !== 'backlog' && <button className="ghost" onClick={() => patch.mutate({ ticketId: x.ticket_id, body: { status: 'backlog' } })}>Restore</button>}
                {view === 'trash' && <button className="danger" onClick={() => { if (confirm(`Permanently delete ${x.ticket_id}? This cannot be undone.`)) del.mutate(x.ticket_id) }}>Delete</button>}
              </td></tr>
          ))}</tbody>
        </table></div>
        {list.length === 0 && <div className="muted pad">Nothing here.</div>}
      </Query>
    </div>
  )
}

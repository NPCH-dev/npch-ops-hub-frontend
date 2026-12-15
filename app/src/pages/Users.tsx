import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import { rows } from '../lib/format'
import { useAuth } from '../auth'
import Query from '../components/Query'
import RolesAccess from './RolesAccess'
import { Btn, Field, Input, Modal, Pill, TableWrap, Toolbar } from '../ui'

type Role = { id: string; name: string; display_name?: string }
type AdminUser = { id: string; email: string; full_name: string | null; is_active: boolean; roles: Role[] }
type Draft = { id?: string; email: string; full_name: string; password: string; is_active: boolean; roleIds: string[] }

export default function Users() {
  const qc = useQueryClient()
  const { user } = useAuth()
  const [draft, setDraft] = useState<Draft | null>(null)
  const [err, setErr] = useState('')
  const [tab, setTab] = useState<'users' | 'roles'>('users')
  const roles = useQuery({ queryKey: ['admin-roles'], queryFn: () => api<Role[]>('/admin/roles') })
  const users = useQuery({ queryKey: ['admin-users'], queryFn: async () => rows<AdminUser>(await api('/admin/users')) })
  const denied = /403|admin/i.test((users.error as Error | null)?.message ?? '')

  const save = useMutation({
    mutationFn: async (d: Draft) => {
      const all = roles.data ?? []
      if (!d.full_name.trim()) throw new Error('Name is required')
      if (!d.id) {
        if (!d.email.trim() || !d.password) throw new Error('Email and password are required')
        await api('/admin/users', { method: 'POST', body: JSON.stringify({ email: d.email.trim(), password: d.password, full_name: d.full_name.trim(), role_names: all.filter(r => d.roleIds.includes(r.id)).map(r => r.name) }) })
        return
      }
      const cur = users.data?.find(u => u.id === d.id)
      const patch: Record<string, unknown> = { full_name: d.full_name.trim(), is_active: d.is_active }
      if (d.email.trim() && d.email.trim() !== cur?.email) patch.email = d.email.trim()
      if (d.password) patch.password = d.password
      await api(`/admin/users/${d.id}`, { method: 'PATCH', body: JSON.stringify(patch) })
      const have = new Set((cur?.roles ?? []).map(r => r.id)); const want = new Set(d.roleIds)
      for (const rid of want) if (!have.has(rid)) await api(`/admin/users/${d.id}/roles`, { method: 'POST', body: JSON.stringify({ role_id: rid }) })
      for (const rid of have) if (!want.has(rid)) await api(`/admin/users/${d.id}/roles/${rid}`, { method: 'DELETE' })
    },
    onSuccess: () => { setDraft(null); setErr(''); qc.invalidateQueries({ queryKey: ['admin-users'] }) },
    onError: e => setErr((e as Error).message),
  })

  const open = (u?: AdminUser) => { setErr(''); setDraft(u ? { id: u.id, email: u.email, full_name: u.full_name ?? '', password: '', is_active: u.is_active, roleIds: u.roles.map(r => r.id) } : { email: '', full_name: '', password: '', is_active: true, roleIds: (roles.data ?? []).filter(r => r.name === 'coordination').map(r => r.id) }) }

  return (
    <div>
      <Toolbar title="Users and roles">{!denied && tab === 'users' && <Btn onClick={() => open()}>New user</Btn>}</Toolbar>
      {!denied && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          <Btn variant={tab === 'users' ? 'solid' : 'ghost'} onClick={() => setTab('users')}>Users</Btn>
          <Btn variant={tab === 'roles' ? 'solid' : 'ghost'} onClick={() => setTab('roles')}>Roles &amp; access</Btn>
        </div>
      )}
      {tab === 'roles' && !denied ? <RolesAccess /> : denied ? <div className="text-bad">Admin access required to manage users.</div> : (
        <Query loading={users.isLoading || roles.isLoading} error={users.error || roles.error}>
          <TableWrap>
            <thead><tr><th>Name</th><th>Email</th><th>Roles</th><th>Status</th><th /></tr></thead>
            <tbody>{(users.data ?? []).map(u => (
              <tr key={u.id}><td>{u.full_name || '—'}{u.id === user?.id && <span className="text-xs text-fg3"> (you)</span>}</td><td>{u.email}</td>
                <td>{u.roles.map(r => <Pill key={r.id}>{r.name}</Pill>)}</td>
                <td><Pill tone={u.is_active ? 'ok' : 'accent'}>{u.is_active ? 'Active' : 'Inactive'}</Pill></td>
                <td><Btn variant="ghost" onClick={() => open(u)}>Edit</Btn></td></tr>
            ))}</tbody>
          </TableWrap>
        </Query>
      )}
      {draft && (
        <Modal onClose={() => setDraft(null)}>
          <form className="flex flex-col gap-2.5" onSubmit={e => { e.preventDefault(); save.mutate(draft) }}>
            <h3 className="m-0 text-base font-semibold">{draft.id ? 'Edit user' : 'New user'}</h3>
            <Field label="Name"><Input autoComplete="off" value={draft.full_name} onChange={e => setDraft({ ...draft, full_name: e.target.value })} /></Field>
            <Field label="Email"><Input autoComplete="off" type="email" value={draft.email} onChange={e => setDraft({ ...draft, email: e.target.value })} /></Field>
            <Field label={draft.id ? 'New password (leave empty to keep)' : 'Password'}><Input type="password" autoComplete="new-password" value={draft.password} onChange={e => setDraft({ ...draft, password: e.target.value })} /></Field>
            {draft.id && <label className="flex flex-row items-center gap-1.5 text-xs text-fg2"><input type="checkbox" checked={draft.is_active} onChange={e => setDraft({ ...draft, is_active: e.target.checked })} /> Active</label>}
            <div className="text-xs text-fg3">Roles</div>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-1.5">{(roles.data ?? []).map(r => (
              <label key={r.id} className="flex flex-row items-center gap-1.5 text-xs text-fg2"><input type="checkbox" checked={draft.roleIds.includes(r.id)} onChange={e => setDraft({ ...draft, roleIds: e.target.checked ? [...draft.roleIds, r.id] : draft.roleIds.filter(x => x !== r.id) })} /> {r.display_name || r.name}</label>
            ))}</div>
            {err && <div className="text-bad text-xs">{err}</div>}
            <div className="flex justify-end gap-2 mt-2"><Btn type="button" variant="ghost" onClick={() => setDraft(null)}>Cancel</Btn><Btn disabled={save.isPending}>Save</Btn></div>
          </form>
        </Modal>
      )}
    </div>
  )
}

import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import { rows } from '../lib/format'
import Query from '../components/Query'
import { Btn, Card, Field, Input, Modal, TableWrap } from '../ui'

type Role = { id: string; name: string; display_name?: string; description?: string | null }
type Mod = { id: string; name: string; display_name: string; path?: string | null; sort_order: number; is_active: boolean }
type Perm = { role_id: string; module_id: string; can_read: boolean; can_write: boolean; can_approve: boolean }
type Flag = 'can_read' | 'can_write' | 'can_approve'
type RoleDraft = { id?: string; name: string; display_name: string; description: string }

const FLAGS: { key: Flag; label: string; hint: string }[] = [
  { key: 'can_read', label: 'View', hint: 'Sees the module in the menu and can open it' },
  { key: 'can_write', label: 'Edit', hint: 'Can change data in the module' },
  { key: 'can_approve', label: 'Approve', hint: 'Can approve or release items' },
]

export default function RolesAccess() {
  const qc = useQueryClient()
  const [roleId, setRoleId] = useState('')
  const [draft, setDraft] = useState<RoleDraft | null>(null)
  const [err, setErr] = useState('')
  const roles = useQuery({ queryKey: ['admin-roles'], queryFn: async () => rows<Role>(await api('/admin/roles')) })
  const mods = useQuery({ queryKey: ['admin-modules'], queryFn: async () => rows<Mod>(await api('/admin/modules')) })
  const perms = useQuery({ queryKey: ['admin-permissions'], queryFn: async () => rows<Perm>(await api('/admin/permissions')) })

  useEffect(() => { if (!roleId && roles.data?.length) setRoleId(roles.data[0].id) }, [roles.data, roleId])
  const role = roles.data?.find(r => r.id === roleId)
  const permOf = (moduleId: string): Perm => perms.data?.find(p => p.role_id === roleId && p.module_id === moduleId) ?? { role_id: roleId, module_id: moduleId, can_read: false, can_write: false, can_approve: false }

  const setPerm = useMutation({
    mutationFn: (p: Perm) => api('/admin/permissions', { method: 'PUT', body: JSON.stringify(p) }),
    onSuccess: () => { setErr(''); qc.invalidateQueries({ queryKey: ['admin-permissions'] }) },
    onError: e => setErr((e as Error).message),
  })
  const toggle = (m: Mod, flag: Flag, value: boolean) => {
    const cur = permOf(m.id)
    const next = { ...cur, [flag]: value }
    // Edit and approve only make sense together with view; removing view removes the rest.
    if (flag !== 'can_read' && value) next.can_read = true
    if (flag === 'can_read' && !value) { next.can_write = false; next.can_approve = false }
    setPerm.mutate(next)
  }

  const saveRole = useMutation({
    mutationFn: async (d: RoleDraft) => {
      const body = JSON.stringify({ name: d.name.trim().toLowerCase().replace(/\s+/g, '_'), display_name: d.display_name.trim(), description: d.description.trim() || null })
      if (!d.name.trim() || !d.display_name.trim()) throw new Error('Name and display name are required')
      return d.id ? api<Role>(`/admin/roles/${d.id}`, { method: 'PATCH', body }) : api<Role>('/admin/roles', { method: 'POST', body })
    },
    onSuccess: r => { setDraft(null); setErr(''); if (r?.id) setRoleId(r.id); qc.invalidateQueries({ queryKey: ['admin-roles'] }) },
    onError: e => setErr(/404|405|Not Found/i.test((e as Error).message) ? 'Creating and editing roles is not available in the backend yet.' : (e as Error).message),
  })
  const delRole = useMutation({
    mutationFn: (id: string) => api(`/admin/roles/${id}`, { method: 'DELETE' }),
    onSuccess: () => { setRoleId(''); setErr(''); qc.invalidateQueries({ queryKey: ['admin-roles'] }) },
    onError: e => setErr(/404|405|Not Found/i.test((e as Error).message) ? 'Deleting roles is not available in the backend yet.' : (e as Error).message),
  })

  const denied = /403|admin/i.test((roles.error as Error | null)?.message ?? (mods.error as Error | null)?.message ?? '')
  if (denied) return <div className="text-bad">Admin access required to manage roles.</div>

  return (
    <Query loading={roles.isLoading || mods.isLoading || perms.isLoading} error={roles.error || mods.error || perms.error}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex flex-wrap gap-1.5">
          {(roles.data ?? []).map(r => (
            <Btn key={r.id} variant={r.id === roleId ? 'solid' : 'ghost'} onClick={() => setRoleId(r.id)}>{r.display_name || r.name}</Btn>
          ))}
        </div>
        <Btn onClick={() => { setErr(''); setDraft({ name: '', display_name: '', description: '' }) }}>New role</Btn>
      </div>
      {role && (
        <Card className="mb-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <strong>{role.display_name || role.name}</strong> <span className="text-xs text-fg3">({role.name})</span>
              <div className="text-xs text-fg3">{role.description || 'No description'}</div>
            </div>
            <div className="flex gap-2">
              <Btn variant="ghost" onClick={() => { setErr(''); setDraft({ id: role.id, name: role.name, display_name: role.display_name ?? '', description: role.description ?? '' }) }}>Edit role</Btn>
              {role.name !== 'admin' && <Btn variant="ghost" disabled={delRole.isPending} onClick={() => { if (window.confirm(`Delete role "${role.display_name || role.name}"? Users keep their account but lose this role.`)) delRole.mutate(role.id) }}>Delete</Btn>}
            </div>
          </div>
        </Card>
      )}
      {err && <div className="text-bad">{err}</div>}
      <TableWrap>
        <thead><tr><th>Module</th>{FLAGS.map(f => <th key={f.key} title={f.hint}>{f.label}</th>)}</tr></thead>
        <tbody>{(mods.data ?? []).filter(m => m.is_active).map(m => {
          const p = permOf(m.id)
          const locked = role?.name === 'admin'
          return (
            <tr key={m.id}>
              <td>{m.display_name}<span className="text-xs text-fg3"> {m.path || m.name}</span></td>
              {FLAGS.map(f => (
                <td key={f.key}><input type="checkbox" aria-label={`${m.display_name} ${f.label}`} checked={locked ? true : p[f.key]} disabled={locked || setPerm.isPending} onChange={e => toggle(m, f.key, e.target.checked)} /></td>
              ))}
            </tr>
          )
        })}</tbody>
      </TableWrap>
      <div className="mt-2 text-xs text-fg3">Changes are saved immediately. Admin always has full access. A user gets the combined rights of all their roles.</div>
      {draft && (
        <Modal onClose={() => setDraft(null)}>
          <form className="flex flex-col gap-2.5" onSubmit={e => { e.preventDefault(); saveRole.mutate(draft) }}>
            <h3 className="m-0 text-base font-semibold">{draft.id ? 'Edit role' : 'New role'}</h3>
            <Field label="Display name"><Input autoComplete="off" value={draft.display_name} onChange={e => setDraft({ ...draft, display_name: e.target.value })} /></Field>
            <Field label="Key (lowercase, no spaces)"><Input autoComplete="off" value={draft.name} disabled={!!draft.id} onChange={e => setDraft({ ...draft, name: e.target.value })} /></Field>
            <Field label="Description"><Input autoComplete="off" value={draft.description} onChange={e => setDraft({ ...draft, description: e.target.value })} /></Field>
            {err && <div className="text-bad text-xs">{err}</div>}
            <div className="flex justify-end gap-2 mt-2"><Btn type="button" variant="ghost" onClick={() => setDraft(null)}>Cancel</Btn><Btn disabled={saveRole.isPending}>Save</Btn></div>
          </form>
        </Modal>
      )}
    </Query>
  )
}

// Global "View as": the admin looks at every page the way a user or a role sees it (testing data and menu restrictions).
// The choice is kept in localStorage and sent along with every GET request (as_user / as_role).
const K_USER = 'npch_view_as', K_ROLE = 'npch_view_role', K_ROLES = 'npch_view_roles'

export type ViewAs = { user: string; role: string; roles: string[] }

export function getViewAs(): ViewAs {
  try {
    return { user: localStorage.getItem(K_USER) || '', role: localStorage.getItem(K_ROLE) || '', roles: JSON.parse(localStorage.getItem(K_ROLES) || '[]') as string[] }
  } catch { return { user: '', role: '', roles: [] } }
}

export function setViewAs(v: Partial<ViewAs>) {
  try {
    localStorage.setItem(K_USER, v.user || ''); localStorage.setItem(K_ROLE, v.role || ''); localStorage.setItem(K_ROLES, JSON.stringify(v.roles || []))
  } catch { /* storage unavailable */ }
}

export const isViewing = (v: ViewAs) => !!(v.user || v.role)

// Menu pages per role while viewing as someone else. Default set, adjust here when a role should see more or less.
const BASE = ['cockpit', 'settings']
const ROLE_PAGES: Record<string, string[]> = {
  admin: ['*'],
  management: ['*'],
  office_management: ['today', 'finance-admin', 'approvals', 'tasks', 'invoices', 'payments', 'finance', 'todos', 'notes'],
  finance: ['finance-admin', 'invoices', 'payments', 'finance', 'approvals'],
  hr: ['finance-admin', 'team', 'trainer-db'],
  sales: ['dashboard', 'inquiries', 'bookings', 'orders', 'campaigns', 'leads', 'today'],
  coordination: ['today', 'orders', 'delivery', 'trainers', 'trainer-db', 'approvals'],
  recruitment: ['trainers', 'trainer-db'],
  mitarbeiter: ['tasks', 'todos', 'notes'],
}

// null = no restriction
export function pagesFor(v: ViewAs): string[] | null {
  if (!isViewing(v)) return null
  const roles = v.role ? [v.role] : v.roles
  const out = new Set<string>(BASE)
  for (const r of roles) { const p = ROLE_PAGES[r]; if (!p) continue; if (p.includes('*')) return null; p.forEach(x => out.add(x)) }
  return [...out]
}

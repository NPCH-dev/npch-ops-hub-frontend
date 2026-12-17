// role is a comma-separated list for users with several roles (e.g. "coordination,recruitment,admin").
export function hasRoleName(role: string | undefined | null, ...names: string[]): boolean {
  const have = (role || '').split(',').map(r => r.trim()).filter(Boolean)
  return have.some(r => names.includes(r))
}

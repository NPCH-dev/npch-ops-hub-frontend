export function eur(v: unknown, currency = 'EUR'): string {
  const n = Number(v)
  if (v === null || v === undefined || v === '' || Number.isNaN(n)) return '—'
  return n.toLocaleString('de-DE', { style: 'currency', currency, maximumFractionDigits: 0 })
}
export function date(v: unknown): string {
  if (!v) return '—'
  const d = new Date(String(v))
  return Number.isNaN(d.getTime()) ? String(v) : d.toLocaleDateString('de-DE')
}
export function dateTime(v: unknown): string {
  if (!v) return '—'
  const d = new Date(String(v))
  return Number.isNaN(d.getTime()) ? String(v) : d.toLocaleString('de-DE')
}
/** API lists come back either as a bare array or wrapped in {items|data|tickets}. */
export function rows<T = any>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[]
  const d = data as any
  return (d?.items ?? d?.data ?? d?.tickets ?? []) as T[]
}
export const label = (s: string | null | undefined) => (s ?? '').replace(/_/g, ' ')

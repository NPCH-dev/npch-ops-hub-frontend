import { getViewAs } from './viewAs'
const DEFAULT_API = 'https://api.npch-nobleprog.com/api/v1'

export function apiBase(): string {
  if (location.hostname === 'dev2.npch-nobleprog.com') return location.origin + '/api/v1'
  try { return localStorage.getItem('npch_api_url') || DEFAULT_API } catch { return DEFAULT_API }
}

export function getToken(): string {
  try { return localStorage.getItem('npch_token') || sessionStorage.getItem('npch_token') || '' } catch { return '' }
}

export function setToken(token: string, remember: boolean) {
  try {
    localStorage.removeItem('npch_token'); sessionStorage.removeItem('npch_token')
    ;(remember ? localStorage : sessionStorage).setItem('npch_token', token)
  } catch { /* storage unavailable */ }
}

export function clearToken() {
  try { localStorage.removeItem('npch_token'); sessionStorage.removeItem('npch_token') } catch { /* ignore */ }
}

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) { super(message); this.status = status }
}

let onUnauthorized: () => void = () => {}
export function setUnauthorizedHandler(fn: () => void) { onUnauthorized = fn }

export async function api<T = unknown>(path: string, opts: RequestInit = {}): Promise<T> {
  // Global "View as": add the chosen user / role to read requests (endpoints that support it filter their data)
  if (!opts.method || opts.method.toUpperCase() === 'GET') {
    const va = getViewAs()
    if ((va.user || va.role) && !/^\/(auth|admin\/view-as-options)/.test(path)) {
      const add = (k: string, v: string) => { if (v && !new RegExp('[?&]' + k + '=').test(path)) path += (path.includes('?') ? '&' : '?') + k + '=' + encodeURIComponent(v) }
      add('as_user', va.user); add('as_role', va.role)
    }
  }
  const headers: Record<string, string> = { ...(opts.headers as Record<string, string> | undefined) }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`
  if (opts.body && !(opts.body instanceof FormData) && !headers['Content-Type']) headers['Content-Type'] = 'application/json'
  const res = await fetch(apiBase() + path, { ...opts, headers })
  if (res.status === 401) {
    // Only end the session if the stored login is the one this request used; another tab may already have a newer one.
    if (getToken() === token) { clearToken(); onUnauthorized() }
    throw new ApiError('Session expired, please sign in again', 401)
  }
  if (!res.ok) {
    let detail = `${res.status} ${res.statusText}`
    try { const j = await res.json(); detail = typeof j.detail === 'string' ? j.detail : (j.message || detail) } catch { /* no body */ }
    throw new ApiError(detail, res.status)
  }
  if (res.status === 204) return undefined as T
  return res.json() as Promise<T>
}

export async function apiBlob(path: string): Promise<Blob> {
  const headers: Record<string, string> = {}
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(apiBase() + path, { headers })
  if (res.status === 401) { clearToken(); onUnauthorized(); throw new ApiError('Session expired, please sign in again', 401) }
  if (!res.ok) throw new ApiError(`${res.status} ${res.statusText}`, res.status)
  return res.blob()
}

export async function login(username: string, password: string): Promise<string> {
  const res = await fetch(apiBase() + '/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'username=' + encodeURIComponent(username) + '&password=' + encodeURIComponent(password),
  })
  if (!res.ok) {
    const j = await res.json().catch(() => ({}))
    throw new ApiError(res.status === 401 ? 'Incorrect username or password.' : (j.detail || `HTTP ${res.status}`), res.status)
  }
  const data = await res.json()
  return data.access_token as string
}

export async function googleLogin(idToken: string): Promise<string> {
  const res = await fetch(apiBase() + '/auth/google', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id_token: idToken }),
  })
  if (!res.ok) {
    const j = await res.json().catch(() => ({}))
    throw new ApiError(j.detail || `HTTP ${res.status}`, res.status)
  }
  return (await res.json()).access_token as string
}

import { isPortfolioContent } from './validate.ts'

interface Env {
  GITHUB_APP_CLIENT_ID: string
  GITHUB_APP_CLIENT_SECRET: string
  SESSION_SECRET: string
  ADMIN_GITHUB_LOGIN: string
  ALLOWED_ORIGIN: string
  PORTFOLIO_URL: string
  OWNER: string
  REPO: string
  BRANCH: string
  CONTENT_PATH: string
}

interface SessionData {
  login: string
  expires: number
  token: string
}

class HttpError extends Error {
  constructor(message: string, readonly status: number) {
    super(message)
  }
}

function required(env: Env, name: keyof Env): string {
  const value = env[name]
  if (typeof value !== 'string' || value.trim() === '') throw new Error(`Missing ${name}`)
  return value
}

function optional(env: Env, name: keyof Env, fallback: string): string {
  const value = env[name]
  return typeof value === 'string' && value.trim() !== '' ? value : fallback
}

function base64Url(bytes: Uint8Array): string {
  let binary = ''
  bytes.forEach((byte) => { binary += String.fromCharCode(byte) })
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(value: string): Uint8Array {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/')
  const padded = normalized + '='.repeat((4 - normalized.length % 4) % 4)
  const binary = atob(padded)
  return Uint8Array.from(binary, (char) => char.charCodeAt(0))
}

function toBase64(value: string): string {
  const bytes = new TextEncoder().encode(value)
  let binary = ''
  bytes.forEach((byte) => { binary += String.fromCharCode(byte) })
  return btoa(binary)
}

function fromBase64(value: string): string {
  const binary = atob(value.replace(/\s/g, ''))
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

function randomToken(): string {
  return base64Url(crypto.getRandomValues(new Uint8Array(32)))
}

async function sign(payload: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload))
  return base64Url(new Uint8Array(signature))
}

async function createState(env: Env): Promise<string> {
  const nonce = randomToken()
  const issuedAt = Date.now().toString()
  const payload = `${nonce}.${issuedAt}`
  const signature = await sign(payload, required(env, 'SESSION_SECRET'))
  return `${payload}.${signature}`
}

async function verifyState(state: string, env: Env): Promise<boolean> {
  const [nonce, issuedAt, signature, ...rest] = state.split('.')
  if (!nonce || !issuedAt || !signature || rest.length > 0) return false

  const issued = Number(issuedAt)
  if (!Number.isFinite(issued) || Date.now() - issued > 10 * 60 * 1000) return false

  const expected = await sign(`${nonce}.${issuedAt}`, required(env, 'SESSION_SECRET'))
  return signature === expected
}

function cookieValue(request: Request, name: string): string {
  const cookies = request.headers.get('Cookie') ?? ''
  for (const item of cookies.split(';')) {
    const [key, ...rest] = item.trim().split('=')
    if (key === name) return decodeURIComponent(rest.join('='))
  }
  return ''
}

function cookieString(name: string, value: string, maxAge: number, url: URL): string {
  const secure = url.protocol === 'https:' || url.hostname === 'localhost' ? '; Secure' : ''
  return `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=None; Max-Age=${maxAge}${secure}`
}

function clearCookieString(name: string, url: URL): string {
  const secure = url.protocol === 'https:' || url.hostname === 'localhost' ? '; Secure' : ''
  return `${name}=; Path=/; HttpOnly; SameSite=None; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT${secure}`
}

async function revokeToken(env: Env, token: string): Promise<void> {
  const clientId = required(env, 'GITHUB_APP_CLIENT_ID')
  const clientSecret = required(env, 'GITHUB_APP_CLIENT_SECRET')
  try {
    await fetch(`https://api.github.com/applications/${encodeURIComponent(clientId)}/token`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Basic ${btoa(`${clientId}:${clientSecret}`)}`,
        'Accept': 'application/vnd.github+json',
        'Content-Type': 'application/json',
        'User-Agent': 'developer-portfolio-admin',
        'X-GitHub-Api-Version': '2022-11-28',
      },
      body: JSON.stringify({ access_token: token }),
    })
  } catch {}
}

async function logout(request: Request, env: Env): Promise<Response> {
  const session = await readSession(request, env)
  if (session) await revokeToken(env, session.token)

  const url = new URL(request.url)
  const headers = corsHeaders(env)
  headers.set('Content-Type', 'application/json; charset=utf-8')
  headers.append('Set-Cookie', clearCookieString('admin_session', url))
  headers.append('Set-Cookie', clearCookieString('oauth_state', url))
  return new Response(JSON.stringify({ ok: true }), { status: 200, headers })
}

function corsHeaders(env: Env): Headers {
  const headers = new Headers()
  headers.set('Access-Control-Allow-Origin', optional(env, 'ALLOWED_ORIGIN', 'https://s4m17-pro.github.io'))
  headers.set('Access-Control-Allow-Credentials', 'true')
  headers.set('Vary', 'Origin')
  return headers
}

function json(body: unknown, env: Env, status = 200): Response {
  const headers = corsHeaders(env)
  headers.set('Content-Type', 'application/json; charset=utf-8')
  return new Response(JSON.stringify(body), { status, headers })
}

function preflight(env: Env): Response {
  const headers = corsHeaders(env)
  headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  headers.set('Access-Control-Max-Age', '86400')
  return new Response(null, { status: 204, headers })
}

function callbackUrl(url: URL): string {
  return `${url.origin}/callback`
}

function contentUrl(env: Env, ref?: string): string {
  const path = required(env, 'CONTENT_PATH').split('/').map(encodeURIComponent).join('/')
  const base = `https://api.github.com/repos/${encodeURIComponent(required(env, 'OWNER'))}/${encodeURIComponent(required(env, 'REPO'))}/contents/${path}`
  return ref ? `${base}?ref=${encodeURIComponent(ref)}` : base
}

function apiHeaders(token: string): Headers {
  const headers = new Headers()
  headers.set('Authorization', `Bearer ${token}`)
  headers.set('Accept', 'application/vnd.github+json')
  headers.set('User-Agent', 'developer-portfolio-admin')
  headers.set('X-GitHub-Api-Version', '2022-11-28')
  return headers
}

async function createSession(data: SessionData, env: Env): Promise<string> {
  const payload = base64Url(new TextEncoder().encode(JSON.stringify(data)))
  const signature = await sign(payload, required(env, 'SESSION_SECRET'))
  return `${payload}.${signature}`
}

async function verifySession(raw: string, env: Env): Promise<SessionData | null> {
  if (!raw) return null

  const [payload, signature] = raw.split('.')
  if (!payload || !signature) return null
  const expected = await sign(payload, required(env, 'SESSION_SECRET'))
  if (signature !== expected) return null

  try {
    const data = JSON.parse(new TextDecoder().decode(fromBase64Url(payload))) as SessionData
    if (typeof data.login !== 'string' || typeof data.token !== 'string') return null
    if (typeof data.expires !== 'number' || data.expires < Date.now()) return null
    return data
  } catch {
    return null
  }
}

function bearerToken(request: Request): string {
  const header = request.headers.get('Authorization') ?? ''
  if (!header.startsWith('Bearer ')) return ''
  return header.slice('Bearer '.length).trim()
}

async function readSession(request: Request, env: Env): Promise<SessionData | null> {
  const bearer = bearerToken(request)
  if (bearer) {
    const fromBearer = await verifySession(bearer, env)
    if (fromBearer) return fromBearer
  }
  return verifySession(cookieValue(request, 'admin_session'), env)
}

async function requireToken(request: Request, env: Env): Promise<string> {
  const session = await readSession(request, env)
  if (!session) throw new HttpError('Unauthorized', 401)
  return session.token
}

async function exchangeCode(url: URL, env: Env, code: string): Promise<string> {
  const body = new URLSearchParams({
    client_id: required(env, 'GITHUB_APP_CLIENT_ID'),
    client_secret: required(env, 'GITHUB_APP_CLIENT_SECRET'),
    code,
    redirect_uri: callbackUrl(url),
  })

  const response = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/x-www-form-urlencoded',
      'User-Agent': 'developer-portfolio-admin',
    },
    body,
  })
  const data = await response.json() as { access_token?: string; error?: string; error_description?: string }
  if (!data.access_token) throw new HttpError(data.error_description ?? data.error ?? 'GitHub token exchange failed', 400)
  return data.access_token
}

async function fetchUser(token: string): Promise<string> {
  const response = await fetch('https://api.github.com/user', { headers: apiHeaders(token) })
  if (!response.ok) throw new HttpError('GitHub user lookup failed', 400)
  const data = await response.json() as { login?: string }
  if (typeof data.login !== 'string') throw new HttpError('GitHub user lookup failed', 400)
  return data.login
}

async function readContent(env: Env, token: string): Promise<{ content: unknown; sha: string }> {
  const response = await fetch(contentUrl(env, required(env, 'BRANCH')), { headers: apiHeaders(token) })
  if (!response.ok) throw new HttpError(`GitHub read failed (${response.status})`, 502)
  const data = await response.json() as { content?: string; sha?: string }
  if (typeof data.content !== 'string' || typeof data.sha !== 'string') throw new Error('Invalid GitHub content response')

  const parsed: unknown = JSON.parse(fromBase64(data.content))
  if (!isPortfolioContent(parsed)) throw new Error('Repository content failed validation')
  return { content: parsed, sha: data.sha }
}

async function writeContent(env: Env, token: string, content: unknown): Promise<string> {
  const current = await readContent(env, token)
  const headers = apiHeaders(token)
  headers.set('Content-Type', 'application/json')

  const response = await fetch(contentUrl(env), {
    method: 'PUT',
    headers,
    body: JSON.stringify({
      message: 'Update portfolio content',
      content: toBase64(`${JSON.stringify(content, null, 2)}\n`),
      sha: current.sha,
      branch: required(env, 'BRANCH'),
    }),
  })
  if (!response.ok) throw new HttpError(`GitHub write failed (${response.status})`, 502)
  const data = await response.json() as { commit?: { sha?: string } }
  return data.commit?.sha ?? ''
}

async function startAuth(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url)
  const state = await createState(env)
  const authorize = new URL('https://github.com/login/oauth/authorize')
  authorize.searchParams.set('client_id', required(env, 'GITHUB_APP_CLIENT_ID'))
  authorize.searchParams.set('redirect_uri', callbackUrl(url))
  authorize.searchParams.set('state', state)
  authorize.searchParams.set('allow_signup', 'false')

  return new Response(null, {
    status: 302,
    headers: {
      'Location': authorize.toString(),
    },
  })
}

async function finishAuth(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url)
  const state = url.searchParams.get('state') ?? ''
  if (!state || !(await verifyState(state, env))) throw new HttpError('Invalid OAuth state', 400)

  const code = url.searchParams.get('code')
  if (!code) throw new HttpError('Missing OAuth code', 400)

  const token = await exchangeCode(url, env, code)
  const login = await fetchUser(token)
  if (login.toLowerCase() !== required(env, 'ADMIN_GITHUB_LOGIN').toLowerCase()) throw new HttpError('Forbidden', 403)

  const session = await createSession({
    login,
    token,
    expires: Date.now() + 8 * 60 * 60 * 1000,
  }, env)

  const portfolioUrl = optional(env, 'PORTFOLIO_URL', 'https://s4m17-pro.github.io/developer-portfolio/?admin=1')
  const location = `${portfolioUrl}${portfolioUrl.includes('#') ? '&' : '#'}session=${encodeURIComponent(session)}`

  const headers = new Headers()
  headers.set('Location', location)
  headers.append('Set-Cookie', cookieString('admin_session', session, 8 * 60 * 60, url))
  headers.append('Set-Cookie', cookieString('oauth_state', '', 0, url))
  return new Response(null, { status: 302, headers })
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === 'OPTIONS') return preflight(env)

    const url = new URL(request.url)

    try {
      if (request.method === 'GET' && url.pathname === '/auth') return await startAuth(request, env)
      if (request.method === 'GET' && url.pathname === '/callback') return await finishAuth(request, env)
      if (request.method === 'GET' && url.pathname === '/favicon.ico') return new Response(null, { status: 204 })

      if (request.method === 'GET' && url.pathname === '/api/session') {
        const session = await readSession(request, env)
        return json({ authenticated: Boolean(session), login: session?.login ?? null }, env)
      }

      if (request.method === 'POST' && url.pathname === '/api/logout') {
        return await logout(request, env)
      }

      if (request.method === 'GET' && url.pathname === '/api/config') {
        const token = await requireToken(request, env)
        const { content } = await readContent(env, token)
        return json(content, env)
      }

      if (request.method === 'POST' && url.pathname === '/api/save') {
        const token = await requireToken(request, env)
        const raw = await request.text()
        if (raw.length > 1_000_000) throw new HttpError('Content too large', 413)
        const parsed: unknown = JSON.parse(raw)
        if (!isPortfolioContent(parsed)) throw new HttpError('Invalid content', 400)
        const commit = await writeContent(env, token, parsed)
        return json({ ok: true, commit }, env)
      }

      return json({ error: 'Not found' }, env, 404)
    } catch (error) {
      if (error instanceof HttpError) return json({ error: error.message }, env, error.status)
      return json({ error: 'Server error' }, env, 500)
    }
  },
}

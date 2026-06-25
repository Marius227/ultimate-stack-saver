import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { SignJWT, jwtVerify } from 'jose'

const app = new Hono()

app.use(
  '/api/*',
  cors({
    origin: ['http://localhost:5173', 'https://ultimate-stack-saver.vercel.app'],
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  }),
)

// ── Supabase PostgREST helper ────────────────────────────────────────────────

async function sb(c, path, options = {}) {
  const { prefer = 'return=representation', method = 'GET', body, select } = options
  const url = c.env.SUPABASE_URL + '/rest/v1' + path

  const headers = {
    apikey: c.env.SUPABASE_SERVICE_KEY,
    Authorization: `Bearer ${c.env.SUPABASE_SERVICE_KEY}`,
    'Content-Type': 'application/json',
    Prefer: prefer,
  }

  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Supabase ${res.status}: ${text}`)
  }

  if (res.status === 204 || prefer === 'return=minimal') return null
  return res.json()
}

// ── Auth middleware ──────────────────────────────────────────────────────────

async function requireAuth(c, next) {
  const header = c.req.header('Authorization')
  if (!header?.startsWith('Bearer ')) {
    return c.json({ error: 'Nicht autorisiert' }, 401)
  }
  try {
    const secret = new TextEncoder().encode(c.env.JWT_SECRET)
    const { payload } = await jwtVerify(header.slice(7), secret)
    c.set('user', payload.sub)
    await next()
  } catch {
    return c.json({ error: 'Ungültiger Token' }, 401)
  }
}

// ── Auth ─────────────────────────────────────────────────────────────────────

app.post('/api/auth/login', async (c) => {
  const { username, password } = await c.req.json()
  const user = username?.toLowerCase()?.trim()

  const valid =
    (user === 'marius' && password === c.env.MARIUS_PASSWORD) ||
    (user === 'nele' && password === c.env.NELE_PASSWORD)

  if (!valid) return c.json({ error: 'Falsches Passwort' }, 401)

  const secret = new TextEncoder().encode(c.env.JWT_SECRET)
  const token = await new SignJWT({ sub: user })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('30d')
    .sign(secret)

  return c.json({ token, user })
})

// ── Categories ───────────────────────────────────────────────────────────────

app.get('/api/categories', requireAuth, async (c) => {
  const data = await sb(c, '/categories?order=name.asc&select=id,name')
  return c.json(data)
})

app.post('/api/categories', requireAuth, async (c) => {
  const { name } = await c.req.json()
  const data = await sb(c, '/categories', { method: 'POST', body: { name } })
  return c.json(data[0], 201)
})

app.delete('/api/categories/:id', requireAuth, async (c) => {
  await sb(c, `/categories?id=eq.${c.req.param('id')}`, {
    method: 'DELETE',
    prefer: 'return=minimal',
  })
  return c.json({ ok: true })
})

// ── Transactions ─────────────────────────────────────────────────────────────

app.get('/api/transactions', requireAuth, async (c) => {
  const month = c.req.query('month')
  const userFilter = c.req.query('user') ?? 'all'

  let qs = '?order=date.desc,created_at.desc'

  if (month) {
    const [y, m] = month.split('-').map(Number)
    const start = `${y}-${String(m).padStart(2, '0')}-01`
    const nextY = m === 12 ? y + 1 : y
    const nextM = m === 12 ? 1 : m + 1
    const end = `${nextY}-${String(nextM).padStart(2, '0')}-01`
    qs += `&date=gte.${start}&date=lt.${end}`
  }

  if (userFilter !== 'all') {
    qs += `&user=eq.${userFilter}`
  }

  const data = await sb(c, `/transactions${qs}`)
  return c.json(data)
})

app.post('/api/transactions', requireAuth, async (c) => {
  const body = await c.req.json()
  body.user = c.get('user')
  delete body.id
  delete body.created_at
  const data = await sb(c, '/transactions', { method: 'POST', body })
  return c.json(data[0], 201)
})

app.put('/api/transactions/:id', requireAuth, async (c) => {
  const body = await c.req.json()
  delete body.id
  delete body.created_at
  const data = await sb(c, `/transactions?id=eq.${c.req.param('id')}`, {
    method: 'PATCH',
    body,
  })
  return c.json(data[0])
})

app.delete('/api/transactions/:id', requireAuth, async (c) => {
  await sb(c, `/transactions?id=eq.${c.req.param('id')}`, {
    method: 'DELETE',
    prefer: 'return=minimal',
  })
  return c.json({ ok: true })
})

// ── Recurring ────────────────────────────────────────────────────────────────

app.get('/api/recurring', requireAuth, async (c) => {
  const data = await sb(c, '/recurring?order=name.asc')
  return c.json(data)
})

app.post('/api/recurring', requireAuth, async (c) => {
  const body = await c.req.json()
  body.user = c.get('user')
  delete body.id
  const data = await sb(c, '/recurring', { method: 'POST', body })
  return c.json(data[0], 201)
})

app.put('/api/recurring/:id', requireAuth, async (c) => {
  const body = await c.req.json()
  delete body.id
  const data = await sb(c, `/recurring?id=eq.${c.req.param('id')}`, {
    method: 'PATCH',
    body,
  })
  return c.json(data[0])
})

app.delete('/api/recurring/:id', requireAuth, async (c) => {
  await sb(c, `/recurring?id=eq.${c.req.param('id')}`, {
    method: 'DELETE',
    prefer: 'return=minimal',
  })
  return c.json({ ok: true })
})

app.post('/api/recurring/confirm', requireAuth, async (c) => {
  const { ids, month } = await c.req.json()
  if (!ids?.length || !month) {
    return c.json({ error: 'ids und month erforderlich' }, 400)
  }

  const items = await sb(c, `/recurring?id=in.(${ids.join(',')})`)
  const [y, m] = month.split('-').map(Number)

  const transactions = items.map((r) => ({
    date: `${y}-${String(m).padStart(2, '0')}-${String(r.day_of_month).padStart(2, '0')}`,
    amount: r.amount,
    type: r.type,
    category: r.category,
    description: r.name,
    user: r.shared ? c.get('user') : r.user,
  }))

  const created = await sb(c, '/transactions', { method: 'POST', body: transactions })
  return c.json(created, 201)
})

// ── Error handler ─────────────────────────────────────────────────────────────

app.onError((err, c) => {
  console.error(err)
  return c.json({ error: err.message }, 500)
})

export default app

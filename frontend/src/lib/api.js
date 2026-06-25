const BASE = import.meta.env.VITE_API_URL ?? ''

function getToken() {
  return localStorage.getItem('token')
}

async function request(method, path, body) {
  const headers = { 'Content-Type': 'application/json' }
  const token = getToken()
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  if (res.status === 401) {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    window.location.href = '/login'
    return
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(err.error ?? 'Anfrage fehlgeschlagen')
  }

  if (res.status === 204) return null
  return res.json()
}

export const api = {
  login: (username, password) =>
    request('POST', '/api/auth/login', { username, password }),

  categories: {
    list: () => request('GET', '/api/categories'),
    create: (name) => request('POST', '/api/categories', { name }),
    delete: (id) => request('DELETE', `/api/categories/${id}`),
  },

  transactions: {
    list: (month, user = 'all') =>
      request('GET', `/api/transactions?month=${month}&user=${user}`),
    listYear: (year, user = 'all') =>
      request('GET', `/api/transactions?month=&year=${year}&user=${user}`),
    create: (data) => request('POST', '/api/transactions', data),
    update: (id, data) => request('PUT', `/api/transactions/${id}`, data),
    delete: (id) => request('DELETE', `/api/transactions/${id}`),
  },

  recurring: {
    list: () => request('GET', '/api/recurring'),
    create: (data) => request('POST', '/api/recurring', data),
    update: (id, data) => request('PUT', `/api/recurring/${id}`, data),
    delete: (id) => request('DELETE', `/api/recurring/${id}`),
    confirm: (ids, month) =>
      request('POST', '/api/recurring/confirm', { ids, month }),
  },
}

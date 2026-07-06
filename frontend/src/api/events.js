const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

const MOCK_EVENTS = [
  {
    _id: '1',
    title: 'Atelier Vue.js 3',
    description: 'Introduction à Vue 3 avec la Composition API, Pinia et Vue Router. Idéal pour les débutants souhaitant découvrir le framework.',
    date: '2026-09-15T00:00:00.000Z',
    location: 'EEMI Paris — Salle 201',
    category: 'atelier',
    capacity: 25,
  },
  {
    _id: '2',
    title: 'Conférence IA & Développement',
    description: 'Les dernières avancées en intelligence artificielle appliquées au développement logiciel. Intervenants de grands groupes tech.',
    date: '2026-10-01T00:00:00.000Z',
    location: 'EEMI Paris — Amphi A',
    category: 'conference',
    capacity: 120,
  },
  {
    _id: '3',
    title: 'Cours Node.js Avancé',
    description: 'Architecture microservices, sécurité des APIs REST, tests automatisés avec Jest. Niveau intermédiaire requis.',
    date: '2026-09-22T00:00:00.000Z',
    location: 'EEMI Paris — Labo Info',
    category: 'cours',
    capacity: 20,
  },
  {
    _id: '4',
    title: 'Networking Alumni EEMI',
    description: 'Rencontre annuelle des anciens étudiants EEMI. Échanges professionnels, opportunités de stage et d\'emploi.',
    date: '2026-11-05T00:00:00.000Z',
    location: 'EEMI Paris — Hall principal',
    category: 'networking',
    capacity: 200,
  },
  {
    _id: '5',
    title: 'Workshop Docker & DevOps',
    description: 'Conteneurisation d\'applications, orchestration avec Kubernetes, pipeline CI/CD. Hands-on en petits groupes.',
    date: '2026-10-15T00:00:00.000Z',
    location: 'EEMI Paris — Salle 105',
    category: 'atelier',
    capacity: 15,
  },
]

async function apiFetch(path, options = {}) {
  const { headers: extraHeaders = {}, ...restOptions } = options
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...extraHeaders },
    ...restOptions,
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Erreur serveur')
  return data
}

export async function fetchEvents(params = {}) {
  if (USE_MOCK) {
    let list = [...MOCK_EVENTS]
    if (params.category) list = list.filter(e => e.category === params.category)
    if (params.q) {
      const q = params.q.toLowerCase()
      list = list.filter(e =>
        e.title.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q)
      )
    }
    return list
  }
  const query = new URLSearchParams(params).toString()
  return apiFetch(`/api/events${query ? '?' + query : ''}`)
}

export async function fetchEventById(id) {
  if (USE_MOCK) {
    const event = MOCK_EVENTS.find(e => e._id === id)
    if (!event) throw new Error('Événement introuvable.')
    return event
  }
  return apiFetch(`/api/events/${id}`)
}

export async function createEvent(eventData, token) {
  if (USE_MOCK) {
    const newEvent = { _id: String(Date.now()), ...eventData, capacity: eventData.capacity || 30 }
    MOCK_EVENTS.unshift(newEvent)
    return newEvent
  }
  return apiFetch('/api/events', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(eventData),
  })
}

export async function loginUser(credentials) {
  if (USE_MOCK) {
    return { token: 'mock-token-123', message: 'Connexion réussie.' }
  }
  return apiFetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  })
}

export async function registerUser(userData) {
  if (USE_MOCK) {
    return { message: 'Compte créé.', user: { name: userData.name, email: userData.email } }
  }
  return apiFetch('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData),
  })
}

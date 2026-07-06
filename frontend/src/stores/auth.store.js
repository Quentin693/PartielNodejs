import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { loginUser, registerUser } from '../api/events.js'

function decodeJWT(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    return { id: payload.userId, name: payload.name, email: payload.email }
  } catch {
    return null
  }
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('token') || null)
  const user  = ref(JSON.parse(localStorage.getItem('user') || 'null'))
  const loading = ref(false)
  const error   = ref(null)

  const isAuthenticated = computed(() => !!token.value)

  async function login(email, password) {
    loading.value = true
    error.value   = null
    try {
      const data = await loginUser({ email, password })
      token.value = data.token
      localStorage.setItem('token', data.token)

      const decoded = decodeJWT(data.token)
      if (decoded) {
        user.value = decoded
        localStorage.setItem('user', JSON.stringify(decoded))
      }
      return true
    } catch (err) {
      error.value = err.message
      return false
    } finally {
      loading.value = false
    }
  }

  async function register(name, email, password) {
    loading.value = true
    error.value   = null
    try {
      const data = await registerUser({ name, email, password })
      user.value = data.user
      localStorage.setItem('user', JSON.stringify(data.user))
      return true
    } catch (err) {
      error.value = err.message
      return false
    } finally {
      loading.value = false
    }
  }

  function logout() {
    token.value = null
    user.value  = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  return { token, user, loading, error, isAuthenticated, login, register, logout }
})

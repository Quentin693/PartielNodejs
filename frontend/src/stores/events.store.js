import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { fetchEvents, fetchEventById } from '../api/events.js'

export const useEventsStore = defineStore('events', () => {
  const events = ref([])
  const currentEvent = ref(null)
  const loading = ref(false)
  const error = ref(null)
  const searchQuery = ref('')
  const selectedCategory = ref('')

  const filteredEvents = computed(() => {
    let list = events.value
    if (selectedCategory.value) {
      list = list.filter(e => e.category === selectedCategory.value)
    }
    if (searchQuery.value.trim()) {
      const q = searchQuery.value.toLowerCase()
      list = list.filter(e =>
        e.title.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q)
      )
    }
    return list
  })

  async function loadEvents() {
    loading.value = true
    error.value = null
    try {
      events.value = await fetchEvents()
    } catch (err) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  async function loadEventById(id) {
    loading.value = true
    error.value = null
    currentEvent.value = null
    try {
      currentEvent.value = await fetchEventById(id)
    } catch (err) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  function addEvent(event) {
    events.value.unshift(event)
  }

  function setSearch(value) {
    searchQuery.value = value
  }

  function setCategory(value) {
    selectedCategory.value = value
  }

  return {
    events,
    currentEvent,
    loading,
    error,
    searchQuery,
    selectedCategory,
    filteredEvents,
    loadEvents,
    loadEventById,
    addEvent,
    setSearch,
    setCategory,
  }
})

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useEventsStore } from '../stores/events.store.js'
import { useAuthStore }   from '../stores/auth.store.js'
import { useToastStore }  from '../stores/toast.store.js'
import { createEvent }    from '../api/events.js'
import EventForm  from '../components/EventForm.vue'
import BaseButton from '../components/BaseButton.vue'

const router      = useRouter()
const eventsStore = useEventsStore()
const auth        = useAuthStore()
const toast       = useToastStore()

const loading  = ref(false)
const apiError = ref(null)

async function handleSubmit(formData) {
  loading.value = true
  apiError.value = null
  try {
    const newEvent = await createEvent(formData, auth.token)
    eventsStore.addEvent(newEvent)
    toast.success(`"${newEvent.title}" créé avec succès ! 🎉`)
    router.push('/')
  } catch (err) {
    apiError.value = err.message
    toast.error(err.message)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="create">
    <div class="create__sidebar">
      <div class="create__sidebar-inner">
        <div class="create__sidebar-icon">✦</div>
        <h2>Publier un événement</h2>
        <p>Votre événement sera visible par tous les étudiants EEMI dès sa création.</p>
        <ul class="create__tips">
          <li>Un titre clair et accrocheur</li>
          <li>Une description détaillée</li>
          <li>Une date précise</li>
          <li>Une capacité réaliste</li>
        </ul>
        <div class="create__user-info">
          <div class="create__avatar">{{ auth.user?.name?.[0]?.toUpperCase() || '?' }}</div>
          <div>
            <div class="create__user-name">{{ auth.user?.name || 'Utilisateur' }}</div>
            <div class="create__user-email">{{ auth.user?.email }}</div>
          </div>
          <button class="create__logout" @click="auth.logout(); router.push('/login')">↩</button>
        </div>
      </div>
    </div>

    <div class="create__main">
      <div class="create__header">
        <BaseButton variant="ghost" @click="router.back()">← Retour</BaseButton>
        <div>
          <h1 class="create__title">Nouvel événement</h1>
          <p class="create__subtitle">Remplissez les informations ci-dessous</p>
        </div>
      </div>

      <div class="create__card">
        <EventForm :loading="loading" :error="apiError" @submit="handleSubmit" @cancel="router.push('/')" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.create {
  min-height: calc(100vh - 64px);
  display: grid;
  grid-template-columns: 300px 1fr;
}

.create__sidebar {
  background: linear-gradient(160deg, #0f172a 0%, var(--color-primary-dark) 100%);
  padding: 2.5rem 1.75rem;
  color: #fff;
}
.create__sidebar-inner {
  position: sticky; top: 80px;
  display: flex; flex-direction: column; gap: 1.25rem;
}
.create__sidebar-icon {
  font-size: 2.5rem; width: 56px; height: 56px;
  background: rgba(255,255,255,0.15); border-radius: 14px;
  display: flex; align-items: center; justify-content: center;
}
.create__sidebar h2 { margin: 0; font-size: 1.3rem; font-weight: 800; }
.create__sidebar p  { margin: 0; opacity: 0.7; font-size: 0.9rem; line-height: 1.6; }
.create__tips { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 0.5rem; }
.create__tips li {
  opacity: 0.8; font-size: 0.85rem; padding: 0.4rem 0.75rem;
  background: rgba(255,255,255,0.08); border-radius: 8px;
}
.create__tips li::before { content: '✓ '; color: #a5f3fc; font-weight: 700; }

.create__user-info {
  display: flex; align-items: center; gap: 0.65rem; margin-top: auto;
  background: rgba(255,255,255,0.1); border-radius: 12px; padding: 0.75rem;
}
.create__avatar {
  width: 36px; height: 36px; border-radius: 50%;
  background: rgba(255,255,255,0.25); color: #fff; font-weight: 700;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.create__user-name  { font-size: 0.85rem; font-weight: 600; }
.create__user-email { font-size: 0.75rem; opacity: 0.65; }
.create__logout {
  margin-left: auto; background: rgba(255,255,255,0.15); border: none;
  border-radius: 8px; color: #fff; cursor: pointer; padding: 0.3rem 0.5rem;
  font-size: 0.9rem; transition: background 0.15s;
}
.create__logout:hover { background: rgba(255,255,255,0.25); }

.create__main {
  padding: 2rem 2.5rem;
  display: flex; flex-direction: column; gap: 1.5rem;
  max-width: 700px;
}
.create__header { display: flex; flex-direction: column; gap: 0.5rem; }
.create__title  { margin: 0; font-size: 1.6rem; font-weight: 800; }
.create__subtitle { margin: 0; color: var(--color-text-muted); font-size: 0.9rem; }

.create__card {
  background: #fff;
  border: 1.5px solid var(--color-border);
  border-radius: 16px; padding: 2rem;
}

@media (max-width: 768px) {
  .create { grid-template-columns: 1fr; }
  .create__sidebar { display: none; }
  .create__main { padding: 1.5rem 1.25rem; }
  .create__card { padding: 1.25rem; }
}
</style>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useEventsStore } from '../stores/events.store.js'
import { useAuthStore }   from '../stores/auth.store.js'
import { useToastStore }  from '../stores/toast.store.js'
import BaseButton from '../components/BaseButton.vue'
import BaseModal  from '../components/BaseModal.vue'

const route  = useRoute()
const router = useRouter()
const store  = useEventsStore()
const auth   = useAuthStore()
const toast  = useToastStore()

const showShareModal = ref(false)
const copied = ref(false)

const CATEGORY = {
  atelier:    { label: 'Atelier',    emoji: '🛠', grad: 'linear-gradient(135deg,#6366f1,#8b5cf6)' },
  conference: { label: 'Conférence', emoji: '🎤', grad: 'linear-gradient(135deg,#0891b2,#06b6d4)' },
  cours:      { label: 'Cours',      emoji: '📚', grad: 'linear-gradient(135deg,#16a34a,#4ade80)' },
  networking: { label: 'Networking', emoji: '🤝', grad: 'linear-gradient(135deg,#d97706,#fbbf24)' },
}

const event  = computed(() => store.currentEvent)
const cat    = computed(() => event.value ? (CATEGORY[event.value.category] || { label: event.value.category, emoji: '📌', grad: '#6b7280' }) : {})

const formattedDate = computed(() => {
  if (!event.value?.date) return '—'
  return new Date(event.value.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
})

const daysUntil = computed(() => {
  if (!event.value?.date) return null
  const diff = Math.ceil((new Date(event.value.date) - Date.now()) / 86400000)
  if (diff < 0)   return { label: 'Événement passé', cls: 'past' }
  if (diff === 0) return { label: 'C\'est aujourd\'hui !', cls: 'today' }
  if (diff === 1) return { label: 'Demain', cls: 'soon' }
  return { label: `Dans ${diff} jours`, cls: diff <= 7 ? 'soon' : 'future' }
})

async function copyLink() {
  await navigator.clipboard.writeText(window.location.href)
  copied.value = true
  toast.success('Lien copié dans le presse-papiers !')
  setTimeout(() => copied.value = false, 2000)
}

onMounted(() => store.loadEventById(route.params.id))
</script>

<template>
  <div class="detail">
    <!-- Loading -->
    <div v-if="store.loading" class="detail__state">
      <div class="detail__loader"><span></span><span></span><span></span></div>
      <p>Chargement de l'événement...</p>
    </div>

    <!-- Erreur -->
    <div v-else-if="store.error" class="detail__state detail__state--error">
      <span class="detail__state-icon">😞</span>
      <p>{{ store.error }}</p>
      <BaseButton variant="secondary" @click="router.push('/')">← Retour aux événements</BaseButton>
    </div>

    <!-- Contenu -->
    <template v-else-if="event">
      <!-- Bannière colorée -->
      <div class="detail__banner" :style="{ background: cat.grad }">
        <div class="detail__banner-inner">
          <button class="detail__back" @click="router.back()">← Retour</button>
          <div class="detail__banner-content">
            <span class="detail__banner-emoji">{{ cat.emoji }}</span>
            <div>
              <span class="detail__banner-cat">{{ cat.label }}</span>
              <h1 class="detail__title">{{ event.title }}</h1>
            </div>
          </div>
          <div v-if="daysUntil" class="detail__countdown" :class="`detail__countdown--${daysUntil.cls}`">
            {{ daysUntil.label }}
          </div>
        </div>
      </div>

      <!-- Corps -->
      <div class="detail__body">
        <!-- Méta -->
        <div class="detail__meta-grid">
          <div class="detail__meta-item">
            <div class="detail__meta-icon">🗓</div>
            <div>
              <div class="detail__meta-label">Date</div>
              <div class="detail__meta-value">{{ formattedDate }}</div>
            </div>
          </div>
          <div class="detail__meta-item">
            <div class="detail__meta-icon">📍</div>
            <div>
              <div class="detail__meta-label">Lieu</div>
              <div class="detail__meta-value">{{ event.location }}</div>
            </div>
          </div>
          <div class="detail__meta-item">
            <div class="detail__meta-icon">👥</div>
            <div>
              <div class="detail__meta-label">Capacité</div>
              <div class="detail__meta-value">{{ event.capacity }} participants</div>
            </div>
          </div>
        </div>

        <!-- Description -->
        <div class="detail__section">
          <h2 class="detail__section-title">À propos</h2>
          <p class="detail__desc">{{ event.description }}</p>
        </div>

        <!-- Actions -->
        <div class="detail__actions">
          <BaseButton variant="secondary" @click="showShareModal = true">
            🔗 Partager
          </BaseButton>
          <BaseButton v-if="auth.isAuthenticated" variant="primary" @click="router.push('/create')">
            + Créer un événement similaire
          </BaseButton>
          <BaseButton v-else variant="primary" @click="router.push('/login')">
            Se connecter pour créer
          </BaseButton>
        </div>
      </div>
    </template>

    <!-- Modal partage -->
    <BaseModal :show="showShareModal" title="Partager cet événement" size="sm" @close="showShareModal = false">
      <div class="share-modal">
        <p class="share-modal__desc">Copiez le lien pour partager cet événement :</p>
        <div class="share-modal__link">
          <span class="share-modal__url">{{ $route.fullPath }}</span>
          <button class="share-modal__copy" @click="copyLink">{{ copied ? '✅' : '📋' }}</button>
        </div>
      </div>
      <template #footer>
        <BaseButton variant="secondary" @click="showShareModal = false">Fermer</BaseButton>
        <BaseButton variant="primary" @click="copyLink">
          {{ copied ? 'Copié !' : 'Copier le lien' }}
        </BaseButton>
      </template>
    </BaseModal>
  </div>
</template>

<style scoped>
.detail__state {
  display: flex; flex-direction: column; align-items: center;
  gap: 1rem; padding: 6rem 1rem; text-align: center; color: var(--color-text-muted);
}
.detail__state--error { color: #dc2626; }
.detail__state-icon { font-size: 2.5rem; }

.detail__loader { display: flex; gap: 6px; }
.detail__loader span { width: 10px; height: 10px; background: var(--color-primary); border-radius: 50%; animation: bounce 0.9s ease-in-out infinite; }
.detail__loader span:nth-child(2) { animation-delay: 0.15s; }
.detail__loader span:nth-child(3) { animation-delay: 0.3s; }
@keyframes bounce { 0%,60%,100% { transform: translateY(0); } 30% { transform: translateY(-10px); } }

.detail__banner {
  padding: 0;
  color: #fff;
}
.detail__banner-inner {
  max-width: 900px; margin: 0 auto;
  padding: 1.5rem 1.5rem 2rem;
  display: flex; flex-direction: column; gap: 1.25rem;
}
.detail__back {
  background: rgba(255,255,255,0.2); border: none; border-radius: 8px;
  color: #fff; cursor: pointer; padding: 0.4rem 0.85rem; font-size: 0.88rem;
  align-self: flex-start; transition: background 0.15s;
}
.detail__back:hover { background: rgba(255,255,255,0.3); }

.detail__banner-content { display: flex; align-items: center; gap: 1rem; }
.detail__banner-emoji { font-size: 3rem; flex-shrink: 0; }
.detail__banner-cat { font-size: 0.8rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; opacity: 0.8; }
.detail__title { margin: 0.25rem 0 0; font-size: clamp(1.5rem, 3vw, 2.2rem); font-weight: 800; line-height: 1.2; }

.detail__countdown {
  display: inline-flex; align-items: center;
  padding: 0.4rem 1rem; border-radius: 20px; font-size: 0.88rem; font-weight: 700;
  align-self: flex-start;
}
.detail__countdown--today  { background: #fff; color: #d97706; }
.detail__countdown--soon   { background: rgba(255,255,255,0.25); color: #fff; }
.detail__countdown--future { background: rgba(255,255,255,0.15); color: rgba(255,255,255,0.9); }
.detail__countdown--past   { background: rgba(0,0,0,0.2); color: rgba(255,255,255,0.7); }

.detail__body {
  max-width: 900px; margin: 0 auto;
  padding: 2rem 1.5rem;
  display: flex; flex-direction: column; gap: 2rem;
}

.detail__meta-grid {
  display: grid; grid-template-columns: repeat(3,1fr);
  border: 1px solid var(--color-border); border-radius: 16px; overflow: hidden;
}
.detail__meta-item {
  display: flex; align-items: center; gap: 0.85rem; padding: 1.25rem 1.5rem;
  border-right: 1px solid var(--color-border);
}
.detail__meta-item:last-child { border-right: none; }
.detail__meta-icon { font-size: 1.4rem; flex-shrink: 0; }
.detail__meta-label { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--color-text-muted); font-weight: 600; }
.detail__meta-value { font-size: 0.95rem; font-weight: 600; color: var(--color-text); margin-top: 0.15rem; }

.detail__section { display: flex; flex-direction: column; gap: 0.75rem; }
.detail__section-title { margin: 0; font-size: 0.8rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: var(--color-text-muted); }
.detail__desc { margin: 0; font-size: 1.05rem; color: var(--color-text); line-height: 1.8; }

.detail__actions { display: flex; gap: 0.75rem; flex-wrap: wrap; }

/* Share modal */
.share-modal { display: flex; flex-direction: column; gap: 1rem; }
.share-modal__desc { margin: 0; color: var(--color-text-muted); font-size: 0.9rem; }
.share-modal__link {
  display: flex; align-items: center; gap: 0.5rem;
  background: var(--color-bg); border: 1.5px solid var(--color-border); border-radius: 10px;
  padding: 0.6rem 0.75rem;
}
.share-modal__url { flex: 1; font-size: 0.82rem; color: var(--color-primary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.share-modal__copy { background: none; border: none; cursor: pointer; font-size: 1.1rem; flex-shrink: 0; }

@media (max-width: 600px) {
  .detail__meta-grid { grid-template-columns: 1fr; }
  .detail__meta-item { border-right: none; border-bottom: 1px solid var(--color-border); }
  .detail__meta-item:last-child { border-bottom: none; }
}
</style>

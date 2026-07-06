<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useEventsStore } from '../stores/events.store.js'
import { useAuthStore }   from '../stores/auth.store.js'
import EventCard from '../components/EventCard.vue'
import FilterBar from '../components/FilterBar.vue'
import AppIcon   from '../components/AppIcon.vue'

const store = useEventsStore()
const auth  = useAuthStore()

const localSearch   = ref(store.searchQuery)
const localCategory = ref(store.selectedCategory)

watch(localSearch,   (v) => store.setSearch(v))
watch(localCategory, (v) => store.setCategory(v))

onMounted(() => { if (store.events.length === 0) store.loadEvents() })

const stats = computed(() => {
  const all = store.events
  return [
    { num: all.length,                                     label: 'Événements' },
    { num: all.filter(e => e.category === 'atelier').length,    label: 'Ateliers' },
    { num: all.filter(e => e.category === 'conference').length, label: 'Conférences' },
    { num: all.filter(e => e.category === 'networking').length, label: 'Networking' },
  ]
})
</script>

<template>
  <div class="home">

    <!-- Hero -->
    <section class="home__hero">
      <div class="home__hero-bg" aria-hidden="true">
        <div class="home__hero-blob home__hero-blob--1" />
        <div class="home__hero-blob home__hero-blob--2" />
        <div class="home__hero-grid" />
      </div>

      <div class="home__hero-inner">
        <div class="home__hero-text">
          <div class="home__hero-pill">
            <AppIcon name="zap" :size="12" stroke="#6366f1" />
            Agenda EEMI 2025–2026
          </div>
          <h1 class="home__title">
            Événements<br>
            <span class="home__title-accent">de l'EEMI</span>
          </h1>
          <p class="home__subtitle">
            Découvrez ateliers, conférences, cours et sessions networking
            organisés par et pour la communauté EEMI.
          </p>
          <div class="home__hero-actions" v-if="!auth.isAuthenticated">
            <RouterLink to="/register" class="home__cta-btn">
              Rejoindre l'EEMI
              <AppIcon name="arrow-right" :size="15" />
            </RouterLink>
            <RouterLink to="/login" class="home__cta-btn home__cta-btn--ghost">
              Se connecter
            </RouterLink>
          </div>
        </div>

        <div class="home__stats" v-if="stats[0].num > 0">
          <div v-for="s in stats" :key="s.label" class="home__stat">
            <span class="home__stat-num">{{ s.num }}</span>
            <span class="home__stat-label">{{ s.label }}</span>
          </div>
        </div>
      </div>

      <!-- Search bar -->
      <div class="home__search-container">
        <div class="home__search">
          <AppIcon name="search" :size="18" class="home__search-icon" />
          <input
            v-model="localSearch"
            class="home__search-input"
            placeholder="Rechercher un événement, un lieu, un thème..."
            type="search"
            aria-label="Rechercher"
          />
          <Transition name="fade">
            <button v-if="localSearch" class="home__search-clear" @click="localSearch = ''" aria-label="Effacer">
              <AppIcon name="x" :size="14" />
            </button>
          </Transition>
        </div>
      </div>
    </section>

    <!-- Content -->
    <section class="home__content">

      <!-- Toolbar -->
      <div class="home__toolbar">
        <FilterBar v-model="localCategory" />
        <span class="home__count" v-if="!store.loading">
          <template v-if="store.filteredEvents.length > 0">
            <strong>{{ store.filteredEvents.length }}</strong>
            résultat{{ store.filteredEvents.length > 1 ? 's' : '' }}
          </template>
        </span>
      </div>

      <!-- Loading -->
      <div v-if="store.loading" class="home__state">
        <div class="home__loader">
          <span /><span /><span />
        </div>
        <p>Chargement des événements...</p>
      </div>

      <!-- Erreur -->
      <div v-else-if="store.error" class="home__state home__state--error">
        <div class="home__state-icon-wrap home__state-icon-wrap--error">
          <AppIcon name="alert-circle" :size="28" stroke="#ef4444" />
        </div>
        <p class="home__state-title">Impossible de charger les événements</p>
        <p class="home__state-sub">{{ store.error }}</p>
        <button class="home__state-btn" @click="store.loadEvents()">
          Réessayer
        </button>
      </div>

      <!-- Vide -->
      <div v-else-if="store.filteredEvents.length === 0" class="home__state">
        <div class="home__state-icon-wrap">
          <AppIcon name="search" :size="28" stroke="#94a3b8" />
        </div>
        <p class="home__state-title">Aucun résultat</p>
        <p class="home__state-sub">Aucun événement ne correspond à votre recherche.</p>
        <button
          v-if="localSearch || localCategory"
          class="home__state-btn"
          @click="localSearch = ''; localCategory = ''"
        >
          Réinitialiser les filtres
        </button>
      </div>

      <!-- Grid -->
      <TransitionGroup v-else name="cards" tag="div" class="home__grid">
        <EventCard v-for="event in store.filteredEvents" :key="event._id" :event="event" />
      </TransitionGroup>
    </section>
  </div>
</template>

<style scoped>
/* ── Hero ───────────────────────────────────────────────── */
.home__hero {
  position: relative;
  background: linear-gradient(160deg, #0d0f1f 0%, #1e1b4b 45%, #312e81 75%, #4f46e5 100%);
  padding: 4rem 1.5rem 0;
  color: #fff;
  overflow: hidden;
}

.home__hero-bg { position: absolute; inset: 0; pointer-events: none; }
.home__hero-blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.25;
}
.home__hero-blob--1 {
  width: 600px; height: 600px;
  background: radial-gradient(circle, #818cf8, transparent);
  top: -200px; right: -100px;
  animation: blobDrift 12s ease-in-out infinite;
}
.home__hero-blob--2 {
  width: 400px; height: 400px;
  background: radial-gradient(circle, #a78bfa, transparent);
  bottom: 0; left: -80px;
  animation: blobDrift 15s ease-in-out infinite reverse;
}
@keyframes blobDrift {
  0%, 100% { transform: translate(0, 0); }
  50%       { transform: translate(30px, -20px); }
}

.home__hero-grid {
  position: absolute; inset: 0;
  background-image:
    linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
  background-size: 50px 50px;
  mask-image: radial-gradient(ellipse at center, black 40%, transparent 80%);
}

.home__hero-inner {
  max-width: 1140px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 2.5rem;
  flex-wrap: wrap;
  position: relative;
  z-index: 1;
}

.home__hero-text { max-width: 560px; }

.home__hero-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  background: rgba(255,255,255,0.1);
  border: 1px solid rgba(255,255,255,0.15);
  backdrop-filter: blur(4px);
  border-radius: var(--radius-full);
  padding: 0.3rem 0.85rem 0.3rem 0.6rem;
  font-size: 0.75rem;
  font-weight: 600;
  color: rgba(255,255,255,0.9);
  letter-spacing: 0.03em;
  margin-bottom: 1.25rem;
}

.home__title {
  font-size: clamp(2.2rem, 5vw, 3.5rem);
  font-weight: 900;
  line-height: 1.1;
  letter-spacing: -0.04em;
  margin: 0 0 1rem;
}
.home__title-accent {
  background: linear-gradient(90deg, #a5b4fc, #c4b5fd);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
.home__subtitle {
  font-size: 1rem;
  opacity: 0.7;
  line-height: 1.7;
  margin: 0 0 1.5rem;
  max-width: 460px;
}

.home__hero-actions { display: flex; gap: 0.75rem; flex-wrap: wrap; }
.home__cta-btn {
  display: inline-flex; align-items: center; gap: 0.45rem;
  padding: 0.65rem 1.25rem;
  border-radius: var(--radius-md);
  font-size: 0.875rem; font-weight: 600; text-decoration: none;
  transition: all var(--transition-base);
}
.home__cta-btn:not(.home__cta-btn--ghost) {
  background: #fff; color: var(--color-primary);
  box-shadow: 0 4px 16px rgba(0,0,0,0.15);
}
.home__cta-btn:not(.home__cta-btn--ghost):hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0,0,0,0.2);
}
.home__cta-btn--ghost {
  background: rgba(255,255,255,0.1); color: #fff;
  border: 1.5px solid rgba(255,255,255,0.2);
  backdrop-filter: blur(4px);
}
.home__cta-btn--ghost:hover { background: rgba(255,255,255,0.18); }

/* Stats */
.home__stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.75rem;
  flex-shrink: 0;
  padding-bottom: 0.5rem;
}
.home__stat {
  background: rgba(255,255,255,0.08);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: var(--radius-lg);
  padding: 1rem 1.25rem;
  backdrop-filter: blur(4px);
  text-align: center;
}
.home__stat-num {
  display: block;
  font-size: 1.8rem;
  font-weight: 900;
  letter-spacing: -0.04em;
  line-height: 1;
}
.home__stat-label {
  display: block;
  font-size: 0.7rem;
  opacity: 0.6;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  margin-top: 0.3rem;
}

/* Search */
.home__search-container {
  max-width: 1140px;
  margin: 2.5rem auto 0;
  padding: 0;
  position: relative;
  z-index: 1;
}
.home__search {
  background: rgba(255,255,255,0.1);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1.5px solid rgba(255,255,255,0.2);
  border-bottom: none;
  border-radius: 16px 16px 0 0;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0 1.25rem;
}
.home__search-icon { color: rgba(255,255,255,0.5); flex-shrink: 0; }
.home__search-input {
  flex: 1; background: none; border: none; outline: none;
  color: #fff; font-size: 0.975rem; padding: 1.1rem 0;
  font-family: inherit; font-weight: 500;
}
.home__search-input::placeholder { color: rgba(255,255,255,0.4); }
.home__search-input::-webkit-search-cancel-button { display: none; }
.home__search-clear {
  background: rgba(255,255,255,0.15);
  border: none; border-radius: 50%;
  width: 26px; height: 26px; color: #fff;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0; transition: background var(--transition-fast);
}
.home__search-clear:hover { background: rgba(255,255,255,0.25); }

/* ── Content ────────────────────────────────────────────── */
.home__content {
  max-width: 1140px;
  margin: 0 auto;
  padding: 2rem 1.5rem 4rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.home__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem;
}
.home__count {
  font-size: 0.82rem;
  color: var(--color-text-muted);
}
.home__count strong { color: var(--color-text); font-weight: 700; }

/* Grid */
.home__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(295px, 1fr));
  gap: 1.25rem;
}

/* State */
.home__state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  padding: 5rem 1rem;
  text-align: center;
}
.home__state-icon-wrap {
  width: 64px; height: 64px;
  border-radius: 50%;
  background: var(--color-bg-subtle);
  border: 1px solid var(--color-border);
  display: flex; align-items: center; justify-content: center;
  margin-bottom: 0.25rem;
}
.home__state-icon-wrap--error { background: var(--color-error-bg); border-color: #fca5a5; }
.home__state-title { font-weight: 700; font-size: 1rem; color: var(--color-text); }
.home__state-sub { font-size: 0.875rem; color: var(--color-text-muted); max-width: 320px; line-height: 1.5; }
.home__state-btn {
  margin-top: 0.5rem;
  padding: 0.55rem 1.25rem;
  background: none; border: 1.5px solid var(--color-border);
  border-radius: var(--radius-md); cursor: pointer;
  font-size: 0.875rem; font-family: inherit;
  color: var(--color-text); font-weight: 500;
  transition: border-color var(--transition-fast), color var(--transition-fast), background var(--transition-fast);
}
.home__state-btn:hover { border-color: var(--color-primary); color: var(--color-primary); background: var(--color-primary-light); }

/* Loader */
.home__loader { display: flex; gap: 6px; margin-bottom: 0.5rem; }
.home__loader span {
  width: 9px; height: 9px;
  background: var(--color-primary); border-radius: 50%;
  animation: bounce 0.85s ease-in-out infinite;
}
.home__loader span:nth-child(2) { animation-delay: 0.14s; }
.home__loader span:nth-child(3) { animation-delay: 0.28s; }
@keyframes bounce {
  0%, 60%, 100% { transform: translateY(0); }
  30%           { transform: translateY(-10px); }
}

/* Transitions */
.fade-enter-active, .fade-leave-active { transition: opacity var(--transition-fast); }
.fade-enter-from, .fade-leave-to { opacity: 0; }

.cards-enter-active { transition: opacity 0.3s ease, transform 0.3s ease; }
.cards-enter-from   { opacity: 0; transform: translateY(14px) scale(0.97); }
.cards-leave-active { transition: opacity 0.2s; position: absolute; }
.cards-leave-to     { opacity: 0; }
.cards-move         { transition: transform 0.35s ease; }

/* Responsive */
@media (max-width: 720px) {
  .home__stats { grid-template-columns: repeat(2, 1fr); }
  .home__hero-inner { flex-direction: column; align-items: flex-start; }
  .home__grid { grid-template-columns: 1fr; }
}
@media (max-width: 480px) {
  .home__stats { display: none; }
  .home__hero { padding-top: 3rem; }
}
</style>

<script setup>
import Navbar            from './components/Navbar.vue'
import ToastNotification from './components/ToastNotification.vue'
import AppIcon           from './components/AppIcon.vue'
</script>

<template>
  <div class="app">
    <Navbar />
    <main class="app__main">
      <RouterView v-slot="{ Component, route }">
        <Transition name="page" mode="out-in">
          <component :is="Component" :key="route.path" />
        </Transition>
      </RouterView>
    </main>

    <footer class="app__footer">
      <div class="app__footer-inner">
        <div class="app__footer-brand">
          <div class="app__footer-logo">
            <AppIcon name="logo" :size="14" stroke="white" />
          </div>
          <span>EventHub <strong>EEMI</strong></span>
        </div>
        <p class="app__footer-copy">© 2025–2026 — École Européenne des Métiers de l'Internet</p>
      </div>
    </footer>

    <ToastNotification />
  </div>
</template>

<style scoped>
.app { min-height: 100vh; display: flex; flex-direction: column; }
.app__main { flex: 1; }

.app__footer {
  border-top: 1px solid var(--color-border);
  background: var(--color-surface);
  padding: 1.25rem 1.5rem;
}
.app__footer-inner {
  max-width: 1140px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}
.app__footer-brand {
  display: flex; align-items: center; gap: 0.5rem;
  font-size: 0.875rem; font-weight: 500; color: var(--color-text-secondary);
}
.app__footer-brand strong { font-weight: 800; }
.app__footer-logo {
  width: 24px; height: 24px; border-radius: 6px;
  background: linear-gradient(135deg, var(--color-primary), var(--color-violet));
  display: flex; align-items: center; justify-content: center;
}
.app__footer-copy {
  font-size: 0.775rem;
  color: var(--color-text-muted);
}

@media (max-width: 480px) {
  .app__footer-inner { flex-direction: column; align-items: flex-start; gap: 0.4rem; }
}
</style>

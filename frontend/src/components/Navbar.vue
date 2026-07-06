<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useAuthStore } from '../stores/auth.store.js'
import { useToastStore } from '../stores/toast.store.js'
import { useRouter } from 'vue-router'
import AppIcon from './AppIcon.vue'

const auth         = useAuthStore()
const toast        = useToastStore()
const router       = useRouter()
const menuOpen     = ref(false)
const dropdownOpen = ref(false)
const scrolled     = ref(false)

function handleLogout() {
  auth.logout()
  dropdownOpen.value = false
  menuOpen.value     = false
  toast.info('Vous êtes déconnecté.')
  router.push('/')
}

function closeAll(e) {
  if (!e.target.closest('.navbar__user')) dropdownOpen.value = false
}

function onScroll() { scrolled.value = window.scrollY > 8 }

onMounted(() => {
  document.addEventListener('click', closeAll)
  window.addEventListener('scroll', onScroll, { passive: true })
})
onUnmounted(() => {
  document.removeEventListener('click', closeAll)
  window.removeEventListener('scroll', onScroll)
})

const initials = (name) =>
  name ? name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() : '?'
</script>

<template>
  <nav class="navbar" :class="{ 'navbar--scrolled': scrolled }">
    <div class="navbar__inner">

      <!-- Brand -->
      <RouterLink to="/" class="navbar__brand" @click="menuOpen = false">
        <div class="navbar__logo-mark">
          <AppIcon name="logo" :size="18" stroke="white" />
        </div>
        <span class="navbar__brand-name">Event<strong>Hub</strong></span>
        <span class="navbar__brand-badge">EEMI</span>
      </RouterLink>

      <!-- Desktop nav -->
      <div class="navbar__links" :class="{ 'navbar__links--open': menuOpen }">
        <RouterLink to="/" class="navbar__link" exact-active-class="navbar__link--active" @click="menuOpen = false">
          Événements
        </RouterLink>

        <template v-if="auth.isAuthenticated">
          <RouterLink to="/create" class="navbar__cta" @click="menuOpen = false">
            <AppIcon name="plus" :size="15" />
            <span>Créer</span>
          </RouterLink>

          <div class="navbar__user">
            <button class="navbar__user-btn" @click.stop="dropdownOpen = !dropdownOpen" :aria-expanded="dropdownOpen">
              <span class="navbar__avatar">{{ initials(auth.user?.name || '') }}</span>
              <span class="navbar__username">{{ auth.user?.name || 'Mon compte' }}</span>
              <AppIcon name="chevron-down" :size="14" class="navbar__chevron" :class="{ 'navbar__chevron--open': dropdownOpen }" />
            </button>

            <Transition name="dropdown">
              <div v-if="dropdownOpen" class="navbar__dropdown" role="menu">
                <div class="navbar__dropdown-profile">
                  <span class="navbar__dropdown-avatar">{{ initials(auth.user?.name || '') }}</span>
                  <div>
                    <p class="navbar__dropdown-name">{{ auth.user?.name }}</p>
                    <p class="navbar__dropdown-email">{{ auth.user?.email }}</p>
                  </div>
                </div>

                <div class="navbar__dropdown-divider" />

                <RouterLink
                  to="/create"
                  class="navbar__dropdown-item"
                  @click="dropdownOpen = false; menuOpen = false"
                  role="menuitem"
                >
                  <AppIcon name="plus" :size="15" />
                  Créer un événement
                </RouterLink>

                <div class="navbar__dropdown-divider" />

                <button
                  class="navbar__dropdown-item navbar__dropdown-item--danger"
                  @click="handleLogout"
                  role="menuitem"
                >
                  <AppIcon name="logout" :size="15" />
                  Se déconnecter
                </button>
              </div>
            </Transition>
          </div>
        </template>

        <template v-else>
          <RouterLink to="/login" class="navbar__link navbar__link--login" @click="menuOpen = false">
            Connexion
          </RouterLink>
          <RouterLink to="/register" class="navbar__cta" @click="menuOpen = false">
            S'inscrire
          </RouterLink>
        </template>
      </div>

      <!-- Burger -->
      <button
        class="navbar__burger"
        @click="menuOpen = !menuOpen"
        :class="{ 'navbar__burger--open': menuOpen }"
        :aria-label="menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'"
      >
        <span /><span /><span />
      </button>
    </div>
  </nav>
</template>

<style scoped>
.navbar {
  position: sticky;
  top: 0;
  z-index: 200;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid transparent;
  transition: border-color var(--transition-base), box-shadow var(--transition-base), background var(--transition-base);
}
.navbar--scrolled {
  background: rgba(255, 255, 255, 0.95);
  border-bottom-color: var(--color-border);
  box-shadow: 0 1px 20px rgba(0, 0, 0, 0.06);
}

.navbar__inner {
  max-width: 1140px;
  margin: 0 auto;
  padding: 0 1.5rem;
  height: 62px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

/* Brand */
.navbar__brand {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  text-decoration: none;
  flex-shrink: 0;
}
.navbar__logo-mark {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  background: linear-gradient(135deg, var(--color-primary), var(--color-violet));
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-primary-sm);
  flex-shrink: 0;
}
.navbar__brand-name {
  font-size: 1.05rem;
  color: var(--color-text);
  letter-spacing: -0.02em;
}
.navbar__brand-name strong {
  font-weight: 800;
}
.navbar__brand-badge {
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--color-primary);
  background: var(--color-primary-light);
  padding: 0.15rem 0.45rem;
  border-radius: var(--radius-full);
  line-height: 1.6;
  border: 1px solid var(--color-primary-mid);
}

/* Nav links */
.navbar__links {
  display: flex;
  align-items: center;
  gap: 0.2rem;
  margin-left: auto;
}
.navbar__link {
  padding: 0.45rem 0.9rem;
  border-radius: var(--radius-md);
  text-decoration: none;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--color-text-muted);
  transition: background var(--transition-fast), color var(--transition-fast);
}
.navbar__link:hover { background: var(--color-bg-subtle); color: var(--color-text); }
.navbar__link--active,
.navbar__link.router-link-active { background: var(--color-primary-light); color: var(--color-primary); font-weight: 600; }

.navbar__link--login {
  border: 1.5px solid var(--color-border);
  margin-left: 0.3rem;
}
.navbar__link--login:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
  background: var(--color-primary-light);
}

.navbar__cta {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.45rem 1rem;
  border-radius: var(--radius-md);
  text-decoration: none;
  font-size: 0.875rem;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(135deg, var(--color-primary), var(--color-violet));
  box-shadow: var(--shadow-primary-sm);
  transition: opacity var(--transition-fast), transform var(--transition-fast), box-shadow var(--transition-fast);
  margin-left: 0.3rem;
}
.navbar__cta:hover {
  opacity: 0.92;
  transform: translateY(-1px);
  box-shadow: var(--shadow-primary);
}
.navbar__cta:active { transform: translateY(0); }

/* User */
.navbar__user { position: relative; margin-left: 0.4rem; }
.navbar__user-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: var(--color-surface);
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-full);
  padding: 0.3rem 0.75rem 0.3rem 0.3rem;
  cursor: pointer;
  transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
  color: var(--color-text);
}
.navbar__user-btn:hover {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px var(--color-primary-light);
}
.navbar__avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--color-primary), var(--color-violet));
  color: #fff;
  font-size: 0.68rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  letter-spacing: 0.02em;
}
.navbar__username {
  font-size: 0.85rem;
  font-weight: 600;
  max-width: 110px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.navbar__chevron {
  color: var(--color-text-muted);
  transition: transform var(--transition-base);
}
.navbar__chevron--open { transform: rotate(180deg); }

/* Dropdown */
.navbar__dropdown {
  position: absolute;
  right: 0;
  top: calc(100% + 10px);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-xl), 0 0 0 1px rgba(0,0,0,0.02);
  min-width: 240px;
  overflow: hidden;
  z-index: 300;
}
.navbar__dropdown-profile {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem 1.1rem;
}
.navbar__dropdown-avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--color-primary), var(--color-violet));
  color: #fff;
  font-size: 0.8rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.navbar__dropdown-name {
  font-weight: 700;
  font-size: 0.875rem;
  color: var(--color-text);
  margin: 0;
}
.navbar__dropdown-email {
  font-size: 0.75rem;
  color: var(--color-text-muted);
  margin: 0.1rem 0 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 160px;
}
.navbar__dropdown-divider { height: 1px; background: var(--color-border); }
.navbar__dropdown-item {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  width: 100%;
  padding: 0.7rem 1.1rem;
  text-align: left;
  background: none;
  border: none;
  font-size: 0.875rem;
  color: var(--color-text-secondary);
  text-decoration: none;
  transition: background var(--transition-fast), color var(--transition-fast);
  cursor: pointer;
}
.navbar__dropdown-item:hover { background: var(--color-bg-subtle); color: var(--color-text); }
.navbar__dropdown-item--danger { color: var(--color-error); }
.navbar__dropdown-item--danger:hover { background: var(--color-error-bg); color: var(--color-error); }

/* Burger */
.navbar__burger {
  display: none;
  flex-direction: column;
  gap: 5px;
  background: none;
  border: none;
  padding: 6px;
  border-radius: var(--radius-sm);
}
.navbar__burger span {
  display: block;
  width: 22px;
  height: 2px;
  background: var(--color-text);
  border-radius: 2px;
  transition: transform 0.25s, opacity 0.25s;
  transform-origin: center;
}
.navbar__burger--open span:nth-child(1) { transform: translateY(7px) rotate(45deg); }
.navbar__burger--open span:nth-child(2) { opacity: 0; transform: scaleX(0); }
.navbar__burger--open span:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }

/* Transitions */
.dropdown-enter-active { animation: dropIn 0.22s cubic-bezier(0.34, 1.5, 0.64, 1); }
.dropdown-leave-active { animation: dropOut 0.15s ease forwards; }
@keyframes dropIn  { from { opacity: 0; transform: scale(0.94) translateY(-8px); } to { opacity: 1; transform: scale(1) translateY(0); } }
@keyframes dropOut { from { opacity: 1; } to { opacity: 0; transform: scale(0.97) translateY(-4px); } }

/* Mobile */
@media (max-width: 700px) {
  .navbar__burger { display: flex; }
  .navbar__links {
    display: none;
    position: fixed;
    top: 62px;
    left: 0;
    right: 0;
    background: rgba(255, 255, 255, 0.98);
    backdrop-filter: blur(12px);
    border-bottom: 1px solid var(--color-border);
    flex-direction: column;
    align-items: stretch;
    padding: 1rem 1.25rem 1.5rem;
    gap: 0.3rem;
    box-shadow: var(--shadow-lg);
  }
  .navbar__links--open { display: flex; }
  .navbar__user { width: 100%; }
  .navbar__user-btn { width: 100%; justify-content: flex-start; border-radius: var(--radius-lg); }
  .navbar__dropdown {
    position: static;
    box-shadow: none;
    border: 1px solid var(--color-border);
    margin-top: 0.4rem;
    border-radius: var(--radius-lg);
  }
  .navbar__link { text-align: left; border-radius: var(--radius-md); }
  .navbar__cta { justify-content: center; margin-left: 0; }
}
</style>

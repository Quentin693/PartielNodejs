<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth.store.js'
import { useToastStore } from '../stores/toast.store.js'
import BaseButton from '../components/BaseButton.vue'
import AppIcon    from '../components/AppIcon.vue'

const router = useRouter()
const route  = useRoute()
const auth   = useAuthStore()
const toast  = useToastStore()

const form         = ref({ email: '', password: '' })
const showPassword = ref(false)
const focusedField = ref(null)

async function handleLogin() {
  const ok = await auth.login(form.value.email, form.value.password)
  if (ok) {
    toast.success('Connexion réussie ! Bienvenue.')
    router.push(route.query.redirect || '/')
  } else {
    toast.error(auth.error || 'Identifiants incorrects.')
  }
}
</script>

<template>
  <div class="auth-layout">

    <!-- Panel gauche -->
    <div class="auth-panel">
      <div class="auth-panel__blobs" aria-hidden="true">
        <div class="auth-panel__blob auth-panel__blob--1" />
        <div class="auth-panel__blob auth-panel__blob--2" />
        <div class="auth-panel__blob auth-panel__blob--3" />
      </div>

      <div class="auth-panel__content">
        <div class="auth-panel__logo">
          <div class="auth-panel__logo-mark">
            <AppIcon name="logo" :size="22" stroke="white" />
          </div>
          <span>EventHub <strong>EEMI</strong></span>
        </div>

        <div class="auth-panel__copy">
          <h1>La plateforme des événements EEMI</h1>
          <p>Ateliers, conférences, cours et networking — tout ce que l'école organise en un seul endroit.</p>
        </div>

        <ul class="auth-panel__features">
          <li v-for="feat in [
            'Consultez tous les événements en temps réel',
            'Créez et gérez vos propres sessions',
            'Filtrez par catégorie, date ou lieu',
          ]" :key="feat">
            <span class="auth-panel__check">
              <AppIcon name="check" :size="12" stroke="white" />
            </span>
            {{ feat }}
          </li>
        </ul>

        <div class="auth-panel__quote">
          <p>"Une interface simple, efficace, qui regroupe tout l'agenda EEMI."</p>
          <cite>— Étudiant 3ème année, Développement Web</cite>
        </div>
      </div>
    </div>

    <!-- Panel droit -->
    <div class="auth-form-panel">
      <div class="auth-card">

        <RouterLink to="/" class="auth-card__back">
          <AppIcon name="chevron-left" :size="15" />
          Retour au site
        </RouterLink>

        <div class="auth-card__header">
          <h2>Bienvenue de retour</h2>
          <p>Connectez-vous à votre compte EventHub EEMI.</p>
        </div>

        <form class="auth-form" @submit.prevent="handleLogin" novalidate>

          <div class="auth-field" :class="{ 'auth-field--focused': focusedField === 'email' }">
            <label class="auth-field__label" for="login-email">Adresse e-mail</label>
            <div class="auth-field__wrap">
              <AppIcon name="mail" :size="16" class="auth-field__icon" />
              <input
                id="login-email"
                v-model="form.email"
                type="email"
                class="auth-field__input"
                placeholder="alice@eemi.com"
                autocomplete="email"
                required
                @focus="focusedField = 'email'"
                @blur="focusedField = null"
              />
            </div>
          </div>

          <div class="auth-field" :class="{ 'auth-field--focused': focusedField === 'password' }">
            <div class="auth-field__label-row">
              <label class="auth-field__label" for="login-password">Mot de passe</label>
              <RouterLink to="/register" class="auth-field__hint">Pas encore de compte ?</RouterLink>
            </div>
            <div class="auth-field__wrap">
              <AppIcon name="lock" :size="16" class="auth-field__icon" />
              <input
                id="login-password"
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                class="auth-field__input auth-field__input--has-action"
                placeholder="••••••••"
                autocomplete="current-password"
                required
                @focus="focusedField = 'password'"
                @blur="focusedField = null"
              />
              <button
                type="button"
                class="auth-field__toggle"
                @click="showPassword = !showPassword"
                :aria-label="showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
              >
                <AppIcon :name="showPassword ? 'eye-off' : 'eye'" :size="16" />
              </button>
            </div>
          </div>

          <BaseButton variant="primary" type="submit" :loading="auth.loading" style="width:100%; margin-top:0.5rem">
            Se connecter
          </BaseButton>
        </form>

        <div class="auth-card__divider">
          <span>ou</span>
        </div>

        <p class="auth-card__switch">
          Pas encore de compte ?
          <RouterLink to="/register">Créer un compte gratuitement</RouterLink>
        </p>
      </div>
    </div>

  </div>
</template>

<style scoped>
.auth-layout {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 1fr 1fr;
}

/* ── Left panel ─────────────────────────── */
.auth-panel {
  position: relative;
  background: linear-gradient(145deg, #0d0f1f 0%, #1e1b4b 40%, #312e81 70%, #4338ca 100%);
  padding: 3rem;
  display: flex;
  flex-direction: column;
  justify-content: center;
  overflow: hidden;
}

.auth-panel__blobs { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
.auth-panel__blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(60px);
  opacity: 0.35;
}
.auth-panel__blob--1 {
  width: 400px; height: 400px;
  background: radial-gradient(circle, #6366f1, transparent);
  top: -100px; right: -100px;
  animation: blobFloat 8s ease-in-out infinite;
}
.auth-panel__blob--2 {
  width: 300px; height: 300px;
  background: radial-gradient(circle, #7c3aed, transparent);
  bottom: -80px; left: -60px;
  animation: blobFloat 11s ease-in-out infinite reverse;
}
.auth-panel__blob--3 {
  width: 200px; height: 200px;
  background: radial-gradient(circle, #a78bfa, transparent);
  top: 50%; left: 40%;
  animation: blobFloat 7s ease-in-out infinite 2s;
}
@keyframes blobFloat {
  0%, 100% { transform: translate(0, 0) scale(1); }
  33%       { transform: translate(20px, -20px) scale(1.05); }
  66%       { transform: translate(-15px, 10px) scale(0.97); }
}

.auth-panel__content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 2.5rem;
  color: #fff;
  max-width: 440px;
}

.auth-panel__logo {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 1rem;
  font-weight: 500;
  opacity: 0.95;
}
.auth-panel__logo strong { font-weight: 800; }
.auth-panel__logo-mark {
  width: 38px; height: 38px;
  border-radius: 10px;
  background: rgba(255,255,255,0.15);
  border: 1px solid rgba(255,255,255,0.2);
  display: flex; align-items: center; justify-content: center;
  backdrop-filter: blur(4px);
}

.auth-panel__copy h1 {
  font-size: clamp(1.6rem, 2.5vw, 2.1rem);
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: -0.03em;
  margin-bottom: 0.75rem;
}
.auth-panel__copy p { opacity: 0.7; font-size: 0.95rem; line-height: 1.7; }

.auth-panel__features {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
}
.auth-panel__features li {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  font-size: 0.875rem;
  opacity: 0.85;
  letter-spacing: 0.01em;
}
.auth-panel__check {
  width: 20px; height: 20px;
  border-radius: 50%;
  background: rgba(255,255,255,0.15);
  border: 1px solid rgba(255,255,255,0.25);
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}

.auth-panel__quote {
  padding: 1.1rem 1.25rem;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: var(--radius-lg);
  backdrop-filter: blur(4px);
}
.auth-panel__quote p {
  font-size: 0.875rem;
  line-height: 1.6;
  opacity: 0.85;
  font-style: italic;
  margin-bottom: 0.4rem;
}
.auth-panel__quote cite {
  font-size: 0.75rem;
  opacity: 0.55;
  font-style: normal;
}

/* ── Right panel ────────────────────────── */
.auth-form-panel {
  background: var(--color-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

.auth-card {
  width: 100%;
  max-width: 440px;
  display: flex;
  flex-direction: column;
  gap: 1.75rem;
}

.auth-card__back {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.825rem;
  color: var(--color-text-muted);
  text-decoration: none;
  font-weight: 500;
  transition: color var(--transition-fast);
  width: fit-content;
}
.auth-card__back:hover { color: var(--color-primary); }

.auth-card__header h2 {
  font-size: 1.65rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--color-text);
  margin-bottom: 0.35rem;
}
.auth-card__header p {
  color: var(--color-text-muted);
  font-size: 0.9rem;
}

/* Form */
.auth-form { display: flex; flex-direction: column; gap: 1.1rem; }

.auth-field { display: flex; flex-direction: column; gap: 0.45rem; }
.auth-field__label {
  font-size: 0.825rem;
  font-weight: 600;
  color: var(--color-text-secondary);
}
.auth-field__label-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.auth-field__hint {
  font-size: 0.78rem;
  color: var(--color-primary);
  text-decoration: none;
  font-weight: 500;
}
.auth-field__hint:hover { text-decoration: underline; }

.auth-field__wrap {
  position: relative;
  display: flex;
  align-items: center;
}
.auth-field__icon {
  position: absolute;
  left: 0.875rem;
  color: var(--color-text-subtle);
  pointer-events: none;
  transition: color var(--transition-fast);
  z-index: 1;
}
.auth-field--focused .auth-field__icon { color: var(--color-primary); }

.auth-field__input {
  width: 100%;
  padding: 0.75rem 1rem 0.75rem 2.75rem;
  background: var(--color-surface);
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: 0.9rem;
  color: var(--color-text);
  outline: none;
  transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
}
.auth-field__input::placeholder { color: var(--color-text-subtle); }
.auth-field__input:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px var(--color-primary-light);
}
.auth-field__input--has-action { padding-right: 3rem; }

.auth-field__toggle {
  position: absolute;
  right: 0.875rem;
  background: none;
  border: none;
  cursor: pointer;
  color: var(--color-text-muted);
  padding: 0;
  display: flex;
  align-items: center;
  transition: color var(--transition-fast);
}
.auth-field__toggle:hover { color: var(--color-text); }

/* Divider */
.auth-card__divider {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: var(--color-text-subtle);
  font-size: 0.8rem;
}
.auth-card__divider::before,
.auth-card__divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--color-border);
}

.auth-card__switch {
  text-align: center;
  font-size: 0.875rem;
  color: var(--color-text-muted);
}
.auth-card__switch a {
  color: var(--color-primary);
  font-weight: 600;
  text-decoration: none;
}
.auth-card__switch a:hover { text-decoration: underline; }

/* Responsive */
@media (max-width: 820px) {
  .auth-layout { grid-template-columns: 1fr; }
  .auth-panel { display: none; }
  .auth-form-panel {
    min-height: 100vh;
    align-items: flex-start;
    padding-top: 3rem;
  }
}
</style>

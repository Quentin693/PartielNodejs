<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth.store.js'
import { useToastStore } from '../stores/toast.store.js'
import BaseButton from '../components/BaseButton.vue'
import AppIcon    from '../components/AppIcon.vue'

const router = useRouter()
const auth   = useAuthStore()
const toast  = useToastStore()

const form         = ref({ name: '', email: '', password: '', confirm: '' })
const showPassword = ref(false)
const focusedField = ref(null)
const errors       = ref({})

function validate() {
  errors.value = {}
  if (!form.value.name || form.value.name.length < 2)
    errors.value.name = 'Le nom doit contenir au moins 2 caractères.'
  if (!form.value.email || !/\S+@\S+\.\S+/.test(form.value.email))
    errors.value.email = 'Adresse e-mail invalide.'
  if (!form.value.password || form.value.password.length < 6)
    errors.value.password = 'Minimum 6 caractères requis.'
  if (form.value.password !== form.value.confirm)
    errors.value.confirm = 'Les mots de passe ne correspondent pas.'
  return Object.keys(errors.value).length === 0
}

const strength = computed(() => {
  const p = form.value.password
  let score = 0
  if (p.length >= 6)          score++
  if (p.length >= 10)         score++
  if (/[A-Z]/.test(p))        score++
  if (/[0-9]/.test(p))        score++
  if (/[^a-zA-Z0-9]/.test(p)) score++
  return score
})
const strengthWidth = computed(() => `${(strength.value / 5) * 100}%`)
const strengthClass = computed(() => ['', 'weak', 'weak', 'medium', 'medium', 'strong'][strength.value] || 'strong')
const strengthLabel = computed(() => ['', 'Faible', 'Faible', 'Moyen', 'Bon', 'Excellent'][strength.value] || 'Excellent')

async function handleRegister() {
  if (!validate()) return
  const ok = await auth.register(form.value.name, form.value.email, form.value.password)
  if (ok) {
    toast.success('Compte créé avec succès ! Connectez-vous.')
    router.push('/login')
  } else {
    toast.error(auth.error || 'Erreur lors de la création du compte.')
  }
}
</script>

<template>
  <div class="auth-layout">

    <!-- Panel gauche -->
    <div class="auth-panel auth-panel--register">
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
          <h1>Rejoignez la communauté EEMI</h1>
          <p>Créez votre compte en quelques secondes et accédez à tous les événements de l'école.</p>
        </div>

        <ul class="auth-panel__features">
          <li v-for="feat in [
            'Inscription 100% gratuite',
            'Créez et publiez vos propres événements',
            'Accès instantané à tous les contenus',
          ]" :key="feat">
            <span class="auth-panel__check">
              <AppIcon name="check" :size="12" stroke="white" />
            </span>
            {{ feat }}
          </li>
        </ul>

        <div class="auth-panel__stats">
          <div class="auth-panel__stat">
            <strong>4</strong>
            <span>catégories</span>
          </div>
          <div class="auth-panel__stat-divider" />
          <div class="auth-panel__stat">
            <strong>∞</strong>
            <span>événements</span>
          </div>
          <div class="auth-panel__stat-divider" />
          <div class="auth-panel__stat">
            <strong>1</strong>
            <span>communauté</span>
          </div>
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
          <h2>Créer un compte</h2>
          <p>Rejoignez EventHub EEMI dès maintenant.</p>
        </div>

        <form class="auth-form" @submit.prevent="handleRegister" novalidate>

          <!-- Nom -->
          <div class="auth-field" :class="{ 'auth-field--focused': focusedField === 'name', 'auth-field--error': errors.name }">
            <label class="auth-field__label" for="reg-name">Nom complet</label>
            <div class="auth-field__wrap">
              <AppIcon name="user" :size="16" class="auth-field__icon" />
              <input
                id="reg-name"
                v-model="form.name"
                class="auth-field__input"
                placeholder="Alice Dupont"
                autocomplete="name"
                @focus="focusedField = 'name'"
                @blur="focusedField = null"
              />
            </div>
            <span v-if="errors.name" class="auth-field__err">
              <AppIcon name="alert-circle" :size="12" />
              {{ errors.name }}
            </span>
          </div>

          <!-- Email -->
          <div class="auth-field" :class="{ 'auth-field--focused': focusedField === 'email', 'auth-field--error': errors.email }">
            <label class="auth-field__label" for="reg-email">Adresse e-mail</label>
            <div class="auth-field__wrap">
              <AppIcon name="mail" :size="16" class="auth-field__icon" />
              <input
                id="reg-email"
                v-model="form.email"
                type="email"
                class="auth-field__input"
                placeholder="alice@eemi.com"
                autocomplete="email"
                @focus="focusedField = 'email'"
                @blur="focusedField = null"
              />
            </div>
            <span v-if="errors.email" class="auth-field__err">
              <AppIcon name="alert-circle" :size="12" />
              {{ errors.email }}
            </span>
          </div>

          <!-- Mot de passe -->
          <div class="auth-field" :class="{ 'auth-field--focused': focusedField === 'password', 'auth-field--error': errors.password }">
            <label class="auth-field__label" for="reg-password">Mot de passe</label>
            <div class="auth-field__wrap">
              <AppIcon name="lock" :size="16" class="auth-field__icon" />
              <input
                id="reg-password"
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                class="auth-field__input auth-field__input--has-action"
                placeholder="Minimum 6 caractères"
                autocomplete="new-password"
                @focus="focusedField = 'password'"
                @blur="focusedField = null"
              />
              <button type="button" class="auth-field__toggle" @click="showPassword = !showPassword" :aria-label="showPassword ? 'Masquer' : 'Afficher'">
                <AppIcon :name="showPassword ? 'eye-off' : 'eye'" :size="16" />
              </button>
            </div>
            <span v-if="errors.password" class="auth-field__err">
              <AppIcon name="alert-circle" :size="12" />
              {{ errors.password }}
            </span>
            <div v-if="form.password.length > 0" class="auth-strength">
              <div class="auth-strength__bar">
                <div class="auth-strength__fill" :class="strengthClass" :style="{ width: strengthWidth }" />
              </div>
              <span class="auth-strength__label" :class="`auth-strength__label--${strengthClass}`">{{ strengthLabel }}</span>
            </div>
          </div>

          <!-- Confirmation -->
          <div class="auth-field" :class="{ 'auth-field--focused': focusedField === 'confirm', 'auth-field--error': errors.confirm }">
            <label class="auth-field__label" for="reg-confirm">Confirmer le mot de passe</label>
            <div class="auth-field__wrap">
              <AppIcon name="lock" :size="16" class="auth-field__icon" />
              <input
                id="reg-confirm"
                v-model="form.confirm"
                :type="showPassword ? 'text' : 'password'"
                class="auth-field__input"
                placeholder="••••••••"
                autocomplete="new-password"
                @focus="focusedField = 'confirm'"
                @blur="focusedField = null"
              />
            </div>
            <span v-if="errors.confirm" class="auth-field__err">
              <AppIcon name="alert-circle" :size="12" />
              {{ errors.confirm }}
            </span>
          </div>

          <BaseButton variant="primary" type="submit" :loading="auth.loading" style="width:100%; margin-top:0.25rem">
            Créer mon compte
          </BaseButton>
        </form>

        <div class="auth-card__divider"><span>ou</span></div>

        <p class="auth-card__switch">
          Déjà un compte ?
          <RouterLink to="/login">Se connecter</RouterLink>
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Reprend les bases de LoginView avec quelques variations */
.auth-layout {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 1fr 1fr;
}

/* Panel gauche (variante register) */
.auth-panel {
  position: relative;
  padding: 3rem;
  display: flex;
  flex-direction: column;
  justify-content: center;
  overflow: hidden;
}
.auth-panel--register {
  background: linear-gradient(145deg, #0f172a 0%, #1e293b 30%, #312e81 65%, #6d28d9 100%);
}

.auth-panel__blobs { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
.auth-panel__blob  { position: absolute; border-radius: 50%; filter: blur(70px); opacity: 0.3; }
.auth-panel__blob--1 {
  width: 380px; height: 380px;
  background: radial-gradient(circle, #818cf8, transparent);
  top: -80px; right: -80px;
  animation: blobFloat 9s ease-in-out infinite;
}
.auth-panel__blob--2 {
  width: 280px; height: 280px;
  background: radial-gradient(circle, #a855f7, transparent);
  bottom: -60px; left: -40px;
  animation: blobFloat 12s ease-in-out infinite reverse;
}
.auth-panel__blob--3 {
  width: 180px; height: 180px;
  background: radial-gradient(circle, #c084fc, transparent);
  top: 45%; left: 35%;
  animation: blobFloat 8s ease-in-out infinite 1.5s;
}
@keyframes blobFloat {
  0%, 100% { transform: translate(0, 0) scale(1); }
  33%       { transform: translate(15px, -15px) scale(1.04); }
  66%       { transform: translate(-12px, 8px) scale(0.97); }
}

.auth-panel__content {
  position: relative; z-index: 1;
  color: #fff; max-width: 440px;
  display: flex; flex-direction: column; gap: 2.5rem;
}

.auth-panel__logo {
  display: flex; align-items: center; gap: 0.75rem;
  font-size: 1rem; font-weight: 500; opacity: 0.95;
}
.auth-panel__logo strong { font-weight: 800; }
.auth-panel__logo-mark {
  width: 38px; height: 38px; border-radius: 10px;
  background: rgba(255,255,255,0.15); border: 1px solid rgba(255,255,255,0.2);
  display: flex; align-items: center; justify-content: center;
  backdrop-filter: blur(4px);
}

.auth-panel__copy h1 {
  font-size: clamp(1.6rem, 2.5vw, 2.1rem); font-weight: 800;
  line-height: 1.2; letter-spacing: -0.03em; margin-bottom: 0.75rem;
}
.auth-panel__copy p { opacity: 0.7; font-size: 0.95rem; line-height: 1.7; }

.auth-panel__features { list-style: none; display: flex; flex-direction: column; gap: 0.7rem; }
.auth-panel__features li {
  display: flex; align-items: center; gap: 0.7rem;
  font-size: 0.875rem; opacity: 0.85;
}
.auth-panel__check {
  width: 20px; height: 20px; border-radius: 50%;
  background: rgba(255,255,255,0.15); border: 1px solid rgba(255,255,255,0.25);
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}

.auth-panel__stats {
  display: flex; align-items: center; gap: 1.5rem;
  padding: 1.1rem 1.25rem;
  background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12);
  border-radius: var(--radius-lg); backdrop-filter: blur(4px);
}
.auth-panel__stat { display: flex; flex-direction: column; align-items: center; gap: 0.1rem; }
.auth-panel__stat strong { font-size: 1.5rem; font-weight: 800; line-height: 1; }
.auth-panel__stat span { font-size: 0.72rem; opacity: 0.6; text-transform: uppercase; letter-spacing: 0.05em; }
.auth-panel__stat-divider { width: 1px; height: 36px; background: rgba(255,255,255,0.15); }

/* Panel droit */
.auth-form-panel {
  background: var(--color-bg);
  display: flex; align-items: center; justify-content: center;
  padding: 2rem;
}

.auth-card {
  width: 100%; max-width: 440px;
  display: flex; flex-direction: column; gap: 1.5rem;
}

.auth-card__back {
  display: inline-flex; align-items: center; gap: 0.35rem;
  font-size: 0.825rem; color: var(--color-text-muted);
  text-decoration: none; font-weight: 500;
  transition: color var(--transition-fast); width: fit-content;
}
.auth-card__back:hover { color: var(--color-primary); }

.auth-card__header h2 {
  font-size: 1.65rem; font-weight: 800;
  letter-spacing: -0.03em; margin-bottom: 0.35rem;
}
.auth-card__header p { color: var(--color-text-muted); font-size: 0.9rem; }

/* Form */
.auth-form { display: flex; flex-direction: column; gap: 0.9rem; }

.auth-field { display: flex; flex-direction: column; gap: 0.4rem; }
.auth-field__label { font-size: 0.825rem; font-weight: 600; color: var(--color-text-secondary); }

.auth-field__wrap { position: relative; display: flex; align-items: center; }
.auth-field__icon {
  position: absolute; left: 0.875rem; color: var(--color-text-subtle);
  pointer-events: none; transition: color var(--transition-fast); z-index: 1;
}
.auth-field--focused .auth-field__icon { color: var(--color-primary); }

.auth-field__input {
  width: 100%; padding: 0.7rem 1rem 0.7rem 2.75rem;
  background: var(--color-surface); border: 1.5px solid var(--color-border);
  border-radius: var(--radius-md); font-size: 0.875rem;
  color: var(--color-text); outline: none;
  transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
}
.auth-field__input::placeholder { color: var(--color-text-subtle); }
.auth-field__input:focus { border-color: var(--color-primary); box-shadow: 0 0 0 3px var(--color-primary-light); }
.auth-field--error .auth-field__input { border-color: var(--color-error); }
.auth-field--error .auth-field__input:focus { box-shadow: 0 0 0 3px var(--color-error-bg); }
.auth-field__input--has-action { padding-right: 3rem; }

.auth-field__toggle {
  position: absolute; right: 0.875rem;
  background: none; border: none; cursor: pointer;
  color: var(--color-text-muted); padding: 0;
  display: flex; align-items: center;
  transition: color var(--transition-fast);
}
.auth-field__toggle:hover { color: var(--color-text); }

.auth-field__err {
  display: flex; align-items: center; gap: 0.3rem;
  font-size: 0.775rem; color: var(--color-error); font-weight: 500;
}

/* Strength */
.auth-strength { display: flex; align-items: center; gap: 0.75rem; margin-top: 0.2rem; }
.auth-strength__bar { flex: 1; height: 4px; background: var(--color-border); border-radius: 4px; overflow: hidden; }
.auth-strength__fill { height: 100%; border-radius: 4px; transition: width 0.35s ease, background 0.35s ease; }
.auth-strength__label { font-size: 0.72rem; font-weight: 600; white-space: nowrap; color: var(--color-text-muted); }
.auth-strength__label--weak   { color: var(--color-error); }
.auth-strength__label--medium { color: var(--color-warning); }
.auth-strength__label--strong { color: var(--color-success); }

.auth-card__divider {
  display: flex; align-items: center; gap: 0.75rem;
  color: var(--color-text-subtle); font-size: 0.8rem;
}
.auth-card__divider::before,
.auth-card__divider::after { content: ''; flex: 1; height: 1px; background: var(--color-border); }

.auth-card__switch {
  text-align: center; font-size: 0.875rem; color: var(--color-text-muted);
}
.auth-card__switch a { color: var(--color-primary); font-weight: 600; text-decoration: none; }
.auth-card__switch a:hover { text-decoration: underline; }

@media (max-width: 820px) {
  .auth-layout { grid-template-columns: 1fr; }
  .auth-panel  { display: none; }
  .auth-form-panel { min-height: 100vh; align-items: flex-start; padding-top: 3rem; }
}
</style>

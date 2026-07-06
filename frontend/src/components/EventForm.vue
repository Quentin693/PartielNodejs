<script setup>
import { ref } from 'vue'
import BaseButton from './BaseButton.vue'

const emit = defineEmits(['submit', 'cancel'])

const props = defineProps({
  loading: { type: Boolean, default: false },
  error: { type: String, default: null },
})

const form = ref({
  title: '',
  description: '',
  date: '',
  location: '',
  category: '',
  capacity: 30,
})

const errors = ref({})

const CATEGORIES = ['atelier', 'conference', 'cours', 'networking']

function validate() {
  errors.value = {}
  if (!form.value.title || form.value.title.length < 3)
    errors.value.title = 'Le titre doit contenir au moins 3 caractères.'
  if (!form.value.description || form.value.description.length < 10)
    errors.value.description = 'La description doit contenir au moins 10 caractères.'
  if (!form.value.date)
    errors.value.date = 'La date est requise.'
  if (!form.value.location)
    errors.value.location = 'Le lieu est requis.'
  if (!form.value.category)
    errors.value.category = 'La catégorie est requise.'
  return Object.keys(errors.value).length === 0
}

function handleSubmit() {
  if (!validate()) return
  emit('submit', { ...form.value, capacity: Number(form.value.capacity) })
}
</script>

<template>
  <form class="event-form" @submit.prevent="handleSubmit" novalidate>
    <div class="event-form__field">
      <label class="event-form__label">Titre *</label>
      <input
        v-model="form.title"
        class="event-form__input"
        :class="{ 'event-form__input--error': errors.title }"
        placeholder="Ex : Atelier Vue.js 3"
        maxlength="100"
      />
      <span v-if="errors.title" class="event-form__error">{{ errors.title }}</span>
    </div>

    <div class="event-form__field">
      <label class="event-form__label">Description *</label>
      <textarea
        v-model="form.description"
        class="event-form__input event-form__textarea"
        :class="{ 'event-form__input--error': errors.description }"
        placeholder="Décrivez l'événement en quelques phrases..."
        rows="4"
      />
      <span v-if="errors.description" class="event-form__error">{{ errors.description }}</span>
    </div>

    <div class="event-form__row">
      <div class="event-form__field">
        <label class="event-form__label">Date *</label>
        <input
          v-model="form.date"
          type="date"
          class="event-form__input"
          :class="{ 'event-form__input--error': errors.date }"
        />
        <span v-if="errors.date" class="event-form__error">{{ errors.date }}</span>
      </div>

      <div class="event-form__field">
        <label class="event-form__label">Catégorie *</label>
        <select
          v-model="form.category"
          class="event-form__input"
          :class="{ 'event-form__input--error': errors.category }"
        >
          <option value="" disabled>Choisir...</option>
          <option v-for="cat in CATEGORIES" :key="cat" :value="cat">
            {{ cat.charAt(0).toUpperCase() + cat.slice(1) }}
          </option>
        </select>
        <span v-if="errors.category" class="event-form__error">{{ errors.category }}</span>
      </div>
    </div>

    <div class="event-form__row">
      <div class="event-form__field">
        <label class="event-form__label">Lieu *</label>
        <input
          v-model="form.location"
          class="event-form__input"
          :class="{ 'event-form__input--error': errors.location }"
          placeholder="Ex : EEMI Paris — Salle 201"
        />
        <span v-if="errors.location" class="event-form__error">{{ errors.location }}</span>
      </div>

      <div class="event-form__field">
        <label class="event-form__label">Capacité</label>
        <input
          v-model.number="form.capacity"
          type="number"
          min="1"
          class="event-form__input"
          placeholder="30"
        />
      </div>
    </div>

    <div v-if="error" class="event-form__alert">{{ error }}</div>

    <div class="event-form__actions">
      <BaseButton variant="secondary" type="button" @click="emit('cancel')">
        Annuler
      </BaseButton>
      <BaseButton variant="primary" type="submit" :loading="loading">
        Créer l'événement
      </BaseButton>
    </div>
  </form>
</template>

<style scoped>
.event-form { display: flex; flex-direction: column; gap: 1.25rem; }

.event-form__field { display: flex; flex-direction: column; gap: 0.35rem; flex: 1; }

.event-form__row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.event-form__label { font-size: 0.88rem; font-weight: 600; color: var(--color-text); }

.event-form__input {
  padding: 0.65rem 0.85rem;
  border: 1.5px solid var(--color-border);
  border-radius: 8px;
  font-size: 0.95rem;
  background: var(--color-bg);
  color: var(--color-text);
  transition: border-color 0.15s, box-shadow 0.15s;
  outline: none;
  font-family: inherit;
}
.event-form__input:focus { border-color: var(--color-primary); box-shadow: 0 0 0 3px var(--color-primary-light); }
.event-form__input--error { border-color: #ef4444; }

.event-form__textarea { resize: vertical; min-height: 100px; }

.event-form__error { font-size: 0.8rem; color: #ef4444; }

.event-form__alert {
  background: #fef2f2;
  border: 1px solid #fca5a5;
  color: #dc2626;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  font-size: 0.9rem;
}

.event-form__actions { display: flex; justify-content: flex-end; gap: 0.75rem; }

@media (max-width: 580px) {
  .event-form__row { grid-template-columns: 1fr; }
  .event-form__actions { flex-direction: column; }
}
</style>

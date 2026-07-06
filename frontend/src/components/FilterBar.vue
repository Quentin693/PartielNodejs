<script setup>
import AppIcon from './AppIcon.vue'

const CATEGORIES = [
  { value: '',            label: 'Tout voir',    icon: 'zap' },
  { value: 'atelier',    label: 'Ateliers',      icon: 'wrench' },
  { value: 'conference', label: 'Conférences',   icon: 'mic' },
  { value: 'cours',      label: 'Cours',         icon: 'book' },
  { value: 'networking', label: 'Networking',    icon: 'network' },
]

defineProps({ modelValue: { type: String, default: '' } })
const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <div class="filter-bar" role="group" aria-label="Filtrer par catégorie">
    <button
      v-for="cat in CATEGORIES"
      :key="cat.value"
      class="filter-bar__btn"
      :class="{ 'filter-bar__btn--active': modelValue === cat.value }"
      @click="emit('update:modelValue', cat.value)"
      :aria-pressed="modelValue === cat.value"
    >
      <AppIcon :name="cat.icon" :size="13" />
      {{ cat.label }}
    </button>
  </div>
</template>

<style scoped>
.filter-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}
.filter-bar__btn {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.42rem 0.9rem;
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-full);
  background: var(--color-surface);
  color: var(--color-text-muted);
  font-size: 0.825rem;
  font-weight: 500;
  font-family: inherit;
  cursor: pointer;
  transition: all var(--transition-fast);
}
.filter-bar__btn:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
  background: var(--color-primary-light);
}
.filter-bar__btn--active {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: #fff;
  box-shadow: var(--shadow-primary-sm);
}
.filter-bar__btn--active:hover {
  background: var(--color-primary-dark);
  border-color: var(--color-primary-dark);
  color: #fff;
}
</style>

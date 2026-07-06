<script setup>
import { computed } from 'vue'
import AppIcon from './AppIcon.vue'

const props = defineProps({
  event: { type: Object, required: true },
})

const CATEGORY = {
  atelier:    { label: 'Atelier',    icon: 'wrench',  color: '#6366f1', bg: '#eef2ff', grad: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)' },
  conference: { label: 'Conférence', icon: 'mic',     color: '#0891b2', bg: '#ecfeff', grad: 'linear-gradient(135deg, #0891b2 0%, #06b6d4 100%)' },
  cours:      { label: 'Cours',      icon: 'book',    color: '#16a34a', bg: '#f0fdf4', grad: 'linear-gradient(135deg, #16a34a 0%, #22c55e 100%)' },
  networking: { label: 'Networking', icon: 'network', color: '#d97706', bg: '#fffbeb', grad: 'linear-gradient(135deg, #d97706 0%, #f59e0b 100%)' },
}

const cat = computed(() =>
  CATEGORY[props.event.category] ||
  { label: props.event.category, icon: 'tag', color: '#64748b', bg: '#f8fafc', grad: 'linear-gradient(135deg, #64748b, #94a3b8)' }
)

const formattedDate = computed(() => {
  if (!props.event.date) return '—'
  return new Date(props.event.date).toLocaleDateString('fr-FR', {
    day: 'numeric', month: 'short', year: 'numeric',
  })
})

const daysUntil = computed(() => {
  if (!props.event.date) return null
  const diff = Math.ceil((new Date(props.event.date) - Date.now()) / 86400000)
  if (diff < 0)   return { label: 'Passé',        cls: 'past' }
  if (diff === 0) return { label: "Aujourd'hui",  cls: 'today' }
  if (diff <= 7)  return { label: `Dans ${diff}j`, cls: 'soon' }
  return null
})
</script>

<template>
  <RouterLink :to="`/events/${event._id}`" class="ecard">

    <!-- Header band -->
    <div class="ecard__header" :style="{ background: cat.grad }">
      <div class="ecard__cat-icon">
        <AppIcon :name="cat.icon" :size="16" stroke="white" />
      </div>
      <span class="ecard__cat-label">{{ cat.label }}</span>
      <span v-if="daysUntil" class="ecard__badge" :class="`ecard__badge--${daysUntil.cls}`">
        {{ daysUntil.label }}
      </span>
    </div>

    <!-- Body -->
    <div class="ecard__body">
      <h3 class="ecard__title">{{ event.title }}</h3>
      <p class="ecard__desc">{{ event.description }}</p>
    </div>

    <!-- Footer -->
    <div class="ecard__footer">
      <div class="ecard__meta">
        <span class="ecard__meta-item">
          <AppIcon name="location" :size="13" class="ecard__meta-icon" />
          {{ event.location }}
        </span>
        <span class="ecard__meta-item">
          <AppIcon name="calendar" :size="13" class="ecard__meta-icon" />
          {{ formattedDate }}
        </span>
      </div>
      <div v-if="event.capacity" class="ecard__capacity">
        <AppIcon name="users" :size="12" class="ecard__capacity-icon" />
        <div class="ecard__capacity-bar">
          <div class="ecard__capacity-fill" :style="{ background: cat.color, width: `${Math.min(100, (event.capacity / 200) * 100)}%` }" />
        </div>
        <span>{{ event.capacity }} places</span>
      </div>
    </div>

    <!-- Arrow indicator -->
    <div class="ecard__arrow" aria-hidden="true">
      <AppIcon name="arrow-right" :size="14" />
    </div>
  </RouterLink>
</template>

<style scoped>
.ecard {
  position: relative;
  display: flex;
  flex-direction: column;
  background: var(--color-surface);
  border-radius: var(--radius-xl);
  border: 1px solid var(--color-border);
  text-decoration: none;
  color: inherit;
  overflow: hidden;
  transition: box-shadow var(--transition-base), transform var(--transition-base), border-color var(--transition-base);
  height: 100%;
}
.ecard:hover {
  box-shadow: var(--shadow-xl), 0 0 0 1px var(--color-primary-mid);
  transform: translateY(-5px);
  border-color: transparent;
}
.ecard:active { transform: translateY(-2px); }

/* Header */
.ecard__header {
  padding: 1rem 1.1rem;
  display: flex;
  align-items: center;
  gap: 0.55rem;
}
.ecard__cat-icon {
  width: 28px; height: 28px;
  border-radius: 7px;
  background: rgba(255,255,255,0.2);
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.ecard__cat-label {
  font-size: 0.72rem;
  font-weight: 700;
  color: rgba(255,255,255,0.95);
  text-transform: uppercase;
  letter-spacing: 0.07em;
  flex: 1;
}
.ecard__badge {
  font-size: 0.68rem;
  font-weight: 700;
  padding: 0.15rem 0.55rem;
  border-radius: var(--radius-full);
  white-space: nowrap;
}
.ecard__badge--today { background: #fff; color: #d97706; }
.ecard__badge--soon  { background: rgba(255,255,255,0.22); color: #fff; border: 1px solid rgba(255,255,255,0.3); }
.ecard__badge--past  { background: rgba(0,0,0,0.18); color: rgba(255,255,255,0.65); }

/* Body */
.ecard__body {
  padding: 1.1rem 1.2rem;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.ecard__title {
  font-size: 0.975rem;
  font-weight: 700;
  color: var(--color-text);
  line-height: 1.35;
  letter-spacing: -0.01em;
  margin: 0;
}
.ecard__desc {
  font-size: 0.825rem;
  color: var(--color-text-muted);
  line-height: 1.6;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Footer */
.ecard__footer {
  padding: 0.85rem 1.2rem;
  border-top: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}
.ecard__meta { display: flex; flex-direction: column; gap: 0.3rem; }
.ecard__meta-item {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.775rem;
  color: var(--color-text-muted);
}
.ecard__meta-icon { flex-shrink: 0; }

.ecard__capacity {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.75rem;
  color: var(--color-text-subtle);
  margin-top: 0.1rem;
}
.ecard__capacity-icon { flex-shrink: 0; }
.ecard__capacity-bar {
  flex: 1; height: 3px;
  background: var(--color-border);
  border-radius: var(--radius-full);
  overflow: hidden;
}
.ecard__capacity-fill {
  height: 100%;
  border-radius: var(--radius-full);
  transition: width 0.4s ease;
  opacity: 0.7;
}

/* Arrow */
.ecard__arrow {
  position: absolute;
  bottom: 1rem;
  right: 1.1rem;
  color: var(--color-text-subtle);
  opacity: 0;
  transform: translateX(-4px);
  transition: opacity var(--transition-base), transform var(--transition-base);
}
.ecard:hover .ecard__arrow {
  opacity: 1;
  transform: translateX(0);
}
</style>

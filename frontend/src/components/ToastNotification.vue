<script setup>
import { useToastStore } from '../stores/toast.store.js'
import AppIcon from './AppIcon.vue'

const toast = useToastStore()

const CONFIG = {
  success: { icon: 'check-circle', color: '#16a34a', bg: '#f0fdf4', border: '#86efac' },
  error:   { icon: 'alert-circle', color: '#dc2626', bg: '#fef2f2', border: '#fca5a5' },
  info:    { icon: 'info',         color: '#2563eb', bg: '#eff6ff', border: '#93c5fd' },
}
</script>

<template>
  <Teleport to="body">
    <div class="toast-container" role="region" aria-live="polite" aria-label="Notifications">
      <TransitionGroup name="toast">
        <div
          v-for="t in toast.toasts"
          :key="t.id"
          class="toast"
          :class="`toast--${t.type}`"
          :style="{
            '--t-color':  CONFIG[t.type]?.color,
            '--t-bg':     CONFIG[t.type]?.bg,
            '--t-border': CONFIG[t.type]?.border,
          }"
          role="alert"
        >
          <span class="toast__icon-wrap">
            <AppIcon :name="CONFIG[t.type]?.icon || 'info'" :size="16" :stroke="CONFIG[t.type]?.color" />
          </span>
          <span class="toast__msg">{{ t.message }}</span>
          <button class="toast__close" @click="toast.remove(t.id)" aria-label="Fermer">
            <AppIcon name="x" :size="14" />
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.toast-container {
  position: fixed;
  top: 1.25rem;
  right: 1.25rem;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  max-width: 370px;
  width: calc(100vw - 2.5rem);
  pointer-events: none;
}

.toast {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.85rem 0.85rem 0.85rem 1rem;
  border-radius: var(--radius-lg);
  background: var(--t-bg, #fff);
  border: 1px solid var(--t-border, var(--color-border));
  box-shadow: var(--shadow-lg), 0 0 0 1px rgba(0,0,0,0.02);
  pointer-events: all;
  cursor: default;
}

.toast__icon-wrap {
  width: 30px; height: 30px;
  border-radius: 50%;
  background: rgba(255,255,255,0.7);
  border: 1px solid var(--t-border, var(--color-border));
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}

.toast__msg {
  flex: 1;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--color-text-secondary);
  line-height: 1.45;
}

.toast__close {
  background: none;
  border: none;
  cursor: pointer;
  color: var(--color-text-subtle);
  padding: 0.2rem;
  display: flex; align-items: center; justify-content: center;
  border-radius: var(--radius-sm);
  transition: color var(--transition-fast), background var(--transition-fast);
  flex-shrink: 0;
}
.toast__close:hover {
  color: var(--color-text);
  background: rgba(0,0,0,0.06);
}

/* Transitions */
.toast-enter-active { animation: toastIn 0.32s cubic-bezier(0.34, 1.56, 0.64, 1); }
.toast-leave-active { animation: toastOut 0.22s ease forwards; }
.toast-move         { transition: transform 0.3s ease; }

@keyframes toastIn {
  from { opacity: 0; transform: translateX(calc(100% + 1rem)) scale(0.92); }
  to   { opacity: 1; transform: translateX(0) scale(1); }
}
@keyframes toastOut {
  from { opacity: 1; transform: translateX(0); max-height: 80px; margin-bottom: 0; }
  to   { opacity: 0; transform: translateX(calc(100% + 1rem)); max-height: 0; padding: 0; }
}

@media (max-width: 480px) {
  .toast-container { top: auto; bottom: 1rem; right: 1rem; left: 1rem; max-width: none; width: auto; }
  @keyframes toastIn  { from { opacity: 0; transform: translateY(1rem); } to { opacity: 1; transform: none; } }
  @keyframes toastOut { from { opacity: 1; } to { opacity: 0; transform: translateY(0.5rem); } }
}
</style>

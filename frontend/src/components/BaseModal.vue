<script setup>
defineProps({
  title:   { type: String, default: '' },
  show:    { type: Boolean, required: true },
  size:    { type: String, default: 'md' },
})
const emit = defineEmits(['close'])
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="show" class="modal-overlay" @click.self="emit('close')">
        <div class="modal" :class="`modal--${size}`" role="dialog" aria-modal="true">
          <header v-if="title || $slots.header" class="modal__header">
            <slot name="header">
              <h2 class="modal__title">{{ title }}</h2>
            </slot>
            <button class="modal__close" @click="emit('close')" aria-label="Fermer">✕</button>
          </header>

          <div class="modal__body">
            <slot />
          </div>

          <footer v-if="$slots.footer" class="modal__footer">
            <slot name="footer" />
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-overlay {
  position: fixed; inset: 0;
  background: rgba(15,23,42,0.55);
  backdrop-filter: blur(4px);
  display: flex; align-items: center; justify-content: center;
  z-index: 1000; padding: 1rem;
}
.modal {
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 24px 64px rgba(0,0,0,0.22);
  width: 100%; max-height: 90vh; overflow-y: auto;
  display: flex; flex-direction: column;
}
.modal--sm { max-width: 420px; }
.modal--md { max-width: 560px; }
.modal--lg { max-width: 780px; }

.modal__header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #e2e8f0;
}
.modal__title { margin: 0; font-size: 1.1rem; font-weight: 700; color: #0f172a; }
.modal__close {
  background: none; border: none; cursor: pointer;
  color: #94a3b8; font-size: 1rem; width: 32px; height: 32px;
  border-radius: 8px; display: flex; align-items: center; justify-content: center;
  transition: background 0.15s, color 0.15s;
}
.modal__close:hover { background: #f1f5f9; color: #475569; }

.modal__body { padding: 1.5rem; flex: 1; }
.modal__footer {
  padding: 1rem 1.5rem;
  border-top: 1px solid #e2e8f0;
  display: flex; justify-content: flex-end; gap: 0.75rem;
}

.modal-enter-active { animation: modalIn 0.25s cubic-bezier(0.34,1.4,0.64,1); }
.modal-leave-active { animation: modalOut 0.2s ease forwards; }

@keyframes modalIn {
  from { opacity: 0; transform: scale(0.93) translateY(12px); }
  to   { opacity: 1; transform: scale(1) translateY(0); }
}
@keyframes modalOut {
  from { opacity: 1; transform: scale(1); }
  to   { opacity: 0; transform: scale(0.95) translateY(8px); }
}
</style>

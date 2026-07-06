<script setup>
defineProps({
  variant:  { type: String,  default: 'primary' },
  type:     { type: String,  default: 'button' },
  disabled: { type: Boolean, default: false },
  loading:  { type: Boolean, default: false },
  size:     { type: String,  default: 'md' },
})
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :class="['btn', `btn--${variant}`, `btn--${size}`, { 'btn--loading': loading }]"
  >
    <span v-if="loading" class="btn__spinner" aria-hidden="true" />
    <slot />
  </button>
</template>

<style scoped>
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  border: none;
  border-radius: var(--radius-md);
  font-family: inherit;
  font-weight: 600;
  cursor: pointer;
  transition: background var(--transition-fast), opacity var(--transition-fast),
              transform var(--transition-fast), box-shadow var(--transition-fast);
  position: relative;
  white-space: nowrap;
}
.btn:active:not(:disabled) { transform: scale(0.97); }
.btn:disabled { opacity: 0.52; cursor: not-allowed; }

/* Sizes */
.btn--sm { padding: 0.4rem 0.9rem;  font-size: 0.8rem; border-radius: var(--radius-sm); }
.btn--md { padding: 0.65rem 1.25rem; font-size: 0.9rem; }
.btn--lg { padding: 0.8rem 1.6rem;  font-size: 1rem; border-radius: var(--radius-lg); }

/* Variants */
.btn--primary {
  background: linear-gradient(135deg, var(--color-primary), var(--color-violet));
  color: #fff;
  box-shadow: var(--shadow-primary-sm);
}
.btn--primary:hover:not(:disabled) {
  box-shadow: var(--shadow-primary);
  transform: translateY(-1px);
}
.btn--primary:active:not(:disabled) { transform: translateY(0) scale(0.98); }

.btn--secondary {
  background: var(--color-surface);
  color: var(--color-text);
  border: 1.5px solid var(--color-border);
  box-shadow: var(--shadow-xs);
}
.btn--secondary:hover:not(:disabled) {
  background: var(--color-bg-subtle);
  border-color: var(--color-border-strong);
}

.btn--danger {
  background: var(--color-error);
  color: #fff;
  box-shadow: 0 4px 14px rgba(239,68,68,0.25);
}
.btn--danger:hover:not(:disabled) {
  background: #dc2626;
  box-shadow: 0 6px 20px rgba(239,68,68,0.35);
  transform: translateY(-1px);
}

.btn--ghost {
  background: transparent;
  color: var(--color-primary);
  border: 1.5px solid transparent;
}
.btn--ghost:hover:not(:disabled) {
  background: var(--color-primary-light);
  border-color: var(--color-primary-mid);
}

/* Spinner */
.btn__spinner {
  width: 14px; height: 14px;
  border: 2px solid rgba(255,255,255,0.35);
  border-top-color: #fff;
  border-radius: 50%;
  animation: btnSpin 0.7s linear infinite;
  flex-shrink: 0;
}
@keyframes btnSpin { to { transform: rotate(360deg); } }
</style>
